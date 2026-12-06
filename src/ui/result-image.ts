import type { Result } from '../domain/types'
import { pointsToNextAward } from '../domain/awards'
import { awardName } from '../i18n/awards'
import type { Lang } from '../i18n'
import type { Tr } from './markup'

const prompts: Record<Lang, readonly [string, string]> = {
  ja: ['画像を保存', '保存した画像をXの投稿画面で添付してください。'],
  en: ['Save image', 'Attach the saved image in the X composer.'],
  es: ['Guardar imagen', 'Adjunta la imagen guardada en X.'],
  'pt-BR': ['Salvar imagem', 'Anexe a imagem salva no editor do X.'],
  'zh-Hans': ['保存图片', '请在 X 的发帖界面附上已保存的图片。'],
  fr: ['Enregistrer l’image', 'Joignez l’image enregistrée dans X.'],
  de: ['Bild speichern', 'Hänge das gespeicherte Bild im X-Editor an.'],
  ko: ['이미지 저장', '저장한 이미지를 X 게시 화면에 첨부하세요.'],
  ru: ['Сохранить изображение', 'Прикрепите сохранённое изображение в редакторе X.'],
  it: ['Salva immagine', 'Allega l’immagine salvata nel compositore di X.'],
  'zh-Hant': ['儲存圖片', '請在 X 的發文畫面附上已儲存的圖片。'],
  id: ['Simpan gambar', 'Lampirkan gambar yang disimpan di X.'],
  tr: ['Görseli kaydet', 'Kaydettiğin görseli X gönderisine ekle.'],
  vi: ['Lưu ảnh', 'Đính kèm ảnh đã lưu khi soạn bài trên X.'],
  th: ['บันทึกรูปภาพ', 'แนบรูปที่บันทึกไว้ในหน้าสร้างโพสต์ของ X'],
}
const W = 960, font = 'Georgia, "Noto Sans CJK JP", serif'

