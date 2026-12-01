"""Keep tubular cross-sections rounded and close open section ends in the delivery mesh."""
import numpy as np
from scipy import ndimage as nd
def rounded(parts,base,fitted):
    out=fitted.copy()
    for k in parts:
        name=k['name'];s=slice(k['begin'],k['end']);shape=(k['nv']+1,k['nu']+1,3)
        old=base[s].reshape(shape)[:,:-1];cur=fitted[s].reshape(shape)[:,:-1]
        # Only the circular limbs, branches and bells use this constraint; broader
        # organic pieces keep higher-order deviations from a perfect oval.
        tube=name.startswith(('Antler','Fore','Hind','Tail','Ear')) or 'Bell' in name
        center=cur.mean(axis=1);start=old.mean(axis=1)
        c0=old-start[:,None];diff=cur-old-(center-start)[:,None]
        ang=np.linspace(0,2*np.pi,k['nu'],endpoint=False);freq=1 if tube else 4
        basis=np.stack([fn(i*ang) for i in range(1,freq+1) for fn in (np.sin,np.cos)],axis=1)
        stretch=basis@np.linalg.pinv(basis)
        deform=np.einsum('ab,nbc->nac',stretch,diff)
        r0=np.sqrt((c0**2).sum(axis=2).mean(axis=1));movement=np.sqrt((deform**2).sum(axis=2).mean(axis=1))
        ratio=np.minimum(1,(.40 if tube else .70)*r0/(movement+1e-7))
        deform*=ratio[:,None,None]
        delta=nd.gaussian_filter1d(center-start,1.7 if tube else 1.2,axis=0,mode='nearest')
        if name.startswith('Antler'):
            # Preserve the tangent and the circular thickness where each branch
            # grows out of the main beam. No twisting or paper-thin prongs.
            delta=nd.gaussian_filter1d(delta,2,axis=0,mode='nearest')
        model=start[:,None]+delta[:,None]+c0+deform
        mix=.92 if tube else .64
        if name=='Tail':mix=.87
        final=cur*(1-mix)+model*mix
        out[s]=np.concatenate([final,final[:,:1]],axis=1).reshape(-1,3)
    return out
