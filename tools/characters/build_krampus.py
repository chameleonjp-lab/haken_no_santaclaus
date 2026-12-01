#!/usr/bin/env python3
"""Rebuild the original, stylised Krampus character using Blender 4.3.2.

    blender -b --factory-startup --python tools/characters/build_krampus.py
    blender -b --factory-startup --python tools/characters/build_krampus.py -- --skip-renders

No downloaded geometry, paid services, external textures or Blender add-ons.
Blender coordinates: Z up, -Y forward. The GLB exporter converts to Y up, +Z forward.
"""
from __future__ import annotations

import argparse
import json
import math
from pathlib import Path
import random
import struct
import sys

import bpy
import bmesh
from mathutils import Euler, Matrix, Quaternion, Vector

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "public/models/krampus.glb"
PREVIEWS = ROOT / "docs/previews"
METRICS = ROOT / "docs/krampus-metrics.json"
RNG = random.Random(20261201)
FPS = 30
PARTS = []
MATS = {}
WEIGHTS = {}
BONES = []
ACTION_DURATIONS = {
    "idle": 2.4, "approach": 1.2, "telegraph": 0.9,
    "lunge": 0.6, "steal": 1.2, "retreat": 1.4,
}


def material(name, color, roughness=.65, metallic=0, emission=0):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*color, 1)
    m.use_backface_culling = True
    m.use_nodes = True
    p = m.node_tree.nodes.get("Principled BSDF")
    p.inputs["Base Color"].default_value = (*color, 1)
    p.inputs["Roughness"].default_value = roughness
    p.inputs["Metallic"].default_value = metallic
    if emission:
        p.inputs["Emission Color"].default_value = (*color, 1)
        p.inputs["Emission Strength"].default_value = emission
    MATS[name] = m
    return m


def build_materials():
    material("Fur_Charcoal", (.014, .024, .038), .84)
    material("Fur_BlueGray", (.035, .055, .076), .81)
    material("Fur_SilverTips", (.10, .14, .18), .8)
    material("Mask_WarmStone", (.14, .095, .060), .73)
    material("Mask_RaisedPlanes", (.225, .161, .102), .68)
    material("Deep_Shadow", (.007, .009, .012), .5)
    material("Horn_Brown", (.10, .055, .025), .52)
    material("Horn_AgedIvory", (.50, .35, .18), .48)
    material("Bone_Claws", (.77, .62, .37), .38)
    material("Eyes_Amber", (.95, .16, .008), .26, emission=2.0)
    material("Leather_Oxblood", (.23, .026, .035), .6)
    material("Metal_AntiqueBrass", (.53, .285, .065), .3, .78)
    material("Sack_Olive", (.10, .095, .035), .91)
    material("Gift_Crimson", (.58, .026, .053), .43)
    material("Gift_Teal", (.015, .275, .265), .43)
    material("Magic_Ice", (.03, .55, .65), .32, emission=1.1)


def mesh(name, verts, faces, mats, bone="Chest", indices=None, smooth=True):
    data = bpy.data.meshes.new(name)
    data.from_pydata(verts, [], faces)
    data.update()
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    if isinstance(mats, str):
        mats = [mats]
    for mat in mats:
        data.materials.append(MATS[mat])
    for i, p in enumerate(data.polygons):
        p.use_smooth = smooth
        if indices:
            p.material_index = indices[i]
    if bone:
        obj.vertex_groups.new(name=bone).add(list(range(len(verts))), 1.0, "REPLACE")
    PARTS.append(obj)
    return obj


def ellipsoid(name, center, scale, mat, bone, seg=20, rings=12, rot=None):
    c, s = Vector(center), Vector(scale)
    R = Euler(rot).to_matrix() if rot else Matrix.Identity(3)
    # Single pole vertices avoid zero-area triangles and black pole artifacts.
    verts = [c + R @ Vector((0,0,s.z))]
    for j in range(1,rings):
        theta = math.pi * j / rings
        for i in range(seg):
            phi = math.tau * i / seg
            v = Vector((s.x * math.sin(theta) * math.cos(phi),
                        s.y * math.sin(theta) * math.sin(phi), s.z * math.cos(theta)))
            verts.append(c + R @ v)
    south=len(verts)
    verts.append(c + R @ Vector((0,0,-s.z)))
    faces = [(0,1+i,1+(i+1)%seg) for i in range(seg)]
    for j in range(rings-2):
        for i in range(seg):
            faces.append((1+j*seg+i,1+(j+1)*seg+i,
                          1+(j+1)*seg+(i+1)%seg,1+j*seg+(i+1)%seg))
    last=1+(rings-2)*seg
    faces += [(south,last+(i+1)%seg,last+i) for i in range(seg)]
    return mesh(name, verts, faces, mat, bone)


def tube(name, points, radii, mat, bone, sides=10, elliptic=1.0, ring_mats=None, smooth=True):
    points = [Vector(p) for p in points]
    verts, faces, mids = [], [], []
    last_u = None
    for j, p in enumerate(points):
        direction = (points[min(j+1, len(points)-1)] - points[max(j-1, 0)]).normalized()
        reference = Vector((0,1,0)) if abs(direction.y) < .88 else Vector((1,0,0))
        u = direction.cross(reference).normalized()
        if last_u is not None and last_u.dot(u) < 0:
            u = -u
        v = direction.cross(u).normalized()
        last_u = u
        for i in range(sides):
            angle = math.tau * i / sides
            rr = radii[j]
            verts.append(p + u*math.cos(angle)*rr + v*math.sin(angle)*rr*elliptic)
    faces.append(tuple(range(sides-1, -1, -1)))
    mids.append(0)
    for j in range(len(points)-1):
        for i in range(sides):
            faces.append((j*sides+i, j*sides+(i+1)%sides,
                          (j+1)*sides+(i+1)%sides, (j+1)*sides+i))
            mids.append(ring_mats[min(j, len(ring_mats)-1)] if ring_mats else 0)
    faces.append(tuple((len(points)-1)*sides+i for i in range(sides)))
    mids.append(ring_mats[-1] if ring_mats else 0)
    return mesh(name, verts, faces, mat, bone, mids, smooth)


def tuft(name, base, direction, length, width, bone, pale=False):
    base, d = Vector(base), Vector(direction).normalized()
    bend = Vector((d.x*.15, .11, 0)) * length
    ps = [base, base+d*length*.28, base+d*length*.68+bend*.3, base+d*length+bend]
    rs = [width*.72, width, width*.55, .002]
    return tube(name, ps, rs, ["Fur_Charcoal", "Fur_BlueGray", "Fur_SilverTips"], bone,
                sides=7, elliptic=.64, ring_mats=[0, 1, 2 if pale else 1], smooth=True)