export function drawSantaResult(t: Tr, lang: Lang, r: Result, best: number, thanks: string, photo: HTMLCanvasElement | null) {
  const canvas = document.createElement('canvas')
  const photoH = photo ? 460 : 0
  canvas.width = W
  canvas.height = 767 + photoH
  const H = canvas.height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw Error('Canvas 2D unavailable')
  const put = (text: string, won: number, y: number, max: number, size: number, color: string, weight = 700, align: CanvasTextAlign = 'center') => {
    ctx.font = `${weight} ${size}px ${font}`
    for (;size > 19 && ctx.measureText(text).width > max;size -= 1) ctx.font = `${weight} ${size - 1}px ${font}`
    ctx.textAlign = align
    ctx.textBaseline = 'middle'
    ctx.fillStyle = color
    ctx.fillText(text, won, y, max)
  }
  const frame = (x: number, y: number, w: number, h: number, c: string, stroke?: string) => {
    ctx.beginPath();ctx.roundRect(x,y,w,h,17);ctx.fillStyle=c;ctx.fill()
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.stroke()}
  }
  const bg = ctx.createLinearGradient(0,0,0,H)
  bg.addColorStop(0,'#18362e');bg.addColorStop(1,'#11271f')
  ctx.fillStyle=bg;ctx.fillRect(0,0,W,H)
  frame(33,31,894,H-65,'#fff5dc','#e1bd79')
  ctx.fillStyle='#ac2941';ctx.fillRect(57,31,846,8)
  put(t('title'),480,79,810,41,'#81233a')
  put(t(r.reason === 'retired' ? 'retire' : 'cleared'),480,121,805,26,'#4c6757',600)
  if(photo){
    const x=64,y=151,w=832,h=368
    frame(x,y,w,h,'#203630')
    ctx.save();ctx.beginPath();ctx.roundRect(x,y,w,h,17);ctx.clip()
    // Fill any side margins using the same scene, then draw the uncropped
    // ceremony above it. The visible stage, not the full viewport, was captured.
    const fill=Math.max(w/photo.width,h/photo.height)*1.04
    const fw=photo.width*fill,fh=photo.height*fill
    ctx.filter='blur(18px) brightness(0.44)'
    ctx.drawImage(photo,x+(w-fw)/2,y+(h-fh)/2,fw,fh)
    ctx.filter='none'
    const factor=Math.min(w/photo.width,h/photo.height)
    const dw=photo.width*factor,dh=photo.height*factor
    ctx.drawImage(photo,x+(w-dw)/2,y+(h-dh)/2,dw,dh)
    ctx.restore()
    if(thanks){
      frame(86,535,788,57,'#ffecd1')
      put(thanks,480,565,744,32,'#233b32')
    }
  }
  let y=156+photoH
  put(awardName(lang,t,r.finalScore),480,y+15,824,46,'#81233a')
  const number=new Intl.NumberFormat(lang,{useGrouping:false})
  const n=(v: number)=>number.format(v)
  put(n(r.finalScore),480,y+112,785,121,'#263a31')
  put(t('score'),480,y+178,782,30,'#774754')
  const next=pointsToNextAward(r.finalScore)
  if(next!==null)put(t('nextAward').replace('{n}',n(next)),480,y+220,798,25,'#475a4d')
  put(t(r.rental.reindeerType)+' · '+t('quota')+' '+n(r.delivered)+' / 8',480,y+261,812,29,'#263a31')
  y+=305
  put(t('receipt'),480,y,810,29,'#81233a')
  const minus=(v: number)=>'−'+n(v)
  const rows: ReadonlyArray<readonly [string,string]> = [
    [t('base'),n(r.basePoints)], [t('bonus'),n(r.speedPoints)],
    [t('accident'),n(r.accidents.length)+' ('+minus(r.accidentPenalty)+')'],
    [t('stolen'),n(r.thefts.length)+' ('+minus(r.theftPenalty)+')'],
    [t('shortfall'),n(r.quotaShortfall)+' ('+minus(r.quotaPenalty)+')'],
    [t('total'),n(r.evaluationTotal)],
    [t('skipped'),r.skippedSec.toFixed(1)+' '+t('seconds')],
    [t('best'),n(best)],
  ]
  for(const [i,[term,value]] of rows.entries()){
    const x=63+(i%2)*426,z=y+21+Math.floor(i/2)*59
    frame(x,z,408,50,i%2===0?'#f4e6c5':'#f6edd3')
    put(term,x+13,z+25,247,22,'#455a4b',650,'left')
    put(value,x+395,z+25,125,25,'#283e32',750,'right')
  }
  return canvas
}

// Capture directly from the currently rendered ceremony canvas, before the
// browser discards the WebGL drawing buffer. Never use a stock photo.
function snapshot(source: HTMLCanvasElement, stage: HTMLElement) {
  if(source.width < 2 || source.height < 2) return null
  const canvasRect=source.getBoundingClientRect(), stageRect=stage.getBoundingClientRect()
  if(!canvasRect.width||!canvasRect.height)return null
  const scaleX=source.width/canvasRect.width, scaleY=source.height/canvasRect.height
  const left=Math.max(0,(stageRect.left-canvasRect.left)*scaleX)
  const top=Math.max(0,(stageRect.top-canvasRect.top)*scaleY)
  const right=Math.min(source.width,(stageRect.right-canvasRect.left)*scaleX)
  const bottom=Math.min(source.height,(stageRect.bottom-canvasRect.top)*scaleY)
  const w=right-left,h=bottom-top
  if(w<2||h<2)return null
  const image=document.createElement('canvas')
  const factor=Math.min(1,800/Math.max(w,h))
  image.width=Math.max(1,Math.round(w*factor))
  image.height=Math.max(1,Math.round(h*factor))
  const ctx=image.getContext('2d')
  if(!ctx)return null
  ctx.drawImage(source,left,top,w,h,0,0,image.width,image.height)
  const sample=ctx.getImageData(Math.floor(image.width/2),Math.floor(image.height/2),1,1).data
  if(!sample[3])return null
  return image
}

