"""Export the approved indexed Three.js surface as a standard skinned glTF 2.0 binary (NumPy)."""
import json
import struct
from pathlib import Path

import numpy as np

SOURCE = Path(__file__).resolve().parent
MODEL = SOURCE.parents[2] / "public/models/broad-antler-reindeer.glb"
UNIT = 0.0055  # Approved surface scale, metres per modelling unit.
# Vertex ranges follow the authored surface order after splitting its UV seams.
BODY_END, ANTLERS_END, BELLS_END = 18817, 23965, 27295


def joint_layout():
    # World-space bind pivots in modelling units, forward = -X and animal left = +Z.
    joints = [
        ("Pelvis", None, (121, 222, 0)),
        ("Spine", "Pelvis", (26, 222, 0)),
        ("Chest", "Spine", (-74, 223, 0)),
        ("NeckBase", "Chest", (-108, 243, 0)),
        ("NeckUpper", "NeckBase", (-136, 282, 0)),
        ("Head", "NeckUpper", (-157, 311, 0)),
        ("Ear.L", "Head", (-139, 325, 30)),
        ("Ear.R", "Head", (-139, 325, -30)),
        ("TailBase", "Pelvis", (170, 259, 2.4)),
        ("TailMid", "TailBase", (202, 234, 1.5)),
        ("TailTip", "TailMid", (212, 205, 0.5)),
    ]
    for side, sign in [("L", 1), ("R", -1)]:
        fore = [
            ("Scapula", -49, 241), ("Shoulder", -91, 196),
            ("Elbow", -63 if sign > 0 else -74, 143),
            ("Carpus", -68 if sign > 0 else -76, 80),
            ("Fetlock", -76 if sign > 0 else -80, 30),
            ("Hoof", -82 if sign > 0 else -84, 13),
        ]
        hind = [
            ("Hip", 133, 226), ("Stifle", 119, 163),
            ("Hock", 171 if sign > 0 else 161, 103),
            ("Fetlock", 166 if sign > 0 else 157, 31),
            ("Hoof", 162 if sign > 0 else 153, 13),
        ]
        for prefix, parent, points, lateral in [
            ("Fore", "Chest", fore, [46, 47, 41, 36 if sign > 0 else 43, 39, 39]),
            ("Hind", "Pelvis", hind, [44, 47, 43, 47, 47]),
        ]:
            for (part, x, y), z in zip(points, lateral):
                name = f"{prefix}{part}.{side}"
                joints.append((name, parent, (x, y, sign * z)))
                parent = name
    for name, point in [("Bell.Center", (-141, 146, 1)), ("Bell.L", (-136, 218, 68)),
                        ("Bell.R", (-141, 222, -68))]:
        joints.append((name, "Chest", point))
    return joints


def smoothstep(low, high, value):
    t = np.clip((value - low) / (high - low), 0, 1)
    return t * t * (3 - 2 * t)


def skin_positions(positions, joints):
    p = positions / UNIT
    x, y, z = p.T
    names = {joint[0]: i for i, joint in enumerate(joints)}
    weights = np.zeros((len(x), len(joints)))

    def mix(name, amount):
        weights[:] *= (1.0 - amount[:, None])
        weights[:, names[name]] += amount

    weights[:, names["Pelvis"]] = 1
    mix("Spine", 1 - smoothstep(24, 120, x))
    mix("Chest", 1 - smoothstep(-79, 24, x))
    neck = 1 - smoothstep(-106, -55, x)
    mix("NeckBase", neck * smoothstep(213, 265, y))
    mix("NeckUpper", neck * smoothstep(260, 300, y))
    head = np.maximum(smoothstep(289, 325, y), 1 - smoothstep(-187, -153, x))
    mix("Head", neck * head)
    for side, sign in [("L", 1), ("R", -1)]:
        ear = smoothstep(28, 52, sign * z) * smoothstep(308, 326, y)
        mix(f"Ear.{side}", ear * (1 - smoothstep(-102, -87, x)))
        for prefix, center, shoulder, falloff, parts in [
            ("Fore", -76, 250, 66, ["Scapula", "Shoulder", "Elbow", "Carpus", "Fetlock", "Hoof"]),
            ("Hind", 146, 249, 76, ["Hip", "Stifle", "Hock", "Fetlock", "Hoof"]),
        ]:
            # Each lower leg belongs only to its own chain. Blend across the
            # shoulder/haunch over the upper section, where it meets the body.
            distal = (1 - smoothstep(108, 143, y))
            on_side = smoothstep(1, 29, sign * z)
            near_axis = 1 - smoothstep(falloff * .52, falloff, np.abs(x - center))
            lower_side = (sign * z > 0) & ((x < 18) if prefix == "Fore" else (x > 18))
            upper = (1 - smoothstep(139, shoulder, y)) * near_axis * on_side
            influence = distal * lower_side + (1 - distal) * upper
            chain = [names[f"{prefix}{part}.{side}"] for part in parts]
            chain_weights = np.zeros((len(y), len(chain)))
            chain_weights[:, 0] = 1
            for k, idx in enumerate(chain[1:], 1):
                height = joints[idx][2][1]
                width = min(22, (joints[chain[k-1]][2][1] - height) * .39)
                child = 1 - smoothstep(height - width, height + width, y)
                chain_weights *= 1 - child[:, None]
                chain_weights[:, k] += child
            weights *= 1 - influence[:, None]
            weights[:, chain] += influence[:, None] * chain_weights

    def rigid(rows, name):
        weights[rows] = 0
        weights[rows, names[name]] = 1

    rigid(slice(BODY_END, ANTLERS_END), "Head")
    bell_ids = np.arange(ANTLERS_END, BELLS_END)
    for name, mask in [("Bell.Center", y[bell_ids] < 177),
                       ("Bell.L", (y[bell_ids] >= 177) & (z[bell_ids] > 0)),
                       ("Bell.R", (y[bell_ids] >= 177) & (z[bell_ids] < 0))]:
        rigid(bell_ids[mask], name)
    tail = slice(BELLS_END, None)
    rigid(tail, "TailBase")
    for name, lo, hi in [("TailMid", 225, 245), ("TailTip", 198, 216)]:
        child = 1 - smoothstep(lo, hi, y[tail])
        weights[tail] *= 1 - child[:, None]
        weights[tail, names[name]] += child

    ids = np.argsort(-weights, axis=1, kind="stable")[:, :4]
    selected = np.take_along_axis(weights, ids, axis=1)
    selected /= selected.sum(axis=1, keepdims=True)
    return ids.astype("uint8"), selected.astype("<f4")


