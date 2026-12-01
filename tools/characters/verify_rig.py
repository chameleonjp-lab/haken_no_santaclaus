"""Compare every authored bone transform with the exported GLB after Blender imports it."""
import hashlib
import json
import math
import sys
from pathlib import Path

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
import build_krampus as source

bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
expected = source.build_skeleton()
before = set(bpy.data.objects)
bpy.context.scene.render.fps = source.FPS
bpy.ops.import_scene.gltf(filepath=str(source.OUT))
(rig,) = [obj for obj in set(bpy.data.objects) - before if obj.type == 'ARMATURE']
tracks = {track.name: track for track in rig.animation_data.nla_tracks}
assert set(tracks) == set(source.ACTION_DURATIONS)
assert set(rig.pose.bones.keys()) == set(expected.pose.bones.keys())
for track in tracks.values():
    track.mute = True

max_position = max_angle = 0
sample_count = 0
grip = {}
for clip, duration in source.ACTION_DURATIONS.items():
    action = tracks[clip].strips[0].action
    rig.animation_data.action = action
    start, end = action.frame_range
    ticks = round(duration * source.FPS)
    for tick in sorted(set(range(0, ticks + 1, 2)) | {ticks}):
        fraction = tick / ticks
        frame = start + (end - start) * fraction
        bpy.context.scene.frame_set(int(frame), subframe=frame % 1)
        source.set_pose(expected, clip, fraction)
        bpy.context.view_layer.update()
        for bone in rig.pose.bones:
            original = expected.matrix_world @ expected.pose.bones[bone.name].matrix
            actual = rig.matrix_world @ bone.matrix
            angle = original.to_quaternion().rotation_difference(actual.to_quaternion()).angle
            max_angle = max(max_angle, min(angle, math.tau - angle))
            max_position = max(max_position, (original.translation - actual.translation).length)
        if clip == 'steal' and tick in (0, ticks):
            socket = rig.pose.bones['GrabSocket_R'].head
            grip['open' if tick == 0 else 'closed'] = [
                (rig.pose.bones[f'Finger{i}_02_R'].tail - socket).length for i in range(1, 5)
            ]
        sample_count += 1
assert max_position < .0001 and max_angle < .001
assert all(closed < opened for opened, closed in zip(grip['open'], grip['closed']))
for side in ('R', 'L'):
    assert rig.data.bones['GrabSocket_' + side].parent.name == 'Hand_' + side
result = {
    'file': 'public/models/krampus.glb',
    'sha256': hashlib.sha256(source.OUT.read_bytes()).hexdigest(),
    'blender': bpy.app.version_string,
    'authored_pose_samples': sample_count,
    'bones_per_pose': len(rig.pose.bones),
    'max_position_error_metres': max_position,
    'max_rotation_error_radians': max_angle,
    'socket_parents_verified': True,
    'right_fingertip_distances_to_grab_socket_metres': grip,
}
(source.ROOT / 'docs/krampus-validation.json').write_text(json.dumps(result, indent=2) + '\n')
print(result)
