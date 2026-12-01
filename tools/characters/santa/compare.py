"""Measure the rendered GLB using fixed camera framing and fixed part windows.
Usage: python tools/characters/santa/compare.py (Pillow, NumPy, SciPy).
No image registration, per-part warping, scale search, or background credit.
"""
from pathlib import Path
import json
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy.ndimage import gaussian_filter, binary_fill_holes, label

HERE = Path(__file__).resolve().parent
OUT = HERE.parents[2] / 'docs/previews/santa'
START = [0, 420, 740, 1180, 1536]
NAMES = ['Front', 'Facing left', 'Back', 'Facing right']
# The regions deliberately overlap. Small details are scored separately so
# large uninterrupted areas of red fabric cannot hide a different face or hand.
FRONT = {
 'cap':(138,68,307,178), 'pompom':(286,171,335,222),
 'face':(145,129,257,197),'eyes_brows':(159,133,242,170),'nose':(184,158,224,189),
 'beard':(98,184,297,332),'collar':(74,226,336,332),'brooch':(252,256,305,311),
 'chest':(99,330,313,403),'belt_buckle':(99,397,313,463),'coat_skirt':(77,459,335,567),
 'coat_trim':(61,555,350,631),'left_sleeve':(301,285,400,425),'right_sleeve':(11,285,110,425),
 'left_cuff':(311,422,406,498),'right_cuff':(5,422,100,498),
 'left_glove':(322,474,396,582),'right_glove':(15,474,89,582),
 'left_fingers':(322,517,394,583),'right_fingers':(17,517,89,583),
 'left_trouser':(205,628,325,683),'right_trouser':(87,628,206,683),
 'left_boot':(220,677,324,802),'right_boot':(90,677,193,802)
}
BACK = {
 'cap':(883,68,1027,187),'pompom':(902,179,960,233),'hair':(853,177,1073,286),
 'collar':(823,221,1103,328),'chest':(857,325,1069,405),'belt':(851,399,1071,451),
 'coat_skirt':(835,448,1090,570),'coat_trim':(811,557,1112,631),
 'left_sleeve':(766,284,861,444),'right_sleeve':(1064,284,1160,444),
 'left_cuff':(754,418,856,500),'right_cuff':(1069,418,1172,500),
 'left_glove':(762,480,834,584),'right_glove':(1091,480,1163,584),
 'left_fingers':(766,517,831,585),'right_fingers':(1094,517,1159,585),
 'left_trouser':(839,626,962,684),'right_trouser':(963,626,1086,684),
 'left_boot':(846,677,945,802),'right_boot':(980,677,1081,802)
}
PROFILE = {
 'cap':(516,67,693,196),'pompom':(666,178,719,233),'face':(490,131,601,201),
 'eye_brow':(510,132,547,171),'nose':(492,158,534,188),'ear':(556,152,600,202),
 'beard':(450,182,579,324),'hair':(582,179,691,267),'collar':(452,215,689,331),
 'chest':(448,327,539,401),'belt_buckle':(440,394,522,462),'coat_skirt':(438,459,511,559),
 'coat_trim':(433,555,712,632),'sleeve':(525,280,654,430),'cuff':(510,420,639,507),
 'glove':(501,475,603,589),'fingers':(502,523,590,590),
 'trouser':(500,625,655,685),'boot':(475,676,635,803)
}
# Manually registered right profile: the artist drew the second side with a
# slightly different hat, nose and glove. Its source windows use its own pixels.
RIGHT = {name:(1924-x1,y0,1924-x0,y1) for name,(x0,y0,x1,y1) in PROFILE.items()}
RIGHT.update({'cap':(1230,73,1411,200),'pompom':(1208,182,1263,235),'face':(1324,129,1434,204)})
def source_mask(rgb):
    # Blue backdrop against red, brown, peach and warm neutral character colors.
    mask=(rgb[:,:,2]-rgb[:,:,0]) < 14
    mask[:65]=False
    mask[802:]=False
    labs,count=label(mask)
    sizes=np.bincount(labs.ravel()); sizes[0]=0
    return binary_fill_holes(labs==sizes.argmax())

def score(source, actual, mask, predicted, bounds):
    x0,y0,x1,y1=bounds
    a,b,ma,mb=[v[y0:y1,x0:x1] for v in (source,actual,mask,predicted)]
    union=ma|mb; overlap=ma&mb
    if not union.any():return None
    # Boundary disagreements count as full error. Color is measured in sRGB.
    diff=np.where(overlap,np.abs(a-b).mean(axis=2)/255,1)
    sample=float(union.sum())
    # Luminance structure (11px Gaussian window, sigma=1.5), averaged only on foreground.
    grey=np.array([.2126,.7152,.0722])
    a=np.where(ma[:,:,None],a,128)@grey; b=np.where(mb[:,:,None],b,128)@grey
    def filt(im):return gaussian_filter(im,1.5,truncate=3.5)
    mx,my=filt(a),filt(b)
    vx=np.maximum(0,filt(a*a)-mx*mx);vy=np.maximum(0,filt(b*b)-my*my)
    cov=filt(a*b)-mx*my
    ss=((2*mx*my+6.5025)*(2*cov+58.5225))/((mx*mx+my*my+6.5025)*(vx+vy+58.5225))
    return dict(pixels=int(sample),silhouette_iou=round(100*overlap.sum()/sample,3),
                color=round(100*(1-diff[union].mean()),3),structure=round(100*ss[union].mean(),3))