def ring(name, center, radius_a, radius_b, thickness, mat, bone,
         normal=(0,-1,0), segments=18, cross=6):
    n = Vector(normal).normalized()
    u = n.cross(Vector((0,0,1)) if abs(n.z) < .9 else Vector((0,1,0))).normalized()
    v = n.cross(u)
    c = Vector(center)
    verts, faces = [], []
    for i in range(segments):
        a = math.tau*i/segments
        outward = (u*math.cos(a) + v*math.sin(a)).normalized()
        p = c + u*radius_a*math.cos(a) + v*radius_b*math.sin(a)
        for j in range(cross):
            b = math.tau*j/cross
            verts.append(p + outward*thickness*math.cos(b) + n*thickness*math.sin(b))
    for i in range(segments):
        for j in range(cross):
            faces.append((i*cross+j, i*cross+(j+1)%cross,
                          ((i+1)%segments)*cross+(j+1)%cross, ((i+1)%segments)*cross+j))
    return mesh(name, verts, faces, mat, bone)


def box(name, center, scale, mat, bone, bevel=.02, rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=center, rotation=rot)
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = scale
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    if bevel:
        mod = obj.modifiers.new("Rounded edges", "BEVEL")
        mod.width = bevel
        mod.segments = 2
        bpy.ops.object.modifier_apply(modifier=mod.name)
    obj.data.materials.append(MATS[mat])
    obj.vertex_groups.new(name=bone).add(list(range(len(obj.data.vertices))), 1, "REPLACE")
    for p in obj.data.polygons:
        p.use_smooth = False
    PARTS.append(obj)
    return obj


def bone(name, head, tail, parent=None):
    BONES.append((name, Vector(head), Vector(tail), parent))


def build_skeleton():
    bone("Root", (0,0,0), (0,0,.3))
    bone("Pelvis", (0,0,1.55), (0,0,1.85), "Root")
    bone("Chest", (0,0,1.85), (0,0,2.36), "Pelvis")
    bone("Neck", (0,.0,2.36), (0,-.035,2.62), "Chest")
    bone("Head", (0,-.035,2.62), (0,-.035,3.02), "Neck")
    bone("Jaw", (0,-.32,2.54), (0,-.43,2.36), "Head")
    bone("Sack", (0,.3,2.27), (0,.6,1.84), "Chest")
    bone("Tail01", (0,.17,1.58), (.1,.44,1.3), "Pelvis")
    bone("Tail02", (.1,.44,1.3), (.38,.54,1.03), "Tail01")
    bone("Magic", (0,0,.05), (0,0,.18), "Root")
    for s, side in [(1,"L"), (-1,"R")]:
        bone("UpperArm_"+side, (s*.49,0,2.33), (s*.82,-.025,1.94), "Chest")
        bone("Forearm_"+side, (s*.82,-.025,1.94), (s*.96,-.18,1.51), "UpperArm_"+side)
        bone("Hand_"+side, (s*.96,-.18,1.51), (s*1.00,-.24,1.29), "Forearm_"+side)
        for k, dx in enumerate([-.105,-.035,.035,.105]):
            x = s*(1.00+dx)
            z = 1.31 - abs(dx)*.15
            p0 = (x,-.255,z)
            p1 = (x+s*dx*.18,-.29,z-.13)
            p2 = (x+s*dx*.25,-.345,z-.23)
            bone(f"Finger{k+1}_01_{side}", p0, p1, "Hand_"+side)
            bone(f"Finger{k+1}_02_{side}", p1, p2, f"Finger{k+1}_01_{side}")
        bone("Thumb_01_"+side, (s*.885,-.20,1.43), (s*.79,-.27,1.34), "Hand_"+side)
        bone("Thumb_02_"+side, (s*.79,-.27,1.34), (s*.79,-.34,1.25), "Thumb_01_"+side)
        bone("GrabSocket_"+side, (s*.995,-.35,1.34), (s*.995,-.42,1.34), "Hand_"+side)
        bone("Thigh_"+side, (s*.24,0,1.59), (s*.36,-.11,.98), "Pelvis")
        bone("Shin_"+side, (s*.36,-.11,.98), (s*.40,.18,.46), "Thigh_"+side)
        bone("Hoof_"+side, (s*.40,.18,.46), (s*.40,-.12,.13), "Shin_"+side)
    for i,x in enumerate([-.29,0,.29]):
        bone("Bell_"+str(i+1), (x,-.255,1.59), (x,-.26,1.40), "Pelvis")
    data = bpy.data.armatures.new("Krampus_Skeleton")
    rig = bpy.data.objects.new("Krampus", data)
    bpy.context.collection.objects.link(rig)
    bpy.context.view_layer.objects.active = rig
    rig.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    for name, head, tail, parent in BONES:
        b = data.edit_bones.new(name)
        b.head, b.tail = head, tail
        if parent:
            b.parent = data.edit_bones[parent]
        b.use_deform = True
    bpy.ops.object.mode_set(mode="OBJECT")
    rig["character"] = "Krampus"
    rig["style"] = "Original stylised Alpine folklore-inspired gift thief"
    rig["forward_axis_gltf"] = "+Z"
    rig["up_axis_gltf"] = "+Y"
    rig["root_motion"] = False
    rig["grab_sockets"] = "GrabSocket_R,GrabSocket_L"
    rig["animation_fps"] = FPS
    return rig


def build_torso():
    # A broad, hunch-backed rib cage narrows into a belted waist.
    tube("Ribcage", [(0,.04,1.54),(0,.03,1.75),(0,.04,2.05),(0,.07,2.27),(0,.09,2.40)],
         [.26,.32,.46,.52,.32], "Fur_Charcoal", "Chest", 24, .64)
    ellipsoid("Haunch", (0,.04,1.57), (.35,.24,.29), "Fur_Charcoal", "Pelvis")
    ellipsoid("Hunched_neck", (0,.12,2.43), (.33,.26,.34), "Fur_Charcoal", "Neck")
    # Layered pointed clumps create actual silhouette and overlap, not surface lines.
    for row, (z, width, n) in enumerate([(2.38,.52,13),(2.22,.49,15),(2.04,.41,13),(1.87,.33,10)]):
        for i in range(n):
            a = math.tau*i/n
            x = width*math.cos(a)
            y = .04 + width*.61*math.sin(a)
            d = (math.cos(a)*.48, math.sin(a)*.33, -1)
            tuft(f"Mane_{row}_{i}", (x,y,z+RNG.uniform(-.03,.03)), d,
                 RNG.uniform(.22,.34), RNG.uniform(.07,.11), "Chest", pale=(row==0 and i%3==0))
    # Throat V guides the eye toward the face and the chain.
    for i, (x,z) in enumerate([(-.22,2.42),(0,2.41),(.22,2.42),(-.15,2.25),(.15,2.25),(0,2.15)]):
        tuft("Throat_tuft_"+str(i),(x,-.26,z),(x*.3,-.13,-1),.35,.11,"Neck" if z>2.35 else "Chest",pale=i%2==0)
    # Split, gently curled tail remains visible in the rear review.
    tube("Tail_upper", [(0,.18,1.59),(.04,.35,1.44),(.1,.44,1.30)], [.10,.08,.07], "Fur_Charcoal","Tail01",10)
    tube("Tail_lower",[(.1,.44,1.30),(.26,.53,1.10),(.39,.54,1.04),(.49,.50,1.15)],
         [.07,.06,.055,.008],"Fur_BlueGray","Tail02",10)


