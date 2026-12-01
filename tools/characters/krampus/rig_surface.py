"""Rest joints and skin for the four-view model, using the same drawing coordinates as the source."""
import json
import math
import subprocess
import tempfile
from pathlib import Path

import bpy
from mathutils import Vector

SOURCE = Path(__file__).resolve().parent
# x points to the character's left, row points down and depth points backwards.
def point(x, row, depth):
    return Vector((x*.005, (depth-590)*.005, (823-row)*.005))

# Index to little finger. These are the centre lines inside the actual digits.
DIGITS = [
    ((135,579,556.5), (138,604,553), (122,630,548.7)),
    ((138.4,580,572.3), (142,609,571), (125.5,640,569.7)),
    ((141.8,578,588), (145,605,589.5), (129,635,590.8)),
    ((143.4,576,602.5), (147,597,606), (131,624,609.5)),
    ((124,559,553), (115.5,581,541.3), (117,599,538.5)),
]

def define_bones(bone):
    def add(name, start, end, parent=None):
        bone(name,point(*start),point(*end),parent)
    add('Root',(0,823,590),(0,780,590))
    add('Pelvis',(0,498,587),(0,451,586),'Root')
    add('Chest',(0,451,586),(0,329,584),'Pelvis')
    add('Neck',(0,329,584),(0,301,577),'Chest')
    add('Head',(0,301,577),(0,211,570),'Neck')
    add('Jaw',(0,309,537),(0,335,509),'Head')
    add('Sack',(0,351,656),(0,385,682),'Chest')
    add('Tongue',(0,325,508),(0,347,502),'Jaw')
    add('Collar_L',(10,341,591),(90,353,593),'Chest')
    add('Collar_R',(-10,341,591),(-90,353,593),'Chest')
    for s,side in [(1,'L'),(-1,'R')]:
        def limb(name, a,b,parent):
            def flip(p): return (s*p[0],p[1],p[2])
            add(name+'_'+side,flip(a),flip(b),parent)
        limb('UpperArm',(94,355,594),(114,435,598),'Collar_'+side)
        limb('Forearm',(114,435,598),(134,528,588),'UpperArm_'+side)
        limb('Hand',(134,528,588),(138,581,579),'Forearm_'+side)
        for i,(a,b,c) in enumerate(DIGITS):
            key = 'Finger'+str(i+1) if i<4 else 'Thumb'
            limb(key+'_01',a,b,'Hand_'+side)
            limb(key+'_02',b,c,key+'_01_'+side)
        limb('GrabSocket',(107,583,575),(100,583,568),'Hand_'+side)
        limb('Thigh',(48,530,589),(64,654,582),'Pelvis')
        limb('Shin',(64,654,582),(73,773,602),'Thigh_'+side)
        limb('Hoof',(73,773,602),(73,811,563),'Shin_'+side)
    for i,(x,u) in enumerate([(-47,523),(3,512),(52,523)]):
        add('Bell_'+str(i+1),(x,493,u),(x,530,u),'Pelvis')

def blend(a,b,t):
    t=max(0,min(1,t))
    t=t*t*(3-2*t)
    return [(name,w) for name,w in [(a,1-t),(b,t)] if w>0]

def hand_weights(side, x, row, u, finger=None):
    hand='Hand_'+side
    if row<547: return [(hand,1)]
    # For a point in the shared web choose the nearest digit centre line in
    # the cross-section. Below the web, each component belongs to its own finger.
    best=None
    for i,(a,b,c) in enumerate(DIGITS):
        if finger is not None and i!=finger: continue
        p,q=(a,b) if row<b[1] else (b,c)
        t=max(0,min(1,(row-p[1])/(q[1]-p[1])))
        cx=p[0]+t*(q[0]-p[0]); cu=p[2]+t*(q[2]-p[2])
        dist=(.55*(x-cx))**2+(u-cu)**2
        if best is None or dist<best[0]: best=(dist,i,a,b)
    dist,i,a,b=best
    key='Thumb' if i==4 else 'Finger'+str(i+1)
    first=key+'_01_'+side; last=key+'_02_'+side
    if row < b[1]-4:
        # Fade influence into the palm as the ray moves away from the root.
        distance_fade=max(0,1-max(0,math.sqrt(dist)-6)/18)
        t=max(0,min(1,(row-a[1]+6)/17))*distance_fade
        if row>a[1]+15: t=1
        return blend(hand,first,t)
    return blend(first,last,(row-b[1]+4)/8)