def opposing_views(ref):
    # Orthographic front/back silhouettes must mirror exactly for a rigid rest
    # pose. Jaccard distance is a metric, so the triangle inequality gives a
    # shared upper bound on the lower of the two achievable IoUs.
    f=source_mask(ref[:,:420])
    b=source_mask(ref[:,740:1180])
    x=np.arange(-220,221)
    def framed(mask,columns):
        result=np.zeros((864,len(columns)),bool)
        valid=(columns>=0)&(columns<mask.shape[1])
        result[:,valid]=mask[:,columns[valid]]
        return result
    a=framed(f,205+x)
    # Pixel-centre convention: front centre = 205.5 and rear centre = 962.5.
    rear=framed(b,222-x)
    def bound(a,b):
        j=(a&b).sum()/(a|b).sum()
        return {'sourcePairIoU':round(100*j,3),'upperBoundForWorseView':round(50*(1+j),3)}
    stats={'fullSilhouette':bound(a,rear),
           'fingersRegion':bound(a[517:581,337:420],rear[517:581,337:420]),
           'pompomRegion':bound(a[170:225,300:360],rear[170:225,300:360])}
    # At this fixed registration, even the reference outlines disagree. Draw
    # the disagreement without re-using any generated model pixels.
    rgb=np.zeros((*a.shape,3),dtype='uint8');rgb[:]=[35,40,52]
    rgb[a&rear]=[220,221,215];rgb[a&~rear]=[250,83,90];rgb[rear&~a]=[54,202,221]
    overlay=Image.fromarray(rgb).crop((0,48,441,814))
    img=Image.new('RGB',(750,818),(35,40,52));img.paste(overlay,(10,44))
    draw=ImageDraw.Draw(img);font=ImageFont.truetype('DejaVuSans.ttf',22)
    draw.text((17,10),'Original front and mirrored back',font=font,fill='white')
    for i,(name,col) in enumerate([('Both',(220,221,215)),('Front only',(250,83,90)),('Back only',(54,202,221))]):
        y=104+i*47;draw.rectangle((489,y,509,y+20),fill=col);draw.text((520,y-3),name,font=font,fill='white')
    img.save(OUT/'reference-outlines.png')
    (OUT/'reference-agreement.json').write_text(json.dumps(stats,indent=2)+'\n')
    return stats

def main():
    image=Image.open(HERE/'reference.jpg').convert('RGB')
    ref=np.array(image,dtype=float)
    print('Opposing reference bounds',opposing_views(ref))
    measured={};render=Image.new('RGB',image.size,'#a1acc5');diff=Image.new('RGB',image.size,'#30333c')
    for i,(name,regions) in enumerate(zip(NAMES,[FRONT,PROFILE,BACK,RIGHT])):
        start,stop=START[i:i+2]
        view=Image.open(OUT/f'view-{i}.png').convert('RGBA')
        render.paste(view,(start,0),view)
        rgb=ref[:,start:stop];mask=source_mask(rgb);data=np.asarray(view)
        actual=data[:,:,:3].astype(float);pred=data[:,:,3]>=128
        scopes={'overall':(start,65,stop,805),**regions}
        measured[name]={part:score(rgb,actual,mask,pred,(x0-start,y0,x1-start,y1)) for part,(x0,y0,x1,y1) in scopes.items()}
        painted=np.full_like(actual,[45,48,56]);both=mask&pred
        painted[both]=np.maximum(45,np.abs(actual[both]-rgb[both])*3)
        painted[mask&~pred]=[255,67,80];painted[pred&~mask]=[45,222,244]
        diff.paste(Image.fromarray(painted.clip(0,255).astype('uint8')),(start,0))
    for filename,im in [('turnaround.jpg',render),('difference.jpg',diff)]:
        im.save(OUT/filename,quality=94)
    thumb=(1152,648)
    result=Image.new('RGB',(1152,2*(648+40)),(30,35,44));d=ImageDraw.Draw(result)
    font=ImageFont.truetype('DejaVuSans.ttf',22)
    for i,(im,title) in enumerate([(image,'Reference'),(render,'Three.js / reloaded GLB')]):
        y=i*688;d.text((18,y+4),title,font=font,fill='white');result.paste(im.resize(thumb,Image.Resampling.LANCZOS),(0,y+40))
    result.save(OUT/'comparison.jpg',quality=92)
    sheet=Image.new('RGB',(1250,600),'#a1acc5')
    for i,f in enumerate(['oblique-0','oblique-1','oblique-2','oblique-3','pose']):
        im=Image.open(OUT/(f+'.png')).convert('RGBA')
        im.thumbnail((250,565),Image.Resampling.LANCZOS)
        sheet.paste(im,(i*250+(250-im.width)//2,30),im)
    sheet.save(OUT/'pose-check.jpg',quality=92)
    (OUT/'measurements.json').write_text(json.dumps(measured,indent=2)+'\n')
    for name,parts in measured.items():
        print(name,parts['overall'], 'lowest by metric', {metric:min((v[metric],k) for k,v in parts.items()) for metric in ['silhouette_iou','color','structure']})
if __name__=='__main__':main()