def source_geometry():
    binary = (SOURCE / "surface.bin").read_bytes()
    magic, count, index_count, index_bytes = struct.unpack_from("<4I", binary)
    if magic != 0x52444552 or count != 29542 or index_bytes != 2:
        raise ValueError("Expected the approved broad-antler reindeer surface")
    offset = 16

    def take(dtype, size):
        nonlocal offset
        values = np.frombuffer(binary, dtype=dtype, offset=offset, count=size)
        offset += values.nbytes
        return values

    positions = take("<f4", count * 3).reshape(-1, 3)
    normals = take("<i2", count * 3).reshape(-1, 3).astype("<f4") / 32767
    normals /= np.linalg.norm(normals, axis=1, keepdims=True)
    uv = take("<u2", count * 2).reshape(-1, 2).copy()
    uv[:, 1] = 65535 - uv[:, 1]  # GLTFLoader loads image rows in native glTF orientation.
    offset = (offset + 3) & ~3
    indices = take("<u2", index_count)
    assert offset == len(binary)
    return positions, normals, uv, indices


def build():
    positions, normals, uv, indices = source_geometry()
    joints = joint_layout()
    joint_ids, weights = skin_positions(positions, joints)
    payload = bytearray()
    views, accessors = [], []

    def view(data, target=None):
        payload.extend(bytes(-len(payload) % 4))
        entry = {"buffer": 0, "byteOffset": len(payload), "byteLength": len(data)}
        if target is not None:
            entry["target"] = target
        views.append(entry)
        payload.extend(data)
        return len(views) - 1

    def accessor(data, component, kind, target=None, **props):
        accessors.append(dict(bufferView=view(data.tobytes(), target), componentType=component,
                              count=len(data), type=kind, **props))
        return len(accessors) - 1

    attributes = {
        "POSITION": accessor(positions, 5126, "VEC3", 34962, min=positions.min(0).tolist(),
                             max=positions.max(0).tolist()),
        "NORMAL": accessor(normals, 5126, "VEC3", 34962),
        "TEXCOORD_0": accessor(uv, 5123, "VEC2", 34962, normalized=True),
        "JOINTS_0": accessor(joint_ids, 5121, "VEC4", 34962),
        "WEIGHTS_0": accessor(weights, 5126, "VEC4", 34962),
    }
    faces = accessor(indices, 5123, "SCALAR", 34963)
    locations = np.array([p for _, _, p in joints], dtype=float) * UNIT
    inverse = np.tile(np.eye(4, dtype="<f4"), (len(joints), 1, 1))
    inverse[:, 3, :3] = -locations  # glTF stores matrices column first.
    binds = accessor(inverse, 5126, "MAT4")
    nodes = [{"name": "BroadAntlerReindeer", "mesh": 0, "skin": 0}]
    by_name = {joint[0]: i for i, joint in enumerate(joints)}
    for i, (name, parent, _) in enumerate(joints):
        local = locations[i] - (locations[by_name[parent]] if parent else 0)
        nodes.append({"name": name.replace(".", "_"), "translation": local.tolist()})
        if parent:
            nodes[1 + by_name[parent]].setdefault("children", []).append(i + 1)
    image = view((SOURCE / "coat.jpg").read_bytes())
    gltf = {
        "asset": {"version": "2.0", "generator": "Broad-antler reindeer rig builder"},
        "scene": 0, "scenes": [{"nodes": [0, 1]}], "nodes": nodes,
        "meshes": [{"name": "BroadAntlerSurface", "primitives": [
            {"attributes": attributes, "indices": faces, "material": 0}]}],
        "skins": [{"name": "ReindeerRig", "skeleton": 1, "joints": list(range(1, len(nodes))),
                   "inverseBindMatrices": binds}],
        "materials": [{"name": "ReindeerCoatAndHarness", "pbrMetallicRoughness": {
            "baseColorTexture": {"index": 0}, "roughnessFactor": 1, "metallicFactor": 0}}],
        "textures": [{"source": 0}], "images": [{"mimeType": "image/jpeg", "bufferView": image}],
        "accessors": accessors, "bufferViews": views, "buffers": [{"byteLength": len(payload)}],
    }
    header = json.dumps(gltf, separators=(",", ":")).encode()
    header += b" " * (-len(header) % 4)
    payload.extend(bytes(-len(payload) % 4))
    model = struct.pack("<4sII", b"glTF", 2, 28 + len(header) + len(payload))
    model += struct.pack("<I4s", len(header), b"JSON") + header
    model += struct.pack("<I4s", len(payload), b"BIN\0") + payload
    MODEL.write_bytes(model)
    print(f"{len(joints)} joints, {len(positions)} vertices, {len(indices)//3} triangles, {len(model)} bytes")


if __name__ == "__main__":
    build()
