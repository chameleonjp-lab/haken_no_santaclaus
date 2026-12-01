"""Place and bind the reindeer's armature in the source artwork's pixel coordinates."""
import numpy as np

UNIT = .0058


def build_rig(geometry):
    points = geometry['positions'].astype(float) / UNIT
    parts = geometry['parts']
    names = geometry['names'].tolist()
    bones = []
    ids = {}
    targets = {}

    def add(name, parent, point, owner):
        ids[name] = len(bones)
        bones.append((name, parent, np.asarray(point, dtype=float)))
        targets[name] = owner

    def section(name, axis, level):
        # Intersect all edges with the section plane to locate its actual centre.
        group = names.index(name)
        tri = geometry['triangles']
        tri = points[tri[parts[tri[:, 0]] == group]]
        a = tri.reshape(-1, 3)
        b = tri[:, [1, 2, 0]].reshape(-1, 3)
        crosses = (a[:, axis] < level) != (b[:, axis] < level)
        a, b = a[crosses], b[crosses]
        hits = a + (b-a) * ((level-a[:, axis]) / (b[:, axis]-a[:, axis]))[:, None]
        return (hits.min(axis=0) + hits.max(axis=0)) / 2

    add('Pelvis', None, [123, 220, 0], 'Body')
    add('SpineRear', 'Pelvis', [65, 219, 0], 'Body')
    add('SpineMid', 'SpineRear', [8, 221, 0], 'Body')
    add('Chest', 'SpineMid', [-68, 226, 0], 'Body')
    add('NeckBase', 'Chest', [-98, 250, 0], 'Ruff')
    add('NeckMid', 'NeckBase', [-112, 289, 0], 'Ruff')
    add('Head', 'NeckMid', [-141, 323, 0], 'Head')
    add('TailBase', 'Pelvis', section('Tail', 0, 175), 'Tail')
    add('TailTip', 'TailBase', section('Tail', 0, 195), 'Tail')

    for suffix, sign in [('L', 1), ('R', -1)]:
        ear = 'Ear' + suffix
        add(ear, 'Head', section(ear, 2, sign * 26), ear)
        for limb, parent, chain in [
            ('Fore', 'Chest', [('Scapula', 214), ('Shoulder', 193),
                               ('Elbow', 151), ('Carpus', 98), ('Fetlock', 37), ('Hoof', 23)]),
            ('Hind', 'Pelvis', [('Hip', 224), ('Stifle', 168),
                                ('Hock', 100), ('Fetlock', 37), ('Hoof', 23)]),
        ]:
            part = limb + suffix
            for joint, level in chain:
                name = limb + joint + suffix
                pivot = section(part, 1, level)
                if joint == 'Scapula':
                    # Seat each shoulder pivot in the solid part of its upper leg section.
                    pivot += [0,0,1] if suffix == 'L' else [2,0,1]
                add(name, parent, pivot, part)
                parent = name

    weights = np.zeros((len(points), len(bones)))

    def bind(mask, axis, anchors):
        coords = points[mask, axis]
        centres = [pos for pos, _ in anchors]
        # Linear blend over neighboring joints, with zero slope at either end.
        if len(centres) == 1:
            weights[mask, ids[anchors[0][1]]] = 1
            return
        rows = np.flatnonzero(mask)
        segment = np.clip(np.searchsorted(centres, coords, side='right')-1, 0, len(centres)-2)
        for j, ((a, first), (b, second)) in enumerate(zip(anchors, anchors[1:])):
            chosen = segment == j
            t = np.clip((coords[chosen]-a)/(b-a), 0, 1)
            t = t*t*(3-2*t)
            weights[rows[chosen], ids[first]] = 1-t
            weights[rows[chosen], ids[second]] = t

    for k, part in enumerate(names):
        mask = parts == k
        if not mask.any():
            continue
        if part == 'Body' or part.startswith('ReinRing'):
            bind(mask, 0, [(-65,'Chest'), (8,'SpineMid'), (65,'SpineRear'), (123,'Pelvis')])
        elif part == 'Ruff' or 'Bell' in part:
            bind(mask, 1, [(226,'Chest'), (258,'NeckBase'), (302,'NeckMid'), (332,'Head')])
        elif part == 'Tail':
            bind(mask, 0, [(168,'Pelvis'), (181,'TailBase'), (205,'TailTip')])
        elif part.startswith('Ear'):
            edge = 1 if part.endswith('L') else -1
            anchors = sorted([(21*edge,'Head'), (34*edge,part)])
            bind(mask, 2, anchors)
        elif 'Hoof' in part:
            # The two digits of a hoof move together about the pastern.
            bind(mask, 1, [(0, part[:-1])])
        elif part.startswith(('Hind','Fore')):
            prefix, side = part[:-1], part[-1]
            if prefix == 'Fore':
                anchors = [(19,'Hoof'),(33,'Fetlock'),(62,'Carpus'),(119,'Elbow'),
                           (172,'Shoulder'),(205,'Scapula'),(224,'Chest')]
            else:
                anchors = [(19,'Hoof'),(33,'Fetlock'),(62,'Hock'),(134,'Stifle'),
                           (195,'Hip'),(233,'Pelvis')]
            bind(mask, 1, [(y, n if n in ('Chest','Pelvis') else prefix+n+side) for y,n in anchors])
        else:
            bind(mask, 1, [(0,'Head')])

    order = np.argsort(-weights, axis=1, kind='stable')[:, :4]
    factors = np.take_along_axis(weights, order, axis=1)
    assert np.allclose(factors.sum(axis=1), 1) and np.all(weights.sum(axis=0) > 0)
    return bones, targets, order.astype('uint8'), factors.astype('<f4')
