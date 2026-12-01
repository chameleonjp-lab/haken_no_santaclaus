"""Build a single closed hand surface from cross-sections measured in the turnaround.
The other hand mirrors this mesh. Running this script updates hand-shape.mjs.
"""
import base64
import json
from pathlib import Path

import numpy as np
from scipy.interpolate import PchipInterpolator
from vtkmodules.util.numpy_support import numpy_to_vtk, vtk_to_numpy
from vtkmodules.vtkCommonDataModel import vtkImageData
from vtkmodules.vtkFiltersCore import vtkFlyingEdges3D, vtkQuadricDecimation, vtkCleanPolyData

# x runs out from the body, y down the drawing and u towards the back of the hand.
step = .70
origin = [92, 512, 524]
axes = [np.arange(lo, hi, step) for lo, hi in zip(origin, [170, 648, 625])]
x, y, u = np.meshgrid(*axes, indexing="ij", sparse=True)
# Follow the tilted cuff at the wrist and gradually undo the tilt below it.
cuff_blend = np.clip((549-y) / 15, 0, 1)
wrist_y = y - cuff_blend * (.17*(u-590) - .12*(x-134))

def rounded_union(a, b, radius):
    t = np.maximum(radius - np.abs(a - b), 0) / radius
    return np.minimum(a, b) - .25 * radius * t**2

def section_field(stations, power=2.0, tilt=0, height_axis=y):
    # A station stores height, section centre and two independent radii.
    rows = np.asarray(stations)
    height = rows[:, 0]
    cx, cu, rx, ru = PchipInterpolator(height, rows[:, 1:], axis=0)(
        np.clip(height_axis, height[0], height[-1])).transpose(3, 0, 1, 2)
    nx = (x - cx - tilt * (u - cu)) / rx
    nu = (u - cu) / ru
    ring = ((abs(nx)**power + abs(nu)**power)**(1/power) - 1) * np.minimum(rx, ru)
    return np.maximum(ring, np.maximum(height[0]-height_axis, height_axis-height[-1]))

palm = section_field([
    [524,134,588, 6,12], [529,134,588,15.7,21.6], [535,134,587,16.7,24],
    [547,135,584,19.2,27.8], [560,135.5,581.5,20,30.4],
    [571,136.7,581,19.4,31.0], [578,137.4,580.5,17,29.5],
    [583,137.8,579.9,14.3,27.2], [587,138.5,579.2,11.8,23.8],
    [590,139.3,578.7,8.7,19.1], [593,139.6,578.8,4.4,13],
    [595,139.4,579,0.8,5.7],
], power=2.06, tilt=.11, height_axis=wrist_y)

# Palm pads give the thumb a fleshy base and leave the centre of the palm shallow.
thenar = section_field([
    [544,124,563,2,3], [552,123,561,7.4,9], [561,122.5,559.8,9.6,11.6],
    [570,123,559.8,8.2,10.8], [577,125,562,4.6,6], [580,127,564,1,2],
], tilt=.10)
skin = rounded_union(palm, thenar, 4.1)
thumb = section_field([
    [549,125,558,3,3.5], [556,123.6,553.8,7.7,8.0],
    [564,121,550.3,8.4,8.1], [572,117.7,545.5,7.7,7.2],
    [580,115.3,541.6,6.9,6.8], [586,115.1,539.1,6.5,6.4],
    [592,115.8,538.1,5.7,5.3], [595,116.5,538.5,4,3.7],
    [597,117.3,538.7,1.1,1.2],
])
skin = rounded_union(skin, thumb, 4.2)

# The finger bases overlap the palm. Beyond the web each finger has an
# independent knuckle, pad and curled tip; the little finger is shorter.
#           u at root, x, y root, y nail tip, outward fan, width, thickness
fingers = [
    (556.5,135,574.2,630,-7.8,6.8,8.8),
    (572.3,138.4,575.5,640,-2.6,7.2,9.3),
    (588.0,141.8,573.4,635, 2.8,6.7,8.6),
    (602.5,143.4,571.0,624, 7.0,5.8,7.4),
]

for base_u, base_x, root, end, fan, width, thick in fingers:
    length = end - root
    stations = []
    for t, shift, widen, deepen in [
        (0, -1.2,.85,.80), (.14,2.5,1.09,1.14), (.26,3.7,1.03,1.20),
        (.40,3.6,.87,.93), (.49,3.2,.92,1.00), (.58,1.0,.83,.90),
        (.70,-2.1,.78,.85), (.76,-3.8,.80,.86), (.85,-6.7,.75,.78),
        (.90,-8.7,.64,.60), (.94,-9.8,.42,.40), (.958,-10.2,.12,.12),
    ]:
        stations.append((root + t*length, base_x+shift, base_u+fan*t,
                         thick*deepen, width*widen))
    skin = rounded_union(skin, section_field(stations), 4.4)

# Extract the joined skin and reduce the number of faces once, off-device.
volume = vtkImageData()
volume.SetDimensions(*(len(a) for a in axes))
volume.SetOrigin(*origin)
volume.SetSpacing(step,step,step)
volume.GetPointData().SetScalars(numpy_to_vtk(skin.astype('float32').ravel(order='F'), deep=True))
contour = vtkFlyingEdges3D()
contour.SetInputData(volume)
contour.SetValue(0, 0)
contour.ComputeNormalsOff()
contour.ComputeGradientsOff()
contour.ComputeScalarsOff()
clean = vtkCleanPolyData()
clean.SetInputConnection(contour.GetOutputPort())
decimate = vtkQuadricDecimation()
decimate.SetInputConnection(clean.GetOutputPort())
decimate.SetTargetReduction(.88)
decimate.VolumePreservationOn()
decimate.Update()
mesh = decimate.GetOutput()
verts = vtk_to_numpy(mesh.GetPoints().GetData())
faces = vtk_to_numpy(mesh.GetPolys().GetConnectivityArray()).reshape(-1,3).copy()
# Keep the marked outside front-facing after extracting the zero isosurface.
tri = verts[faces] - verts.mean(axis=0)
if np.sum(np.cross(tri[:,1], tri[:,2]) * tri[:,0]) < 0:
    faces = faces[:, [0,2,1]]
assert len(verts) < 65536
def encode(a):
    return json.dumps(base64.b64encode(a.tobytes()).decode('ascii'))
out = Path(__file__).with_name('hand-shape.mjs')
positions = np.round((verts - origin) * 256).astype('<u2')
assert np.all(np.round((verts-origin)*256) >= 0)
out.write_text('// Generated by build-hand.py. Positions are in 1/256 of a drawing pixel.\n'
    + 'export const origin = '+json.dumps(origin)+';\n'
    + 'export const vertices = '+encode(positions)+';\n'
    + 'export const triangles = '+encode(faces.astype('<u2'))+';\n')
print(f'{len(verts)} vertices, {len(faces)} triangles')