def build_head():
    # Face has modeled forehead, projecting cheek planes, eye cavities and a muzzle.
    ellipsoid("Cranium", (0,-.045,2.77), (.286,.26,.355), "Fur_Charcoal", "Head", 24,16)
    # Hair encloses the back of the carved mask and breaks up the skull outline.
    for row,(z,w,depth,n) in enumerate([(3.055,.16,.12,7),(2.92,.24,.19,9),(2.77,.275,.21,10),(2.59,.24,.18,9)]):
        for i in range(n):
            a=math.pi*i/max(1,n-1)
            tuft(f"Occipital_mane_{row}_{i}",(w*math.cos(a),-.015+depth*math.sin(a),z),
                 (.35*math.cos(a),.28*math.sin(a),-1),.22+RNG.uniform(-.025,.025),.075,"Head",pale=row==0 and i%3==0)
    for i,x in enumerate([-.14,-.07,0,.07,.14]):
        tuft("Forehead_hair_"+str(i),(x,-.285,3.06),(x*.3,-.85,-1),.225,.059,"Head")
    # Flattened facial shield with a pinched jaw; radial layers maintain cheek volume.
    rings = [(3.00,.19,-.16,.12),(2.87,.29,-.27,.15),(2.70,.275,-.29,.16),(2.53,.22,-.29,.13),(2.43,.15,-.26,.10)]
    vs=[]
    for z,w,y,d in rings:
        for i in range(16):
            a=math.tau*i/16
            vs.append((w*math.cos(a), y+d*math.sin(a), z))
    fs=[]
    for j in range(len(rings)-1):
        for i in range(16): fs.append((j*16+i,j*16+(i+1)%16,(j+1)*16+(i+1)%16,(j+1)*16+i))
    fs += [tuple(range(15,-1,-1)),tuple(64+i for i in range(16))]
    mesh("Carved_facial_planes",vs,fs,"Mask_WarmStone","Head")
    for s,side in [(1,"L"),(-1,"R")]:
        # Eye sockets are substantially larger than the amber inset eyes.
        ellipsoid("Socket_"+side,(s*.145,-.423,2.783),(.125,.045,.070),"Deep_Shadow","Head",20,10,rot=(0,s*.14,0))
        ellipsoid("Amber_eye_"+side,(s*.147,-.459,2.785),(.072,.026,.032),"Eyes_Amber","Head",20,10,rot=(0,s*.22,0))
        ellipsoid("Slit_pupil_"+side,(s*.147,-.481,2.785),(.010,.008,.027),"Deep_Shadow","Head",12,8)
        # Downward inner brow angle gives a deliberate, readable expression.
        tube("Heavy_brow_"+side,[(s*.035,-.432,2.813),(s*.14,-.453,2.865),(s*.29,-.377,2.865)],
             [.045,.066,.025],"Mask_RaisedPlanes","Head",8, .8)
        tube("Cheek_ridge_"+side,[(s*.27,-.32,2.77),(s*.27,-.405,2.67),(s*.19,-.46,2.57)],
             [.057,.083,.038],"Mask_RaisedPlanes","Head",8,.63)
        # Long, angular goat ears with recessed oxblood interiors.
        ear=[(s*.245,-.015,2.86),(s*.38,-.035,2.94),(s*.64,.005,2.96),
             (s*.56,-.045,2.79),(s*.37,-.09,2.78),(s*.35,.065,2.86)]
        ef=[(0,1,5),(1,2,5),(2,3,5),(3,4,5),(4,0,5),(0,4,3,2,1)]
        mesh("Ear_shell_"+side,ear,ef,"Fur_BlueGray","Head",smooth=True)
        mesh("Ear_inset_"+side,[(s*.32,-.047,2.86),(s*.57,-.021,2.93),(s*.49,-.062,2.82)],
             [(2,1,0) if s>0 else (0,1,2)],"Leather_Oxblood","Head",smooth=False)
        for i in range(4):
            tuft("Sideburn_"+side+str(i),(s*(.25+.025*i),-.025,2.75-.09*i),
                 (s*.25,.10,-1),.24,.067,"Head",pale=i==1)
    # Nose bridge and upper muzzle form a hooked goat profile.
    tube("Nasal_bridge",[(0,-.37,2.89),(0,-.46,2.73),(0,-.58,2.64)],
         [.065,.080,.105],"Mask_RaisedPlanes","Head",10,.7)
    ellipsoid("Muzzle_L",(.095,-.48,2.566),(.145,.145,.09),"Mask_RaisedPlanes","Head",18,10)
    ellipsoid("Muzzle_R",(-.095,-.48,2.566),(.145,.145,.09),"Mask_RaisedPlanes","Head",18,10)
    nose=[(-.13,-.574,2.676),(.13,-.574,2.676),(.11,-.646,2.625),
          (0,-.663,2.586),(-.11,-.646,2.625),(0,-.52,2.62)]
    mesh("Goat_nose",nose,[(0,1,2,3,4),(0,5,1),(1,5,2),(2,5,3),(3,5,4),(4,5,0)],"Deep_Shadow","Head")
    for s in [-1,1]:
        ellipsoid("Nostril",(s*.078,-.651,2.634),(.036,.012,.018),"Deep_Shadow","Head",12,8)
        tube("Nostril_lip",[(s*.038,-.647,2.645),(s*.076,-.654,2.659),(s*.110,-.623,2.650)],
             [.010,.012,.005],"Mask_WarmStone","Head",6)
    ellipsoid("Lower_jaw",(0,-.39,2.435),(.19,.17,.105),"Mask_WarmStone","Jaw",20,12)
    tube("Crooked_mouth",[(-.207,-.504,2.513),(-.13,-.591,2.493),(0,-.614,2.484),(.13,-.589,2.50),(.214,-.50,2.54)],
         [.012,.020,.023,.017,.004],"Deep_Shadow","Head",8)
    for s in [-1,1]:
        tube("Upper_fang",[(s*.163,-.55,2.512),(s*.17,-.578,2.464),(s*.145,-.588,2.429)],
             [.029,.019,.002],"Bone_Claws","Head",9)
    tube("Tongue",[(.016,-.555,2.46),(.024,-.63,2.415),(.048,-.66,2.355),(.072,-.647,2.346)],
         [.041,.046,.033,.006],"Leather_Oxblood","Jaw",10,.40)
    for i, (x,y,z,l,w) in enumerate([(-.13,-.37,2.43,.32,.074),(.13,-.37,2.43,.32,.074),(0,-.34,2.38,.43,.11),(-.055,-.43,2.39,.29,.07),(.065,-.43,2.39,.33,.07)]):
        tuft("Forked_beard_"+str(i),(x,y,z),(x*.8,.12,-1),l,w,"Jaw",pale=i in [0,1])
    # Swept S-shaped horns taper continuously; ridges are real modeled geometry.
    for s,side in [(1,"L"),(-1,"R")]:
        ps=[(s*.225,.015,3.005),(s*.32,.03,3.17),(s*.445,.075,3.34),
            (s*.56,.12,3.54),(s*.575,.12,3.73),(s*.51,.075,3.90),
            (s*.395,-.01,4.035),(s*.29,-.075,4.10)]
        rs=[.115,.115,.098,.081,.065,.046,.026,.002]
        tube("Swept_horn_"+side,ps,rs,["Horn_Brown","Horn_AgedIvory","Bone_Claws"],"Head",16,
             ring_mats=[0,0,1,1,1,2,2])
        # Low relief rings follow the lower and middle portions of the actual curve.
        for k in range(16):
            t=(k+.35)/16*5.8
            j=min(int(t),6); f=t-j
            p=Vector(ps[j]).lerp(Vector(ps[j+1]),f)
            r=rs[j]*(1-f)+rs[j+1]*f
            tangent=Vector(ps[j+1])-Vector(ps[j])
            ring("Horn_growth_ridge_"+side+str(k),p,r,r,.008 if k<9 else .005,
                 "Horn_Brown" if k<5 else "Horn_AgedIvory","Head",tangent,16,5)
        for i in range(3):
            tuft("Horn_root_hair_"+side+str(i),(s*(.20+.045*i),.02,3.015),
                 (s*.7,.3,-.5),.16,.06,"Head")


