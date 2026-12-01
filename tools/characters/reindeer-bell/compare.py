"""Compare actual Three.js screenshots, excluding the studio background."""
from PIL import Image,ImageDraw,ImageFont
from scipy import ndimage as nd
import json
from common import *
from parts import trace_masks
VIEWS=['斜め前','左向き','背面','右向き']
# Fixed regions on the original 1536×1024 sheet. A dash means a hidden part.
REGIONS={
'全身':[(280,5,558,448),(846,5,1245,448),(341,475,500,942),(861,463,1277,938)],
'枝角':[(282,7,432,104),(894,7,1005,101),(348,477,491,563),(1116,466,1227,562)],
'耳':[(286,82,417,121),(932,78,976,117),(352,541,491,585),(1140,539,1189,584)],
'頭・鼻先':[(297,102,395,173),(849,99,955,163),(387,563,451,626),(1174,560,1274,635)],
'目':[(334,114,369,143),(885,106,923,139),None,(1200,573,1239,608)],
'首の毛':[(317,157,412,245),(909,154,1003,239),(382,596,463,648),(1116,614,1208,702)],
'胴体':[(391,174,535,292),(967,177,1205,296),(359,646,482,763),(915,645,1148,770)],
'胸帯・胴帯':[(320,174,476,281),(922,173,1113,296),(350,632,495,725),(1010,640,1201,771)],
'鈴':[(312,232,435,287),(912,230,1010,284),(341,690,502,728),(1119,697,1208,762)],
'前脚':[(329,286,419,446),(954,290,1020,447),None,(1106,766,1166,934)],
'後ろ脚':[(436,281,556,442),(1114,275,1243,447),(364,753,474,941),(866,752,990,936)],
'ひづめ':[(329,413,555,446),(954,418,1240,446),(365,906,476,941),(865,902,1163,935)],
'尾':[(495,185,540,244),(1175,192,1228,252),(394,657,447,727),(884,649,938,721)]}
def scores(a,b,mask,fg,reg):
    both=mask&fg;union=(mask|fg)&reg;overlap=both&reg
    if not union.any():return {}
    iou=overlap.sum()/union.sum()
    err=np.mean(np.abs(a.astype(float)-b.astype(float)),axis=2)/255
    color=1-(err[overlap].sum()+(union&~both).sum())/union.sum()
    # Luminance structure is evaluated on matching foreground centres; exclude
    # border patches by erosion, so the flat backdrop cannot raise the score.
    la=a@np.array([.2126,.7152,.0722]);lb=b@np.array([.2126,.7152,.0722])
    blur=lambda q:nd.gaussian_filter(q,1.5)
    ma,mb=blur(la),blur(lb);va=np.maximum(0,blur(la*la)-ma*ma);vb=np.maximum(0,blur(lb*lb)-mb*mb)
    cov=blur(la*lb)-ma*mb
    ssim=((2*ma*mb+6.5025)*(2*cov+58.5225))/((ma*ma+mb*mb+6.5025)*(va+vb+58.5225))
    inner=nd.binary_erosion(both,iterations=3)&reg
    return dict(outline=round(iou*100,2),appearance=round(color*100,2),structure=round(ssim[inner].mean()*100,2) if inner.any() else None)
def font(n):return ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc',n)
def run():
    photos,masks=source();data={};can=Image.new('RGB',(1536,1024),(171,182,204))
    out=Image.new('RGB',(1450,1900),'#f5f5f3');draw=ImageDraw.Draw(out)
    draw.text((45,22),'トナカイ｜元画像と立体モデルの比較',font=font(38),fill='#202c38')
    draw.text((47,84),'図の向きと倍率は元画像から推定。青はモデルだけがある部分、赤は元画像だけがある部分です。',font=font(21),fill='#3b4c56')
    for i,label in enumerate(['元画像','Three.jsで撮影','輪郭の差']):draw.text((155+465*i,131),label,font=font(24),fill='#263643')
    for v,(photo,ref) in enumerate(zip(photos,masks)):
        rgba=np.array(Image.open(WORK/f'view{v}.png').convert('RGBA'));rend=rgba[:,:,:3];fg=rgba[:,:,3]>=128
        # Canvases intentionally contain no source animal or source foot shadows.
        canv=Image.new('RGB',(500,500),(171,182,204));canv.paste(Image.fromarray(rend),mask=Image.fromarray(rgba[:,:,3]))
        s=canv.crop((0,0,500,450 if v<2 else 500));can.paste(s,tuple(ORIGIN[v]))
        img=photo.copy()
        if v<2:img[452:]=[171,182,204]
        delta=np.empty_like(img);delta[:]=[171,182,204];delta[ref&fg]=[213,217,218];delta[~ref&fg]=[31,130,172];delta[ref&~fg]=[201,64,82]
        d={};x,y=ORIGIN[v]
        for name,boxes in REGIONS.items():
            box=boxes[v]
            if box is None:continue
            a,b,c,e=box;reg=np.zeros_like(ref);reg[max(0,b-y):min(SIZE,e-y),max(0,a-x):min(SIZE,c-x)]=True
            if name=='全身':reg[:]=True
            d[name]=scores(photo,rend,ref,fg,reg)
        data[VIEWS[v]]=d
        title=f'{VIEWS[v]}　 全身の輪郭 {d["全身"]["outline"]:.2f}%'
        ty=187+v*420;draw.text((47,ty),title,font=font(21),fill='#324551')
        yy,xx=np.where(ref|fg);cx=(xx.min()+xx.max())/2;cy=(yy.min()+yy.max())/2
        rect=(int(cx-230),int(cy-240),int(cx+230),int(cy+240))
        for k,im in enumerate([Image.fromarray(img),canv,Image.fromarray(delta)]):
            tile=Image.new('RGB',(460,480),(171,182,204));tile.paste(im,(-rect[0],-rect[1]));tile=tile.resize((360,376),Image.Resampling.LANCZOS)
            out.paste(tile,(72+k*468,ty+37))
    out.save(WORK/'reindeer-bell-comparison.jpg',quality=94)
    can.save(WORK/'reindeer-bell-four-views.png')
    (WORK/'measurements.json').write_text(json.dumps(data,ensure_ascii=False,indent=2))
    print(json.dumps({v:k['全身'] for v,k in data.items()},ensure_ascii=False))
if __name__=='__main__':run()
