"""Join the antler branches into one rounded, closed surface on each side."""
from pathlib import Path
import json,sys
import numpy as np
from scipy.ndimage import gaussian_filter1d,gaussian_filter,distance_transform_edt,binary_closing,binary_fill_holes,label
import vtk
from vtk.util.numpy_support import numpy_to_vtk,vtk_to_numpy

work=Path(sys.argv[1]);paths=json.loads((work/'horn-paths.json').read_text())
for side in 'LR':
    paths_side=[(name,np.array(data,float)) for name,data in paths.items() if name.startswith('Antler'+side)]
    allp=np.concatenate([pts for _,pts in paths_side]);lo=np.floor(allp[:,:3].min(axis=0)-12);hi=np.ceil(allp[:,:3].max(axis=0)+12)
    step=1.05;shape=np.ceil((hi-lo)/step).astype(int)+1;field=np.full(shape,200,np.float32)
    for name,rows in paths_side:
        pts=gaussian_filter1d(rows[:,:3],1.5,axis=0,mode='nearest')
        radius=gaussian_filter1d(rows[:,3],1.0,mode='nearest');radius[-1]=.45
        if name.endswith('Beam'):
            # Seat each antler root slightly inside the forehead.
            pts=np.vstack([pts[0]+[0,-4,0],pts]);radius=np.r_[max(2,radius[0]*.75),radius]
        local=np.full(shape,200,np.float32)
        for a,b,ra,rb in zip(pts,pts[1:],radius,radius[1:]):
            pad=max(ra,rb)+4;b0=np.maximum(0,np.floor((np.minimum(a,b)-pad-lo)/step).astype(int));b1=np.minimum(shape,np.ceil((np.maximum(a,b)+pad-lo)/step).astype(int)+1)
            sl=tuple(slice(l,h) for l,h in zip(b0,b1))
            if np.any(b1<=b0):continue
            grid=np.stack(np.meshgrid(*[np.arange(l,h)*step+v for l,h,v in zip(b0,b1,lo)],indexing='ij'),axis=-1)
            v=b-a;t=np.clip(np.einsum('...i,i->...',grid-a,v)/max(.0001,v@v),0,1)
            val=np.linalg.norm(grid-a-t[...,None]*v,axis=-1)-(ra+(rb-ra)*t)
            local[sl]=np.minimum(local[sl],val)
        # A small fillet joins each tine smoothly to its parent beam.
        k=2.5;blend=np.maximum(k-np.abs(field-local),0)/k
        field=np.minimum(field,local)-blend*blend*k*.25
    field=gaussian_filter(field,.55)
    # Correct the outside of the branched volume using its four visible
    # silhouettes. Preserve an inner core and limit changes to its vicinity.
    ref=np.load(work/('horn-guides-'+side+'.npz')); band=field<12; ids=np.where(band)
    wp=np.stack(ids,axis=1)*step+lo; original=field.copy()
    projected=[];guides=[]
    for target,mat,off in zip(ref['mask'],ref['matrix'],ref['offset']):
        uv=np.floor(wp@mat.T+off).astype(int);uv=np.clip(uv,0,499);projected.append(uv)
        guides.append(distance_transform_edt(~target)-distance_transform_edt(target))
    for it in range(19):
        delta=np.zeros(len(wp));total=np.zeros(len(wp));active=field[ids]<0
        for view,(uv,ref_dist) in enumerate(zip(projected,guides)):
            mask=np.zeros((500,500),bool);mask[uv[active,1],uv[active,0]]=True
            mask=binary_closing(mask,iterations=1)
            distance=distance_transform_edt(~mask)-distance_transform_edt(mask)
            x,y=uv.T;cur=distance[y,x];desired=ref_dist[y,x]
            coeff=np.exp(-np.maximum(0,-cur-1)**2/12)
            if (view==1 and side=='R') or (view==3 and side=='L'):coeff*=.68
            delta+=coeff*np.clip(desired-cur,-6,6);total+=coeff
        field[ids]+=np.clip(delta/(total+.7),-2.1,2.1)*.75
        field[ids]+=.065*(original[ids]-field[ids])
        field=np.minimum(np.maximum(gaussian_filter(field,.52),original-7.0),original+3.3)
    # Keep a single solid, rounded piece even where reference silhouettes
    # disagree or near and far branches overlap on the sheet.
    field=original+gaussian_filter(np.clip(field-original,-2.9,1.8),2.2)
    solid=binary_fill_holes(binary_closing(field<0,iterations=1))
    labels,_=label(solid);counts=np.bincount(labels.ravel());counts[0]=0
    solid=labels==np.argmax(counts)
    field=gaussian_filter((distance_transform_edt(~solid)-distance_transform_edt(solid)).astype(np.float32),1.0)
    vol=vtk.vtkImageData();vol.SetDimensions(*[int(i) for i in shape]);vol.SetOrigin(*lo);vol.SetSpacing(step,step,step)
    vol.GetPointData().SetScalars(numpy_to_vtk(field.ravel(order='F'),deep=True))
    iso=vtk.vtkFlyingEdges3D();iso.SetInputData(vol);iso.SetValue(0,0);iso.Update()
    dec=vtk.vtkQuadricDecimation();dec.SetInputConnection(iso.GetOutputPort());dec.SetTargetReduction(.53);dec.Update()
    normals=vtk.vtkPolyDataNormals();normals.SetInputConnection(dec.GetOutputPort());normals.AutoOrientNormalsOn();normals.ConsistencyOn();normals.SplittingOff();normals.Update()
    mesh=normals.GetOutput();positions=vtk_to_numpy(mesh.GetPoints().GetData());nn=vtk_to_numpy(mesh.GetPointData().GetNormals());faces=vtk_to_numpy(mesh.GetPolys().GetConnectivityArray()).reshape(-1,3)
    np.savez(work/('antler-'+side+'.npz'),points=positions,normals=nn,faces=faces)