def build_limbs():
    for s,side in [(1,"L"),(-1,"R")]:
        ua,fa,ha="UpperArm_"+side,"Forearm_"+side,"Hand_"+side
        ellipsoid("Shoulder_"+side,(s*.49,.005,2.32),(.24,.205,.22),"Fur_Charcoal",ua)
        for row,(z,r,n) in enumerate([(2.52,.12,7),(2.43,.205,10),(2.30,.23,11)]):
            for i in range(n):
                a=math.tau*(i+.37*row)/n
                tuft(f"Shoulder_mantle_{side}_{row}_{i}",
                     (s*.49+r*math.cos(a),.005+r*.8*math.sin(a),z),
                     (.50*math.cos(a),.36*math.sin(a),-1),.23+RNG.uniform(-.025,.025),.083,ua,
                     pale=row==0 and i%3==0)
        tube("Upper_arm_"+side,[(s*.49,0,2.33),(s*.63,-.01,2.18),(s*.80,-.025,1.97)],
             [.205,.18,.125],"Fur_Charcoal",ua,14,.83)
        ellipsoid("Elbow_"+side,(s*.82,-.025,1.94),(.135,.13,.14),"Fur_Charcoal",fa,16,10)
        tube("Forearm_"+side,[(s*.82,-.025,1.94),(s*.885,-.07,1.75),(s*.96,-.18,1.51)],
             [.14,.18,.093],"Fur_Charcoal",fa,14,.82)
        for row,(x,z,n) in enumerate([(.57,2.3,7),(.69,2.15,7),(.855,1.88,8),(.91,1.71,7)]):
            for i in range(n):
                a=math.tau*i/n
                r=.16 if row<2 else .14
                tuft(f"Arm_fur_{side}_{row}_{i}",(s*x+math.cos(a)*r, -.02+math.sin(a)*r*.75,z),
                     (s*.22,math.sin(a)*.25,-1),.24 if row<2 else .22,.071,
                     ua if row<2 else fa,pale=row==0 and i%3==0)
        # Leather cuff is a band with brass studs, hiding no articulation.
        tube("Cuff_"+side,[(s*.946,-.164,1.555),(s*.964,-.181,1.495)],[.108,.103],"Leather_Oxblood",fa,14)
        for i in range(4):
            ellipsoid("Cuff_stud",(s*.96+(.065*(i-1.5)/1.5),-.27,1.525),(.014,.012,.014),"Metal_AntiqueBrass",fa,8,6)
        ellipsoid("Palm_"+side,(s*.99,-.224,1.378),(.14,.082,.165),"Mask_WarmStone",ha,18,12,rot=(0,s*-.08,0))
        # Raised knuckles and two individually articulated sections on every digit.
        for k,dx in enumerate([-.105,-.035,.035,.105]):
            n1=f"Finger{k+1}_01_{side}";n2=f"Finger{k+1}_02_{side}"
            _,p0,p1,_=next(b for b in BONES if b[0]==n1)
            _,_,p2,_=next(b for b in BONES if b[0]==n2)
            ellipsoid("Knuckle_"+n1,p0,(.038,.045,.044),"Mask_RaisedPlanes",n1,12,8)
            tube("Digit_proximal_"+n1,[p0,p0.lerp(p1,.5),p1],[.034,.031,.028],"Mask_WarmStone",n1,9)
            tube("Digit_distal_"+n2,[p1,p1.lerp(p2,.5),p2],[.030,.028,.022],"Mask_RaisedPlanes",n2,9)
            tip=p2+Vector((s*dx*.08,-.075,-.065))
            tube("Claw_"+n2,[p2,p2.lerp(tip,.55)+Vector((0,-.012,0)),tip],
                 [.024,.017,.001],"Bone_Claws",n2,9)
        for n in ["Thumb_01_"+side,"Thumb_02_"+side]:
            _,p0,p1,_=next(b for b in BONES if b[0]==n)
            tube("Thumb_flesh_"+n,[p0,p0.lerp(p1,.5),p1],[.044,.040,.028],"Mask_WarmStone",n,10)
        _,_,p2,_=next(b for b in BONES if b[0]=="Thumb_02_"+side)
        tube("Thumb_claw_"+side,[p2,p2+Vector((s*.01,-.06,-.04)),p2+Vector((s*.02,-.095,-.06))],
             [.028,.019,.001],"Bone_Claws","Thumb_02_"+side,9)
        thigh,shin,hoof="Thigh_"+side,"Shin_"+side,"Hoof_"+side
        tube("Thigh_"+side,[(s*.24,0,1.59),(s*.31,-.035,1.32),(s*.36,-.11,1.0)],
             [.22,.21,.14],"Fur_Charcoal",thigh,16,.95)
        ellipsoid("Knee_"+side,(s*.36,-.11,.98),(.15,.15,.17),"Fur_BlueGray",shin,16,10)
        for i,dx in enumerate([-.075,0,.075]):
            tuft("Knee_lock_"+side+str(i),(s*.36+dx,-.242,1.075),(dx,-.12,-1),.20,.063,shin)
        tube("Reversed_hock_"+side,[(s*.36,-.11,.98),(s*.38,.05,.70),(s*.40,.18,.46)],
             [.14,.12,.087],"Fur_Charcoal",shin,14)
        tube("Pastern_"+side,[(s*.40,.18,.46),(s*.40,.08,.29),(s*.40,-.08,.16)],
             [.09,.10,.145],"Mask_WarmStone",hoof,12,.82)
        for row,(z,xx,yy,r,n) in enumerate([(1.48,.27,0,.20,9),(1.24,.33,-.045,.17,8),(.82,.38,.0,.11,7),(.39,.40,.13,.1,7)]):
            for i in range(n):
                a=math.tau*i/n
                tuft(f"Leg_fur_{side}_{row}_{i}",(s*xx+r*math.cos(a),yy+r*math.sin(a),z),
                     (math.cos(a)*.18,math.sin(a)*.18,-1),.23 if row<2 else .16,.062,
                     thigh if row<2 else shin if row==2 else hoof,pale=False)
        # A wide cloven pair with slanted sidewalls and a deep central split.
        for dx in [-.077,.077]:
            cx=s*.40+dx
            verts=[(cx-.067,-.27,.035),(cx+.067,-.27,.035),(cx+.066,.06,.035),(cx-.066,.06,.035),
                   (cx-.057,-.20,.22),(cx+.057,-.20,.22),(cx+.052,.055,.255),(cx-.052,.055,.255)]
            obj=mesh("Cloven_hoof_"+side,verts,[(0,3,2,1),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7),(4,5,6,7)],"Horn_Brown",hoof,smooth=False)
            bevel=obj.modifiers.new("Worn hoof edges","BEVEL");bevel.width=.023;bevel.segments=2
            bpy.context.view_layer.objects.active=obj
            bpy.ops.object.modifier_apply(modifier=bevel.name)
            tube("Hoof_growth_edge",[(cx-.057,-.204,.196),(cx,-.22,.19),(cx+.057,-.204,.196)],
                 [.008,.009,.008],"Horn_AgedIvory",hoof,5)


