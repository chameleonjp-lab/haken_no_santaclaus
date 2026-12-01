"""Place joints in the fitted animal and assign smooth, anatomically local weights."""
from dataclasses import dataclass
import numpy as np


@dataclass
class Joint:
    name: str
    parent: str | None
    part: str
    point: np.ndarray


def skeleton(points, faces, parts):
    parts_by_name = {part['name']: part for part in parts}
    joints = []

    def section(part, axis, value, across=(.5, .5)):
        # Slice the real triangles, not the pre-fit template. Use a fraction
        # of the section width to put shoulders and hips inside each limb.
        item = parts_by_name[part]
        triangles = points[faces[item['first']:item['first'] + item['count']]]
        a = triangles.reshape(-1, 3)
        b = np.roll(triangles, -1, axis=1).reshape(-1, 3)
        crossing = (a[:, axis] <= value) != (b[:, axis] <= value)
        a, b = a[crossing], b[crossing]
        t = ((value - a[:, axis]) / (b[:, axis] - a[:, axis]))[:, None]
        section_points = a + (b - a) * t
        lo, hi = section_points.min(0), section_points.max(0)
        fraction = np.full(3, .5)
        fraction[np.arange(3) != axis] = across
        return lo + (hi - lo) * fraction

    def add(name, parent, part, axis, value, across=(.5, .5)):
        joints.append(Joint(name, parent, part, section(part, axis, value, across)))

    add('Pelvis', None, 'Body', 0, .41, (.58, .50))
    add('Spine', 'Pelvis', 'Body', 0, .06, (.60, .50))
    add('Chest', 'Spine', 'Body', 0, -.33, (.61, .50))
    add('Neck', 'Chest', 'Ruff', 1, 1.23)
    add('UpperNeck', 'Neck', 'Ruff', 1, 1.46)
    add('Head', 'UpperNeck', 'Head', 0, -.625, (.53, .50))
    add('TailBase', 'Pelvis', 'Tail', 1, 1.20)
    add('TailTip', 'TailBase', 'Tail', 1, 1.075)

    for side, lateral in [('L', .75), ('R', .25)]:
        add('Ear' + side, 'Head', 'Ear' + side, 1, 1.66, (.5, .29 if side == 'L' else .42))
        front = 'Fore' + side
        back = 'Hind' + side
        add('Scapula' + side, 'Chest', 'Body', 0, -.265, (.77, lateral))
        add('Shoulder' + side, 'Scapula' + side, front, 1, 1.065, (.27, .5))
        add('Elbow' + side, 'Shoulder' + side, front, 1, .83, (.68, .5))
        add('Carpus' + side, 'Elbow' + side, front, 1, .515)
        add('ForeFetlock' + side, 'Carpus' + side, front, 1, .172)
        add('ForeHoof' + side, 'ForeFetlock' + side, 'ForeHoof' + side, 1, .082)
        add('Hip' + side, 'Pelvis', back, 1, 1.12, (.65, .5))
        add('Stifle' + side, 'Hip' + side, back, 1, .873, (.21, .5))
        add('Hock' + side, 'Stifle' + side, back, 1, .556)
        add('HindFetlock' + side, 'Hock' + side, back, 1, .172)
        add('HindHoof' + side, 'HindFetlock' + side, 'HindHoof' + side, 1, .082)

    for name in ['ChestBell', 'SideBellL', 'SideBellR']:
        item = parts_by_name[name]
        vertices = points[item['vertexStart']:item['vertexStart'] + item['vertexCount']]
        add(name, 'Chest', name, 1, float(vertices[:, 1].max() - .012))
    return joints


def skin(points, parts, joints):
    ids = np.zeros((len(points), 4), dtype=np.uint8)
    weights = np.zeros((len(points), 4), dtype=np.float32)
    joint_id = {j.name: i for i, j in enumerate(joints)}

    def transition(value, center, width):
        t = np.clip((value - center) / width + .5, 0, 1)
        return t * t * (3 - 2*t)

    for part in parts:
        name = part['name']
        side = name[-1]
        sl = slice(part['vertexStart'], part['vertexStart'] + part['vertexCount'])
        x, y, z = points[sl].T

        def chain(names, blends):
            # Ordered anatomical bands form a partition of unity on the surface.
            stops = [np.ones(len(y)), *blends, np.zeros(len(y))]
            for channel, bone in enumerate(names):
                w = stops[channel] - stops[channel + 1]
                mask = w > 1e-7
                if np.any(mask):
                    free = np.argmax(weights[sl][mask] == 0, axis=1)
                    rows = np.flatnonzero(mask) + sl.start
                    if np.any(weights[rows, free] != 0):
                        raise ValueError('More than four influences on ' + name)
                    ids[rows, free] = joint_id[bone]
                    weights[rows, free] = w[mask]

        if name.startswith(('ForeHoof', 'HindHoof')):
            # Shared pastern weights keep the overlap with the leg continuous.
            prefix = name[:-5]
            chain([name, prefix + 'Fetlock' + side], [transition(y, .084, .070)])
        elif name in ('ForeL', 'ForeR', 'HindL', 'HindR'):
            front = name.startswith('Fore')
            chain([('ForeHoof' if front else 'HindHoof') + side,
                   ('ForeFetlock' if front else 'HindFetlock') + side,
                   ('Carpus' if front else 'Hock') + side,
                   ('Elbow' if front else 'Stifle') + side,
                   ('Shoulder' if front else 'Hip') + side,
                   'Scapula' + side if front else 'Pelvis'],
                  [transition(y, .084, .07), transition(y, .172, .13),
                   transition(y, .515 if front else .556, .18),
                   transition(y, .83 if front else .873, .19),
                   transition(y, 1.065 if front else 1.12, .17)])
        elif name == 'Ruff':
            chain(['Chest', 'Neck', 'UpperNeck', 'Head'],
                  [transition(y, 1.23, .20), transition(y, 1.46, .18), transition(y, 1.595, .12)])
        elif name == 'Tail':
            chain(['TailTip', 'TailBase', 'Pelvis'],
                  [transition(y, 1.075, .11), transition(y, 1.218, .09)])
        elif name.startswith('Ear'):
            chain(['Head', name], [transition(abs(z), .166, .055)])
        elif name == 'Head' or name.startswith('Antler'):
            chain(['Head'], [])
        elif 'Bell' in name:
            chain([name], [])
        else:
            chain(['Chest', 'Spine', 'Pelvis'],
                  [transition(x, -.125, .34), transition(x, .245, .34)])
    if not np.allclose(weights.sum(axis=1), 1, atol=1e-6):
        raise ValueError('Weights must sum to one for every vertex')
    return ids, weights