def weights(name,cat,x,row,u):
    side='L' if x>=0 else 'R'
    if cat=='hands': return hand_weights(side,abs(x),row,u)
    if cat=='claws':
        finger=4 if name.startswith('Thumb') else int(name[4])-1
        return hand_weights(side,abs(x),row,u,finger)
    if cat=='cuffs': return [('Forearm_'+side,1)]
    if cat=='arms':
        if row<370: return blend('Collar_'+side,'UpperArm_'+side,(row-332)/38)
        return blend('UpperArm_'+side,'Forearm_'+side,(row-419)/32)
    if cat=='legs':
        if row<553: return blend('Pelvis','Thigh_'+side,(row-499)/54)
        if row>755: return blend('Shin_'+side,'Hoof_'+side,(row-755)/31)
        return blend('Thigh_'+side,'Shin_'+side,(row-634)/38)
    if cat=='hooves': return [('Hoof_'+side,1)]
    if cat=='torso' or cat=='chain' or name.startswith('ManeChest'):
        return blend('Chest','Pelvis',(row-418)/55)
    if name.startswith('ManeShoulder'):
        if row<315: return blend('Head','Collar_'+side,(row-264)/51)
        return blend('Collar_'+side,'UpperArm_'+side,(row-338)/61)
    if name.startswith('ManeNape'):return blend('Head','Chest',(row-280)/59)
    if cat in ['gift','ribbon']: return [('Sack',1)]
    if cat=='bells': return [('Bell_'+str(int(name[-1])+1),1)]
    if cat=='belt': return [('Pelvis',1)]
    if cat=='tongue':return [('Tongue',1)]
    if cat=='mouth':return [('Jaw',1)]
    return [('Head',1)]

def build_body(rig):
    with tempfile.TemporaryDirectory() as tmp:
        output=Path(tmp)/'geometry.json'
        subprocess.run(['node',str(SOURCE/'prepare-geometry.mjs'),str(output)],check=True)
        parts=json.loads(output.read_text())
    coords=[]; faces=[]; uv=[]; normal=[]; colors=[]; influences=[]; slots=[]; material_defs={}
    for part in parts:
        offset=len(coords)
        desc=part['material']; key=json.dumps(desc,sort_keys=True)
        if key not in material_defs:material_defs[key]=desc
        slot=list(material_defs).index(key)
        points=part['points']; rgba=part['colours']; ns=part['normals']; uvs=part['uvs']
        for i in range(len(points)//3):
            x,y,z=points[3*i:3*i+3]
            coords.append((x,-z,y))
            nx,ny,nz=ns[3*i:3*i+3];normal.append((nx,-nz,ny))
            uv.append(uvs[2*i:2*i+2])
            colors.append(tuple(rgba[3*i:3*i+3])+ (1,) if rgba else (1,1,1,1))
            influences.append(weights(part['name'],part['category'],x*200,823-y*200,590-z*200))
        idx=part['indices']
        for i in range(0,len(idx),3):
            a,b,c=[v+offset for v in idx[i:i+3]]
            p,q,r=[Vector(coords[v]) for v in (a,b,c)]
            if (q-p).cross(r-p).length <= 2.2e-10:continue
            faces.append((a,b,c));slots.append(slot)
    mesh=bpy.data.meshes.new('KrampusSurface')
    mesh.from_pydata(coords,[],faces);mesh.update()
    body=bpy.data.objects.new('Krampus_Body',mesh);bpy.context.collection.objects.link(body)
    atlas=bpy.data.images.load(str(SOURCE/'krampus-albedo.png'));atlas.pack()
    for n,desc in enumerate(material_defs.values()):
        if desc['atlas']: name='Painted_surface'
        elif desc['vertex'] and desc['roughness']==.83: name='Hand_skin'
        elif desc['vertex'] and desc['roughness']==.49: name='Claw_ivory'
        else: name=f'Krampus_surface_{n}'
        mat=bpy.data.materials.new(name)
        mat.use_nodes=True;mat.use_backface_culling=True
        p=mat.node_tree.nodes.get('Principled BSDF')
        p.inputs['Base Color'].default_value=(*desc['color'],1)
        p.inputs['Roughness'].default_value=desc['roughness'];p.inputs['Metallic'].default_value=desc['metallic']
        if desc['atlas']:
            tex=mat.node_tree.nodes.new('ShaderNodeTexImage');tex.image=atlas
            mat.node_tree.links.new(tex.outputs['Color'],p.inputs['Base Color'])
        elif desc['vertex']:
            rgb=mat.node_tree.nodes.new('ShaderNodeVertexColor');rgb.layer_name='Tint'
            mat.node_tree.links.new(rgb.outputs['Color'],p.inputs['Base Color'])
        mesh.materials.append(mat)
    mesh.polygons.foreach_set('material_index',slots)
    mesh.polygons.foreach_set('use_smooth',[True]*len(faces))
    layer=mesh.uv_layers.new(name='UVMap')
    layer.data.foreach_set('uv',[v for tri in faces for idx in tri for v in uv[idx]])
    col=mesh.color_attributes.new(name='Tint',type='FLOAT_COLOR',domain='POINT')
    col.data.foreach_set('color',[v for c in colors for v in c])
    mesh.normals_split_custom_set_from_vertices(normal)
    groups={b.name:body.vertex_groups.new(name=b.name) for b in rig.data.bones}
    for i,items in enumerate(influences):
        for name,weight in items:groups[name].add([i],weight,'REPLACE')
    mod=body.modifiers.new('Krampus skin','ARMATURE');mod.object=rig;body.parent=rig
    return body