def build_accessories():
    # Oxblood belt and buckle supply warm contrast in a blue winter night.
    for z in [1.62,1.73]:
        ring("Belt_edge",(0,.02,z),.32,.215,.017,"Leather_Oxblood","Pelvis",normal=(0,0,1),segments=32)
    vs=[]
    for z in [1.62,1.73]:
        for i in range(32):
            a=math.tau*i/32
            vs.append((math.cos(a)*.325,.02+math.sin(a)*.22,z))
    mesh("Wide_leather_belt",vs,[(i,(i+1)%32,32+(i+1)%32,32+i) for i in range(32)],"Leather_Oxblood","Pelvis")
    box("Buckle_back",(0,-.221,1.68),(.17,.028,.12),"Metal_AntiqueBrass","Pelvis",.018)
    box("Buckle_inset",(0,-.24,1.68),(.108,.011,.062),"Leather_Oxblood","Pelvis",.009)
    box("Buckle_pin",(0,-.253,1.68),(.015,.014,.084),"Metal_AntiqueBrass","Pelvis",.004,rot=(0,.18,0))
    # A modeled alternating-link chain follows a sagging diagonal across the chest.
    for i in range(25):
        t=i/24
        x=.42-.78*t;z=2.37-.55*t
        y=-.22-.17*math.sin(math.pi*t)
        normal=(0,-1,0) if i%2==0 else (1,.05,-.75)
        ring("Chest_chain_link_%02d"%i,(x,y,z),.037,.026,.009,"Metal_AntiqueBrass","Chest",normal,16,6)
    for i,x in enumerate([-.29,0,.29]):
        bn="Bell_"+str(i+1)
        ring("Bell_hanger",(x,-.265,1.58),.026,.029,.008,"Metal_AntiqueBrass",bn,segments=12,cross=5)
        points=[(x,-.268,1.555),(x,-.268,1.52),(x,-.268,1.47),(x,-.268,1.42)]
        tube("Cast_bell",points,[.025,.065,.082,.098],"Metal_AntiqueBrass",bn,16)
        ellipsoid("Bell_dark_mouth",(x,-.268,1.416),(.085,.085,.009),"Deep_Shadow",bn,16,6)
        ring("Bell_lip",(x,-.268,1.42),.098,.098,.009,"Metal_AntiqueBrass",bn,(0,0,1),20,6)
        ellipsoid("Bell_clapper",(x,-.268,1.405),(.026,.026,.038),"Metal_AntiqueBrass",bn,12,8)
    # The sack is intentionally asymmetric and open, with three wrapped stolen gifts.
    ellipsoid("Stolen_gift_sack",(.04,.51,1.95),(.43,.325,.51),"Sack_Olive","Sack",24,16,rot=(.12,.10,-.10))
    tube("Gathered_sack_neck",[(.02,.53,2.25),(.0,.54,2.41),(.0,.54,2.46)],
         [.30,.23,.255],"Sack_Olive","Sack",18,.73)
    ring("Sack_rolled_rim",(0,.54,2.455),.255,.185,.027,"Sack_Olive","Sack",(0,0,1),24,7)
    ellipsoid("Sack_opening_shadow",(0,.54,2.45),(.235,.17,.02),"Deep_Shadow","Sack",20,6)
    for i in range(7):
        a=math.tau*i/7
        p=(.22*math.cos(a),.54+.165*math.sin(a),2.41)
        tube("Gathered_fabric_fold",[(p[0]*1.22,.54+(p[1]-.54)*1.2,2.23),p,(p[0]*1.08,.54+(p[1]-.54)*1.08,2.46)],
             [.023,.029,.012],"Sack_Olive","Sack",7)
    ring("Sack_cord",(0,.54,2.40),.24,.175,.012,"Horn_AgedIvory","Sack",(0,0,1),24,6)
    tube("Sack_cord_tail",[(.20,.45,2.40),(.25,.43,2.30),(.26,.40,2.22)], [.011,.009,.005],"Horn_AgedIvory","Sack",7)
    # Seam and patch are geometry, so the GLB uses no texture files.
    for i in range(9):
        z=1.60+i*.066
        yy=.51+.30*math.sqrt(max(0,1-((z-1.95)/.51)**2))
        tube("Sack_cross_stitch",[(-.02,yy+.005,z-.012),(.035,yy+.014,z+.013)], [.006,.006],"Horn_AgedIvory","Sack",5)
    box("Sack_patch",(.27,.745,1.96),(.15,.018,.17),"Leather_Oxblood","Sack",.022,rot=(.12,0,-.15))
    for i,(center,dims,mat,ang) in enumerate([
            ((-.12,.52,2.48),(.28,.24,.27),"Gift_Crimson",-.18),
            ((.13,.56,2.54),(.24,.22,.36),"Gift_Teal",.18),
            ((.02,.71,2.43),(.22,.21,.25),"Gift_Crimson",.1)]):
        c=Vector(center);sx,sy,sz=dims
        box("Stolen_present_"+str(i),c,dims,mat,"Sack",.018,rot=(.05,ang,0))
        box("Gift_ribbon_vertical",c+Vector((0,-sy*.505,0)),(.041,.012,sz+.018),"Horn_AgedIvory","Sack",.003,rot=(.05,ang,0))
        box("Gift_ribbon_horizontal",c+Vector((0,-sy*.515,0)),(sx+.012,.012,.04),"Horn_AgedIvory","Sack",.003,rot=(.05,ang,0))
        ring("Gift_bow_a",c+Vector((-.035,0,sz*.51)),.04,.024,.009,"Horn_AgedIvory","Sack",(0,0,1),12,5)
        ring("Gift_bow_b",c+Vector((.035,0,sz*.51)),.04,.024,.009,"Horn_AgedIvory","Sack",(0,0,1),12,5)
    # A leather shoulder strap carries the sack across the torso.
    tube("Sack_shoulder_strap",[(-.34,.38,2.35),(-.42,.12,2.45),(-.39,-.17,2.38),(-.24,-.29,2.15),(-.13,-.25,1.86)],
         [.043,.046,.043,.042,.037],"Leather_Oxblood","Chest",8,.36)
    # Sparse cyan magical fragments communicate hovering without adding wings.
    for i,a in enumerate([.2,1.3,2.8,4.0,5.3]):
        x,y=.63*math.cos(a),.43*math.sin(a)
        z=.12+(i%3)*.13
        mesh("Levitation_fragment_"+str(i),[(x,y,z+.047),(x-.022,y,z),(x,y-.018,z),(x+.022,y,z),(x,y+.018,z),(x,y,z-.047)],
             [(0,1,2),(0,2,3),(0,3,4),(0,4,1),(5,2,1),(5,3,2),(5,4,3),(5,1,4)],"Magic_Ice","Magic",smooth=False)
    for start,end in [(.1,.8),(2.2,2.9),(4.1,4.8)]:
        ps=[(.65*math.cos(a),.46*math.sin(a),.045) for a in [start+(end-start)*j/12 for j in range(13)]]
        tube("Levitation_arc",ps,[.007]*13,"Magic_Ice","Magic",6)


