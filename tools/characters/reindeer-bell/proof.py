"""Compare the GLB reload with the reviewed Three.js shots and publish previews."""
import argparse
import json
import shutil
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

ORIGINS = [(185, 0), (805, 0), (175, 450), (805, 450)]
BACKGROUND = (171, 182, 204)


def save_proof(work, capture, output):
    output.mkdir(parents=True, exist_ok=True)
    views = Image.new('RGB', (1536, 1024), BACKGROUND)
    rig = Image.new('RGB', views.size, (239, 242, 246))
    data = json.loads((capture / 'overlay.json').read_text())
    report = json.loads((capture / 'roundtrip.json').read_text())
    report['beforeAfterExport'] = []
    for i, origin in enumerate(ORIGINS):
        source = np.array(Image.open(work / f'view{i}.png').convert('RGBA'))
        loaded = Image.open(capture / f'view{i}.png').convert('RGBA')
        target = np.array(loaded)
        a, b = source[:, :, 3] >= 128, target[:, :, 3] >= 128
        union, common = a | b, a & b
        overlap = np.sum(common) / np.sum(union)
        mean = np.abs(source[common, :3].astype(float) - target[common, :3]).mean()
        if overlap < .999 or mean > .5:
            raise ValueError(f'GLB photograph differs from approved shot {i}: {overlap}, {mean}')
        report['beforeAfterExport'].append(dict(outlineIoU=float(overlap), meanChannelErrorOf255=float(mean)))
        panel = Image.new('RGB', loaded.size, BACKGROUND)
        panel.paste(loaded, mask=loaded.getchannel('A'))
        height = 450 if i < 2 else 500
        views.paste(panel.crop((0, 0, 500, height)), origin)
        # Use the actual loaded skin as a faint backdrop. Draw far joints first.
        pale = Image.blend(panel, Image.new('RGB', loaded.size, (249, 250, 252)), .72)
        tile = Image.new('RGB', loaded.size, (239, 242, 246))
        tile.paste(pale, mask=loaded.getchannel('A'))
        draw = ImageDraw.Draw(tile)
        joints = {p['joint']: p for p in data[i]}
        for p in sorted(joints.values(), key=lambda q: -q['z']):
            name, parent = p['joint'], joints.get(p['parent'])
            color = '#916012' if 'Bell' in name else '#136b95' if name.endswith('L') else '#b5483a' if name.endswith('R') else '#384354'
            if parent:
                draw.line((parent['x'], parent['y'], p['x'], p['y']), fill=color, width=2)
            x, y = p['x'], p['y']
            draw.ellipse((x-2.6, y-2.6, x+2.6, y+2.6), fill=color, outline='white', width=1)
        rig.paste(tile.crop((0, 0, 500, height)), origin)
    views.save(output / 'four-views.png', optimize=True)
    rig.save(output / 'bones.png', optimize=True)
    frames = [Image.open(capture / f'walk{i}.png').convert('RGB').crop((80, 0, 420, 465)) for i in range(32)]
    # Quantize with a shared palette to keep the coat stable throughout the loop.
    palette = Image.fromarray(np.concatenate([np.asarray(f.resize((85, 116))) for f in frames], axis=0)).quantize(256)
    frames = [f.quantize(palette=palette, dither=Image.Dither.NONE) for f in frames]
    frames[0].save(output / 'walk.gif', save_all=True, append_images=frames[1:], loop=0,
                   duration=[int(round((i+1)*132/32)-round(i*132/32))*10 for i in range(32)],
                   disposal=1, optimize=True)
    for a, b in [('reindeer-bell-comparison.jpg', 'comparison.jpg'), ('measurements.csv', 'measurements.csv'),
                 ('visible-parts.json', 'visible-parts.json')]:
        shutil.copyfile(work / a, output / b)
    (output / 'roundtrip.json').write_text(json.dumps(report, indent=2) + '\n')
    print('Four before/after photographs:', report['beforeAfterExport'])


if __name__ == '__main__':
    cli = argparse.ArgumentParser(description=__doc__)
    for name in ('work', 'capture', 'output'):
        cli.add_argument(name, type=Path)
    save_proof(**vars(cli.parse_args()))
