"""Render the reloaded GLB in Three.js. Requires Playwright, Chromium and Pillow."""
import base64
import io
import json
import os
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[2]
OUT=ROOT/'docs/previews/teal-reindeer'


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass


def png(data):
    return Image.open(io.BytesIO(base64.b64decode(data))).convert('RGBA')


def main():
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=ROOT))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    try:
        with sync_playwright() as pw:
            browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_EXECUTABLE'),
                args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
            page=browser.new_page()
            base=f'http://127.0.0.1:{server.server_port}'
            imports={'three':base+'/node_modules/three/build/three.module.js',
                     'three/addons/':base+'/node_modules/three/examples/jsm/'}
            page.goto(base+'/tools/characters/teal-reindeer/')
            page.set_content('<script type="importmap">'+json.dumps({'imports':imports})+'</script>')
            results=page.evaluate("""async base => {
                const m=await import(base+'/tools/characters/teal-reindeer/studio.mjs');
                return m.inspect(base+'/public/models/reindeer-teal-harness.glb');
            }""",base)
            browser.close()
    finally:
        server.shutdown()
        server.server_close()
    cfg=json.loads((HERE/'cameras.json').read_text())
    four=Image.new('RGB',(1536,1024),(163,178,203))
    for b,offset in zip(results['stills'],cfg['offset']):
        v=png(b);four.paste(v,tuple(offset),v)
    four.save(OUT/'glb-four-views.png')
    sheet=Image.new('RGB',(1080,2*(479+28)),(163,178,203))
    draw=ImageDraw.Draw(sheet)
    for j,(b,title) in enumerate(zip(results['rig']+[results['poses'][0],results['poses'][2]],
                            ['Armature / three-quarter','Armature / profile','Trot / first diagonal','Trot / second diagonal'])):
        x=j%2*540;y=j//2*(479+28)
        draw.text((x+14,y+6),title,fill=(35,44,61))
        v=png(b);sheet.paste(v,(x,y+28),v)
    sheet.save(OUT/'armature-and-trot.jpg',quality=92)
    (OUT/'motion.json').write_text(json.dumps(results['report'],indent=2)+'\n')
    print('Three.js loaded and moved every joint, rendered four rest views and tested the trot loop.')


if __name__=='__main__':
    main()
