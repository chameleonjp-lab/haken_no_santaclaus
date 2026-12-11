import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
const require = createRequire(import.meta.url)
const pw = require(process.env.PLAYWRIGHT_MODULE || '@playwright/test')
const ts = require(process.env.TYPESCRIPT_MODULE || 'typescript')
const engine = process.env.BROWSER || 'chromium'
assert.ok(['chromium','webkit'].includes(engine))
const host = 'https://chameleonjp-lab.github.io'
const app = host + '/haken_no_santaclaus/'
const api = 'https://santa-api.test'
const modules = new Map()
for (const file of ['integration/ranking.ts','integration/legacy-start-outbox.ts','integration/local.ts','integration/protocol.ts','integration/start-batch.mjs','domain/rules.ts']) {
  let source = await readFile(new URL('../../src/' + file, import.meta.url),'utf8')
  if (file.endsWith('/protocol.ts')) {
    source = source.replace(/https:\/\/[a-z0-9]+\.supabase\.co/,api)
    assert.ok(source.includes(api) && !source.includes('.supabase.co'))
  }
  modules.set('/src/'+file.replace(/\.ts$/,''),file.endsWith('.ts') ? ts.transpileModule(source,{
    compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022},
  }).outputText : source)
}
const browser = await pw[engine].launch(engine==='chromium'?{
  ...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox'],
}:undefined)
try {
 for (const rejectStorage of [false,true,'all']) {
  const context=await browser.newContext({serviceWorkers:'block'})
  const base=Date.parse('2026-12-11T23:58:00+09:00')
  await context.addInitScript(({base,rejectStorage})=>{
    window.testTime=base
    Date.now=()=>window.testTime
    if (rejectStorage) {
      const original = Storage.prototype.setItem
      Storage.prototype.setItem = function(key,value) {
        if (rejectStorage === 'all' || key.endsWith('outbox/start/08000000-0000-4000-8000-000000000099'))
          throw new DOMException('isolated legacy write refused','QuotaExceededError')
        return original.call(this,key,value)
      }
    }
  },{base,rejectStorage})
  const all=[],unexpected=[],errors=[]
  let release429
  const firstResponse=new Promise(resolve=>{release429=resolve})
  const cors={'access-control-allow-origin':host,'access-control-allow-methods':'POST,OPTIONS','access-control-allow-headers':'apikey,content-type','access-control-expose-headers':'Retry-After'}
  await context.route('**/*',async route=>{
    const u=new URL(route.request().url())
    if(u.origin===host){
      if(u.href===app) return route.fulfill({contentType:'text/html',body:'<script type="module">import {records} from "/src/integration/ranking"; window.records=records;</script>'})
      if(u.pathname==='/favicon.ico')return route.fulfill({status:204})
      if(modules.has(u.pathname))return route.fulfill({contentType:'text/javascript',body:modules.get(u.pathname)})
    }
    if(u.origin===api&&u.pathname==='/rest/v1/rpc/santa_record_start_v1'){
      if(route.request().method()==='OPTIONS')return route.fulfill({status:204,headers:cors})
      assert.equal(route.request().method(),'POST')
      all.push(route.request().postDataJSON())
      if(all.length===1){
        await firstResponse
        return route.fulfill({status:429,headers:{...cors,'Retry-After':'600'},body:'busy'})
      }
      return route.fulfill({headers:cors,json:true})
    }
    unexpected.push(u.origin+u.pathname)
    return route.abort()
  })
  const open=async()=>{
    const p=await context.newPage()
    p.on('pageerror',e=>errors.push(e.message))
    await p.goto(app)
    await p.waitForFunction(()=>window.records,undefined,{timeout:10000}).catch(error=>{
      throw new Error('Could not start fixture: '+JSON.stringify({unexpected,errors}),{cause:error})
    })
    return p
  }
  const a=await open(), b=await open()
  assert.equal(await a.evaluate(()=>typeof navigator.locks?.request),'function','this scenario requires actual Web Locks')
  const oldId='08000000-0000-4000-8000-000000000099'
  const newId='08000000-0000-4000-8000-000000000098'
  const start=(p,id)=>p.evaluate(id=>window.records.onStart(id,'small'),id)
  const flush=p=>p.evaluate(()=>window.records.flush())
  const moveClock=(p,offset)=>p.evaluate(t=>{window.testTime=t},base+offset)
  const firstPost=a.waitForRequest(r=>r.method()==='POST'&&r.url().endsWith('/santa_record_start_v1'))
  await start(a,oldId)
  await firstPost
  await start(b,newId)
  await flush(b)
  assert.deepEqual(all.map(x=>x.p_run_id),[oldId],'a second real tab may not send while the first holds the lock')
  release429()
  await flush(a)
  await a.close()
  await b.reload()
  await b.waitForFunction(()=>window.records)
  await moveClock(b,599999)
  await flush(b)
  assert.equal(all.length,1,'real reload must retain the CORS-visible delay across JST midnight')
  await moveClock(b,600000)
  await flush(b)
  assert.equal(all.length,3)
  assert.ok(all.slice(1).some(x=>JSON.stringify(x)===JSON.stringify(all[0])))
  assert.deepEqual(all.slice(1).map(x=>x.p_run_id).sort(),[newId,oldId])
  await b.reload()
  await b.waitForFunction(()=>window.records)
  await moveClock(b,660000)
  await flush(b)
  assert.equal(all.length,3)
  assert.equal(await b.evaluate(()=>window.records.pending),0)
  assert.deepEqual(unexpected,[])
  assert.deepEqual(errors,[])
  console.log(engine+' (LocalStorage start write '+(rejectStorage?'rejected':'accepted')+'): two real tabs retained the wait across midnight and replayed each original ID once.')
  await context.close()
 }
}finally{await browser.close()}
