"""An in-place four-beat walk. Place each planting hoof on its ground plane."""
import numpy as np
from scipy.optimize import least_squares


def walk(joints, points, parts):
    by_name = {j.name: j.point for j in joints}
    tracks = {}
    duration = 1.32
    t = np.linspace(0, 1, 65)
    wave = 2 * np.pi * t
    bob = -.024 + .006 * np.cos(2 * wave)
    tracks['Pelvis', 'translation'] = by_name['Pelvis'] + np.column_stack((t*0, bob, t*0))

    def rotate(name, axis, angle):
        quat = np.zeros((len(t), 4))
        quat[:, axis] = np.sin(angle / 2)
        quat[:, 3] = np.cos(angle / 2)
        quat[-1] = quat[0]
        tracks[name, 'rotation'] = quat

    for front, side, phase in [(True, 'L', .25), (True, 'R', .75),
                               (False, 'L', 0.), (False, 'R', .5)]:
        limb = 'Fore' if front else 'Hind'
        names = [n + side for n in (('Shoulder', 'Elbow', 'Carpus') if front
                                    else ('Hip', 'Stifle', 'Hock'))]
        fetlock, hoof = limb + 'Fetlock' + side, limb + 'Hoof' + side
        chain = np.array([by_name[n][:2] for n in [*names, fetlock]])
        links = np.diff(chain, axis=0)
        hoof_part = next(p for p in parts if p['name'] == hoof)
        floor = points[hoof_part['vertexStart']:hoof_part['vertexStart']+hoof_part['vertexCount'], 1].min()
        s = (t + phase) % 1
        swing = np.clip((s - .625) / .375, 0, 1)
        stance = np.clip(s / .625, 0, 1)
        reach = -.092*np.cos(np.pi*stance) + .092*(np.cos(np.pi*swing)-1)
        lift = .073*np.sin(np.pi*swing)**2
        tip = .070*np.sin(2*np.pi*swing)*np.sin(np.pi*swing)
        angles = []
        for k in range(len(t)):
            ankle = chain[-1] + [reach[k], lift[k]-floor-bob[k]]
            prior = np.array([-.10, .20, -.06]) * np.sin(np.pi*swing[k])**2
            if not front:
                prior *= -1

            def errors(a):
                cs, sn = np.cos(a), np.sin(a)
                rotated = np.column_stack((links[:,0]*cs-links[:,1]*sn,
                                           links[:,0]*sn+links[:,1]*cs))
                return np.r_[120*(chain[0]+rotated.sum(axis=0)-ankle), .45*(a-prior)]

            seed = prior + (np.array([-.12,.18,-.06]) if front else np.array([.13,-.19,.05]))
            angles.append(least_squares(errors, seed, bounds=(-.95,.95)).x)
        absolute = np.asarray(angles)
        local = np.diff(np.column_stack((np.zeros(len(t)), absolute, tip, tip)), axis=1)
        for i, name in enumerate([*names, fetlock, hoof]):
            if np.max(abs(local[:, i])) > 1e-6:
                rotate(name, 2, local[:, i])

    rotate('Neck', 2, .025*np.sin(2*wave+.3))
    rotate('UpperNeck', 2, -.017*np.sin(2*wave+.2))
    rotate('Head', 2, .018*np.sin(2*wave-.4))
    rotate('TailBase', 1, .12*np.sin(wave))
    rotate('TailTip', 1, .09*np.sin(wave-.45))
    for sign, side in [(1,'L'),(-1,'R')]:
        rotate('Ear'+side, 0, sign*.035*np.sin(wave-.2))
        rotate('SideBell'+side, 2, sign*.13*np.sin(wave+.35))
    rotate('ChestBell', 2, .11*np.sin(2*wave))
    return duration*t, tracks