def join_body(rig):
    bpy.ops.object.select_all(action="DESELECT")
    for obj in PARTS:obj.select_set(True)
    bpy.context.view_layer.objects.active=PARTS[0]
    bpy.ops.object.join()
    body=bpy.context.object
    body.name="Krampus_Body"
    # glTF uses backface culling. Orient closed surfaces outward before export.
    bm=bmesh.new()
    bm.from_mesh(body.data)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    bm.to_mesh(body.data)
    bm.free()
    # Triangulate once so the measured triangles equal the exported triangles.
    mod=body.modifiers.new("Explicit game triangles","TRIANGULATE")
    bpy.ops.object.modifier_apply(modifier=mod.name)
    # A few very thin beveled decorations produce redundant zero-area triangles.
    bm=bmesh.new();bm.from_mesh(body.data)
    tiny=[f for f in bm.faces if f.calc_area()<=1e-9]
    bmesh.ops.delete(bm,geom=tiny,context="FACES_ONLY")
    bmesh.ops.delete(bm,geom=[e for e in bm.edges if not e.link_faces],context="EDGES")
    bmesh.ops.delete(bm,geom=[v for v in bm.verts if not v.link_faces],context="VERTS")
    bm.to_mesh(body.data);bm.free()
    arm=body.modifiers.new("Krampus skin","ARMATURE")
    arm.object=rig
    body.parent=rig
    body["source_generator"]="tools/characters/build_krampus.py"
    body["texture_files_required"]=0
    return body


def lerp(a,b,t):return Vector(a).lerp(Vector(b),t)


def motion_state(name,u):
    phase=math.tau*u
    # Every clip establishes the complete pose. No action borrows a previous state.
    st={"Pelvis":(0,0,.02*math.sin(phase)),"Chest":(.025,0,.025*math.sin(phase)),
        "Neck":(-.03,0,0),"Head":(0,.035*math.sin(phase),-.025*math.sin(phase)),
        "Jaw":(.015+.014*math.sin(phase),0,0),"Tail01":(0,.09*math.sin(phase),0),
        "Tail02":(.05,0,.10*math.sin(phase+.5)),"Sack":(.045*math.sin(phase-.4),0,.03*math.sin(phase)),
        "Magic":(0,u*math.tau,0)}
    directions={}
    bob=.055+.022*math.sin(phase)
    grip=.16
    anticipation=0
    reach=0
    retract=0
    if name=="approach":
        st["Chest"]=(.19,.03*math.sin(phase),.025*math.sin(phase))
        st["Head"]=(-.14,.025*math.sin(phase),0)
        bob=.11+.045*math.sin(phase)
        reach=.22
        grip=.10
    elif name=="telegraph":
        anticipation=math.sin(math.pi*u*.85)
        st["Chest"]=(-.12*anticipation,0,-.07*anticipation)
        st["Head"]=(.06*anticipation,-.09*anticipation,0)
        st["Jaw"]=(.13*anticipation,0,0)
        bob=.055-.08*anticipation
        grip=-.16*anticipation
    elif name=="lunge":
        reach=.78+.22*math.sin(math.pi*u)
        st["Chest"]=(.27,0,.03)
        st["Head"]=(-.20,0,-.025)
        st["Jaw"]=(.09,0,0)
        bob=.11+.055*math.sin(math.pi*u)
        grip=-.18+.14*u
    elif name=="steal":
        close=min(1,max(0,(u-.12)/.35))
        retract=min(1,max(0,(u-.43)/.57))
        reach=1-.67*retract
        grip=.04+1.04*close
        st["Chest"]=(.23-.18*retract,0,-.11*retract)
        st["Head"]=(-.14,.13*retract,0)
        bob=.10+.03*math.sin(math.pi*u)
    elif name=="retreat":
        st["Chest"]=(-.17,0,.10*math.sin(phase)*.3)
        st["Head"]=(.12,-.12,0)
        bob=.13+.035*math.sin(phase)
        reach=.15
        retract=1
        grip=1.02
    for s,side in [(1,"L"),(-1,"R")]:
        upper=Vector((s*.33,-.025,-.39))
        fore=Vector((s*.14,-.155,-.43))
        hand=Vector((s*.04,-.06,-.22))
        r=reach*(.75 if side=="L" else 1)
        upper=lerp(upper,(s*.28,-.52,-.08),r)
        fore=lerp(fore,(s*.10,-.42,.04),r)
        hand=lerp(hand,(s*.025,-.22,-.055),r)
        if anticipation:
            upper=lerp(upper,(s*.47,.10,.16),anticipation*.88)
            fore=lerp(fore,(s*.12,-.24,.28),anticipation*.88)
            hand=lerp(hand,(s*.02,-.16,.16),anticipation*.7)
        if retract and side=="R":
            upper=lerp(upper,(-.21,-.04,-.44),retract*.72)
            fore=lerp(fore,(.23,-.31,.23),retract*.85)
            hand=lerp(hand,(.14,-.10,.04),retract*.8)
        directions["UpperArm_"+side]=upper
        directions["Forearm_"+side]=fore
        directions["Hand_"+side]=hand
        thigh=Vector((s*.12,-.11,-.61));shin=Vector((s*.04,.29,-.52));hoof=Vector((0,-.30,-.33))
        if name in ["approach","lunge","retreat"]:
            tuck=.22 if name=="approach" else .36
            thigh=lerp(thigh,(s*.16,-.31,-.48),tuck)
            shin=lerp(shin,(0,.43,-.26),tuck)
            hoof=lerp(hoof,(0,-.18,-.38),tuck)
        if name=="idle":
            thigh.y+=.015*math.sin(phase+s*.4)
        directions["Thigh_"+side]=thigh
        directions["Shin_"+side]=shin
        directions["Hoof_"+side]=hoof
        for k in range(1,5):
            # Local X bends each finger toward the palm in this rest orientation.
            curl=grip*(.90+.045*k)
            st[f"Finger{k}_01_{side}"]=(-curl,0,(k-2.5)*.035*(1-min(grip,1)))
            st[f"Finger{k}_02_{side}"]=(-curl*.88,0,0)
        st["Thumb_01_"+side]=(-grip*.55,0,-s*grip*.18)
        st["Thumb_02_"+side]=(-grip*.70,0,0)
    for i in range(3):st["Bell_"+str(i+1)]=(.11*math.sin(phase+i*.65),0,.035*math.sin(phase+i))
    return st,directions,bob