export function bindSantaResultShare(host: HTMLElement, t: Tr, lang: Lang, result: Result, best: number, thanks: string) {
  const form=host.querySelector<HTMLFormElement>('.result .compose-form')
  if(!form)return null
  const label=prompts[lang]
  const info=document.createElement('span')
  info.setAttribute('role','status');info.hidden=true
  const launch=document.createElement('button')
  launch.type='button';launch.className='btn';launch.hidden=true;launch.textContent=t('share')
  launch.addEventListener('click',()=>HTMLFormElement.prototype.submit.call(form))
  const save=document.createElement('a')
  save.className='btn result-image-save'
  save.textContent=label[0];save.download='haken-no-santaclaus-result.png';save.hidden=true
  save.style.display='none';launch.style.display='none'
  form.append(save,launch,info)
  let token=0,busy=false,dead=false,hasPhoto=false
  let file: File|null=null, href=''
  function release(){
    if(href)URL.revokeObjectURL(href)
    href='';save.removeAttribute('href');save.hidden=true;save.style.display='none';launch.hidden=true;launch.style.display='none';info.hidden=true
  }
  function draw(photo: HTMLCanvasElement|null){
    if(dead)return
    const revision=++token
    file=null;release()
    Promise.resolve(document.fonts?.ready).then(()=>{
      if(dead||token!==revision)return
      let output: HTMLCanvasElement|null=null
      try{
        output=drawSantaResult(t,lang,result,best,thanks,photo)
        output.toBlob(blob=>{
          if(!dead&&revision===token&&blob?.size){
            try{
              href=URL.createObjectURL(blob)
              file=typeof File==='function'?new File([blob],save.download,{type:'image/png'}):null
              save.href=href
            }catch{release()}
          }
          if(output){output.width=0;output.height=0}
        },'image/png')
      }catch{
        if(output){output.width=0;output.height=0}
      }
    }).catch(()=>{})
  }
  const timer=window.setTimeout(()=>{if(!hasPhoto)draw(null)},750)
  const fallback=(showLauncher=false)=>{
    if(!href)return
    save.style.removeProperty('display')
    save.hidden=false;info.hidden=false;info.textContent=label[1]
    launch.hidden=!showLauncher
    if(showLauncher)launch.style.removeProperty('display')
  }
  function onSubmit(event: SubmitEvent){
    if(busy){event.preventDefault();return}
    if(!href)return // The existing text-only X form still works while generating.
    if(!form)return
    const formData=new FormData(form)
    const text=String(formData.get('text')??''), url=String(formData.get('url')??'')
    // The text intent uses the same game-specific hashtag as native sharing.
    const tag=String(formData.get('hashtags')??'')
    const payload={files:file?[file]:[],text:text+(tag?'\n#'+tag:''),url}
    let native=false
    try{native=Boolean(file)&&typeof navigator.share==='function'&&navigator.canShare?.({files:payload.files})===true&&navigator.canShare(payload)===true}catch{}
    if(!native){
      fallback()
      save.click()
      return // Keep default text+URL X composer submit in this same gesture.
    }
    event.preventDefault()
    const stamp=token;busy=true
    const finish=(error?: unknown)=>{
      busy=false
      if(dead||stamp!==token)return
      if(error && !(error instanceof DOMException&&error.name==='AbortError'))fallback(true)
    }
    try{Promise.resolve(navigator.share(payload)).then(()=>finish(),finish)}catch(error){finish(error)}
  }
  form.addEventListener('submit',onSubmit)
  return {
    result,lang,
    capture(source: HTMLCanvasElement, stage: HTMLElement){
      if(dead||hasPhoto)return
      try{
        const photo=snapshot(source,stage)
        if(photo){hasPhoto=true;draw(photo)}
      }catch{}
    },
    dispose(){dead=true;clearTimeout(timer);token++;file=null;release();form.removeEventListener('submit',onSubmit)},
  }
}
