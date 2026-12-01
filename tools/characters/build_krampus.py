#!/usr/bin/env python3
"""Rebuild the original, stylised Krampus character using Blender 4.3.2.

    blender -b --factory-startup --python tools/characters/build_krampus.py
    blender -b --factory-startup --python tools/characters/build_krampus.py -- --skip-renders

Uses the editable Three.js shape and its bundled colour atlas.
Blender coordinates: Z up, -Y forward. The GLB exporter converts to Y up, +Z forward.
"""
from __future__ import annotations

import argparse
import json
import math
from pathlib import Path
import struct
import sys

import bpy
from mathutils import Euler, Quaternion, Vector

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "public/models/krampus.glb"
PREVIEWS = ROOT / "docs/previews"
METRICS = ROOT / "docs/krampus-metrics.json"
sys.path.insert(0, str(Path(__file__).resolve().parent / "krampus"))
from rig_surface import define_bones, build_body
FPS = 30
MATS = {}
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


def bone(name, head, tail, parent=None):
    BONES.append((name, Vector(head), Vector(tail), parent))


def build_skeleton():
    define_bones(bone)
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
        upper=Vector((s*.10,.020,-.400))
        fore=Vector((s*.10,-.050,-.465))
        hand=Vector((s*.02,-.045,-.265))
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
        thigh=Vector((s*.08,-.035,-.620));shin=Vector((s*.045,.10,-.595));hoof=Vector((0,-.195,-.190))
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
        elif bn.startswith(("Finger","Thumb")):
            # Fingers close across the side-facing palm. Their hinge axes
            # follow the hand as its parent bones turn during the attack.
            curl, _, spread=state[bn]
            side=1 if bn.endswith("_L") else -1
            axis=Vector((.85, side*.52, 0)) if bn.startswith("Thumb") else Vector((0,side,0))
            q=Quaternion(rest.inverted() @ axis.normalized(), -curl)
            if spread: q=q @ Quaternion(rest.inverted() @ Vector((1,0,0)), spread)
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
        "art_reference":"Project four-view Krampus model with revised hands"}
    METRICS.write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n")
    print("KRAMPUS_METRICS "+json.dumps(result))
    return result


def aim(obj,target):
    direction=Vector(target)-obj.location
    obj.rotation_euler=direction.to_track_quat("-Z","Y").to_euler()


def setup_studio():
    scene=bpy.context.scene
    scene.render.engine="CYCLES"
    scene.cycles.samples=24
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
    rig=build_skeleton()
    body=build_body(rig)
    animate(rig)
    export(rig,body)
    validate_and_measure()
    if not opts.skip_renders:render_previews(rig)
    print("KRAMPUS_BUILD_COMPLETE")


if __name__=="__main__":main()