def set_pose(rig,name,u):
    state,directions,bob=motion_state(name,u)
    posed={}
    rests={b.name:b.matrix_local.to_quaternion() for b in rig.data.bones}
    for bn,head,tail,parent in BONES:
        pb=rig.pose.bones[bn]
        pb.rotation_mode="QUATERNION"
        pb.location=(0,0,0)
        pb.scale=(1,1,1)
        rest=rests[bn]
        base=(posed[parent] @ rests[parent].inverted() @ rest) if parent else rest
        if bn in directions:
            desired=(tail-head).normalized().rotation_difference(directions[bn].normalized()) @ rest
            q=base.inverted() @ desired
        else:
            q=Euler(state.get(bn,(0,0,0)),"XYZ").to_quaternion()
        if bn=="Pelvis":
            # Local Y of the upright pelvis is world Z. This is visual hovering,
            # while the Root bone and armature transform remain fixed.
            pb.location=(0,bob,0)
        if bn=="Magic":
            pb.scale=(1+.035*math.sin(math.tau*u),)*3
        pb.rotation_quaternion=q
        posed[bn]=base @ q


def animate(rig):
    rig.animation_data_create()
    for name,duration in ACTION_DURATIONS.items():
        action=bpy.data.actions.new(name)
        action.use_fake_user=True
        rig.animation_data.action=action
        count=round(duration*FPS)
        # 15 Hz authored poses are resampled by the GLB exporter at 30 Hz.
        frames=list(range(0,count+1,2))
        if frames[-1]!=count:frames.append(count)
        for f in frames:
            set_pose(rig,name,f/count)
            for pb in rig.pose.bones:
                pb.keyframe_insert(data_path="rotation_quaternion",frame=f+1,group=pb.name)
                pb.keyframe_insert(data_path="location",frame=f+1,group=pb.name)
                pb.keyframe_insert(data_path="scale",frame=f+1,group=pb.name)
        for fc in action.fcurves:
            for kp in fc.keyframe_points:kp.interpolation="LINEAR"
        rig.animation_data.action=None
        track=rig.animation_data.nla_tracks.new()
        track.name=name
        strip=track.strips.new(name,1,action)
        strip.action_frame_start=1
        strip.action_frame_end=count+1
        strip.blend_type="REPLACE"
        strip.extrapolation="NOTHING"
        track.mute=True
    set_pose(rig,"idle",0)


def export(rig,body):
    OUT.parent.mkdir(parents=True,exist_ok=True)
    rig.animation_data.action=None
    for t in rig.animation_data.nla_tracks:t.mute=False
    bpy.ops.object.select_all(action="DESELECT")
    rig.select_set(True);body.select_set(True)
    bpy.context.view_layer.objects.active=rig
    bpy.context.scene.frame_start=1
    bpy.context.scene.frame_end=73
    bpy.context.scene.render.fps=FPS
    bpy.ops.export_scene.gltf(filepath=str(OUT),export_format="GLB",use_selection=True,
        export_yup=True,export_animations=True,export_animation_mode="NLA_TRACKS",
        export_nla_strips=True,export_force_sampling=True,export_frame_step=1,
        export_skins=True,export_def_bones=False,export_leaf_bone=False,
        export_morph=False,export_cameras=False,export_lights=False,
        export_extras=True,export_optimize_animation_size=True,
        export_anim_slide_to_zero=True,export_materials="EXPORT")
    for t in rig.animation_data.nla_tracks:t.mute=True


def read_glb(path):
    raw=path.read_bytes()
    magic,version,length=struct.unpack_from("<4sII",raw)
    assert magic==b"glTF" and version==2 and length==len(raw)
    at=12;document=None;binary=b""
    while at<len(raw):
        n,typ=struct.unpack_from("<I4s",raw,at);at+=8
        payload=raw[at:at+n];at+=n
        if typ==b"JSON":document=json.loads(payload)
        elif typ==b"BIN\x00":binary=payload
    return raw,document,binary


def accessor_values(doc,blob,index):
    acc=doc["accessors"][index]
    view=doc["bufferViews"][acc["bufferView"]]
    ctype={5120:("b",1),5121:("B",1),5122:("h",2),5123:("H",2),5125:("I",4),5126:("f",4)}
    code,sz=ctype[acc["componentType"]]
    dim={"SCALAR":1,"VEC2":2,"VEC3":3,"VEC4":4,"MAT4":16}[acc["type"]]
    stride=view.get("byteStride",dim*sz)
    start=view.get("byteOffset",0)+acc.get("byteOffset",0)
    return [struct.unpack_from("<"+code*dim,blob,start+i*stride) for i in range(acc["count"])]


