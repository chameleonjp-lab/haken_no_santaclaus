"""Measure bind pivots and limb segments against the exported surface (NumPy, VTK)."""
import json
import struct
from pathlib import Path

import numpy as np
import vtk
from vtk.util.numpy_support import numpy_to_vtk

ROOT = Path(__file__).resolve().parents[3]
raw = (ROOT / "public/models/broad-antler-reindeer.glb").read_bytes()
header_length = struct.unpack_from("<I", raw, 12)[0]
doc = json.loads(raw[20:20 + header_length])
payload = memoryview(raw)[28 + header_length:]


def attribute(index, dtype, width):
    a = doc["accessors"][index]
    view = doc["bufferViews"][a["bufferView"]]
    return np.frombuffer(payload, dtype, count=a["count"] * width,
                         offset=view.get("byteOffset", 0) + a.get("byteOffset", 0)).reshape(-1, width)


def signed_distance(points, triangles):
    pts = vtk.vtkPoints()
    pts.SetData(numpy_to_vtk(points, deep=True))
    cells = vtk.vtkCellArray()
    cells.SetData(numpy_to_vtk(np.arange(len(triangles) + 1, dtype="int64") * 3, deep=True,
                               array_type=vtk.VTK_ID_TYPE),
                  numpy_to_vtk(triangles.astype("int64").ravel(), deep=True, array_type=vtk.VTK_ID_TYPE))
    surface = vtk.vtkPolyData()
    surface.SetPoints(pts)
    surface.SetPolys(cells)
    implicit = vtk.vtkImplicitPolyDataDistance()
    implicit.SetInput(surface)
    return implicit


primitive = doc["meshes"][0]["primitives"][0]
points = attribute(primitive["attributes"]["POSITION"], "<f4", 3)
triangles = attribute(primitive["indices"], "<u2", 1).reshape(-1, 3)
surfaces = {}
for name, low, high in [("body", 0, 18817), ("bells", 23965, 27295), ("tail", 27295, len(points))]:
    selected = ((triangles >= low) & (triangles < high)).all(axis=1)
    surfaces[name] = signed_distance(points, triangles[selected])
nodes = doc["nodes"]
parents = {child: i for i, node in enumerate(nodes) for child in node.get("children", [])}
locations = {}
depths, segments = {}, {}
for i in doc["skins"][0]["joints"]:
    node = nodes[i]
    name = node["name"]
    locations[i] = np.array(node["translation"]) + locations.get(parents.get(i), 0.)
    kind = "tail" if name.startswith("Tail") else "bells" if name.startswith("Bell") else "body"
    field = surfaces[kind]
    depth = -field.EvaluateFunction(locations[i]) * 1000
    assert depth > 0, f"Pivot outside surface: {name}"
    depths[name] = round(depth, 2)
    if name.startswith(("Fore", "Hind")):
        start = locations[parents[i]]
        samples = np.linspace(start, locations[i], 17)
        clearance = min(-field.EvaluateFunction(p) for p in samples) * 1000
        assert clearance > 0, f"Limb segment leaves surface: {name}"
        segments[name] = round(clearance, 2)
report = {"pivotClearanceMm": depths, "limbSegmentMinClearanceMm": segments, "samplesPerSegment": 17}
(ROOT / "docs/previews/broad-antler-reindeer/placement.json").write_text(json.dumps(report, indent=2) + "\n")
print(f"{len(depths)} internal pivots, {len(segments)} internal limb segments, {min(depths.values())} mm minimum pivot clearance")