def validate_and_measure():
    raw,doc,blob=read_glb(OUT)
    all_finite=all(math.isfinite(x) for i in range(len(doc.get("accessors",[]))) for row in accessor_values(doc,blob,i) for x in row)
    triangles=sum(doc["accessors"][p["indices"]]["count"]//3 for m in doc["meshes"] for p in m["primitives"])
    mins=[float("inf")]*3;maxs=[float("-inf")]*3
    weight_errors=0;max_joint=0;weighted_verts=0;degenerate_triangles=0;indices_in_range=True
    for m in doc["meshes"]:
        for p in m["primitives"]:
            positions=accessor_values(doc,blob,p["attributes"]["POSITION"])
            indices=[x[0] for x in accessor_values(doc,blob,p["indices"])]
            indices_in_range=indices_in_range and max(indices)<len(positions)
            for a,b,c in zip(indices[::3],indices[1::3],indices[2::3]):
                area=(Vector(positions[b])-Vector(positions[a])).cross(Vector(positions[c])-Vector(positions[a])).length*.5
                if area<=1e-10:degenerate_triangles+=1
            for xyz in positions:
                for k in range(3):mins[k]=min(mins[k],xyz[k]);maxs[k]=max(maxs[k],xyz[k])
            if "JOINTS_0" in p["attributes"]:
                for row in accessor_values(doc,blob,p["attributes"]["JOINTS_0"]):max_joint=max(max_joint,*row)
                for row in accessor_values(doc,blob,p["attributes"]["WEIGHTS_0"]):
                    weighted_verts+=1
                    if abs(sum(row)-1)>1e-5:weight_errors+=1
    clips=[]
    root_indices=[i for i,n in enumerate(doc["nodes"]) if n.get("name")=="Root"]
    root_constant=True;animation_scales_positive=True
    signatures=[]
    import hashlib
    for a in doc["animations"]:
        durations=[max(v[0] for v in accessor_values(doc,blob,s["input"])) for s in a["samplers"]]
        targets=[]
        payload=[]
        for ch in a["channels"]:
            n=ch["target"]["node"];path=ch["target"]["path"]
            values=accessor_values(doc,blob,a["samplers"][ch["sampler"]]["output"])
            targets.append(doc["nodes"][n].get("name",""))
            payload.append((n,path,values))
            if path=="scale" and any(x<=0 for row in values for x in row):animation_scales_positive=False
            if n in root_indices and any(any(abs(x-y)>1e-6 for x,y in zip(values[0],v)) for v in values):root_constant=False
        sig=hashlib.sha256(repr(payload).encode()).hexdigest()
        signatures.append(sig)
        clips.append({"name":a["name"],"duration_seconds":round(max(durations),6),"channels":len(a["channels"]),"key_data_sha256":sig})
    joint_count=len(doc["skins"][0]["joints"])
    checks={
        "glb_header_and_length":True,"finite_accessor_values":all_finite,
        "all_vertices_weighted_and_normalised":weight_errors==0,
        "joint_indices_in_range":max_joint<joint_count,
        "triangle_vertex_indices_in_range":indices_in_range,
        "no_zero_area_triangles":degenerate_triangles==0,
        "no_negative_node_scales":all(all(x>0 for x in n.get("scale",[1,1,1])) for n in doc["nodes"]),
        "positive_animation_scales":animation_scales_positive,
        "self_contained_no_external_resources":all("uri" not in b for b in doc.get("buffers",[])) and all("uri" not in im for im in doc.get("images",[])),
        "root_transform_constant_in_all_clips":root_constant,
        "six_independent_animation_data_sets":len(signatures)==6 and len(set(signatures))==6,
        "expected_clip_names":set(a["name"] for a in clips)==set(ACTION_DURATIONS),
        "both_grab_sockets_present":all(any(n.get("name")==s for n in doc["nodes"]) for s in ["GrabSocket_L","GrabSocket_R"]),
    }
    assert all(checks.values()),checks
    result={"file":"public/models/krampus.glb","generator":"tools/characters/build_krampus.py",
        "blender_version":bpy.app.version_string,"bytes":len(raw),"mebibytes":round(len(raw)/1048576,3),
        "triangles":triangles,"meshes":len(doc["meshes"]),"primitives":sum(len(m["primitives"]) for m in doc["meshes"]),
        "materials":len(doc["materials"]),"nodes":len(doc["nodes"]),"bones":joint_count,
        "skins":len(doc["skins"]),"weighted_export_vertices":weighted_verts,"textures":len(doc.get("textures",[])),
        "rest_bounds_gltf_xyz":{"minimum":mins,"maximum":maxs,"dimensions":[maxs[k]-mins[k] for k in range(3)]},
        "animations":clips,"checks":checks,
        "art_reference":"https://www.austria.info/en-us/inspiration/raucous-traditions/"}
    METRICS.write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n")
    print("KRAMPUS_METRICS "+json.dumps(result))
    return result


def aim(obj,target):
    direction=Vector(target)-obj.location
    obj.rotation_euler=direction.to_track_quat("-Z","Y").to_euler()


def setup_studio():
    scene=bpy.context.scene
    scene.render.engine="CYCLES"
    scene.cycles.samples=96
    # The distro's CPU Blender may omit OpenImageDenoise. Sampling works everywhere.
    scene.cycles.use_denoising=False
    scene.cycles.use_adaptive_sampling=True
    scene.cycles.adaptive_threshold=.025
    scene.render.resolution_x=1080;scene.render.resolution_y=1440
    scene.render.resolution_percentage=100
    scene.render.image_settings.file_format="JPEG"
    scene.render.image_settings.quality=95
    scene.render.image_settings.color_mode="RGB"
    scene.render.film_transparent=False
    scene.view_settings.view_transform="AgX"
    scene.world.color=(.035,.035,.035)
    scene.world.use_nodes=True
    bg=scene.world.node_tree.nodes.get("Background")
    bg.inputs["Color"].default_value=(.035,.055,.09,1)
    bg.inputs["Strength"].default_value=.4
    floor=material("Studio_floor",(.016,.027,.045),.64,.12)
    bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.17))
    bpy.context.object.name="StudioFloor_NOT_EXPORTED"
    bpy.context.object.data.materials.append(floor)
    def light(name,location,power,color,size,target):
        data=bpy.data.lights.new(name,"AREA");data.energy=power;data.color=color;data.shape="DISK";data.size=size
        obj=bpy.data.objects.new(name,data);bpy.context.collection.objects.link(obj);obj.location=location;aim(obj,target)
    light("Warm_key",(3,-4.5,6),780,(1,.78,.54),4,(0,0,2.0))
    light("Blue_fill",(-3,-2,3.3),540,(.39,.65,1),3,(0,0,2.0))
    light("Icy_rim",(1.4,3.4,4.8),1100,(.45,.78,1),3,(0,0,2.3))
    light("Face_softbox",(0,-4,2.9),110,(1,.90,.72),1.8,(0,-.2,2.8))
    light("Gift_rim",(-2,2,2.8),350,(1,.45,.20),2,(0,.4,2.1))
    data=bpy.data.cameras.new("ReviewCamera")
    cam=bpy.data.objects.new("ReviewCamera",data);bpy.context.collection.objects.link(cam)
    scene.camera=cam;data.type="ORTHO";data.ortho_scale=4.75
    return cam


def render_previews(rig):
    PREVIEWS.mkdir(parents=True,exist_ok=True)
    for track in rig.animation_data.nla_tracks:track.mute=True
    rig.animation_data.action=None
    cam=setup_studio()
    views=[("krampus-front.jpg",(5.1,-9,4.5),"idle",.15,4.75,(0,0,2.02)),
           ("krampus-rear.jpg",(-5.5,8.2,4.3),"idle",.15,4.75,(0,.05,2.02)),
           ("krampus-lunge.jpg",(-6.1,-8.5,4.2),"lunge",.46,5.0,(0,-.20,2.0))]
    for filename,position,clip,u,scale,target in views:
        set_pose(rig,clip,u)
        bpy.context.view_layer.update()
        cam.location=position;cam.data.ortho_scale=scale;aim(cam,target)
        bpy.context.scene.render.filepath=str(PREVIEWS/filename)
        bpy.ops.render.render(write_still=True)


def main():
    args=sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else []
    parser=argparse.ArgumentParser();parser.add_argument("--skip-renders",action="store_true")
    opts=parser.parse_args(args)
    bpy.ops.object.select_all(action="SELECT");bpy.ops.object.delete(use_global=False)
    for block in bpy.data.materials:bpy.data.materials.remove(block)
    build_materials()
    rig=build_skeleton()
    build_torso();build_head();build_limbs();build_accessories()
    body=join_body(rig)
    animate(rig)
    export(rig,body)
    validate_and_measure()
    if not opts.skip_renders:render_previews(rig)
    print("KRAMPUS_BUILD_COMPLETE")


if __name__=="__main__":main()
