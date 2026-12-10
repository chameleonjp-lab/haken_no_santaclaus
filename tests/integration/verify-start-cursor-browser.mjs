import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {createRequire} from 'node:module'
const browsers=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'@playwright/test')
const engine=process.env.BROWSER||'chromium'
assert.ok(['chromium','webkit'].includes(engine),`Unsupported browser: ${engine}`)
const body=await readFile(new URL('../../src/integration/start-batch.mjs',import.meta.url),'utf8')
const browser=await browsers[engine].launch(engine==='chromium'?{...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']}:undefined)
try {
 const context=await browser.newContext({serviceWorkers:'block'})
 await context.route('**/*',route=>{
  const u=new URL(route.request().url())
  if(u.origin!=='https://santa-fixture.test')return route.abort('blockedbyclient')
  if(u.pathname==='/batch.mjs')return route.fulfill({body,contentType:'text/javascript'})
  return route.fulfill({contentType:'text/html',body:'<script type="module">import * as ledger from "/batch.mjs";window.tx=ledger.createLedger(indexedDB);window.ledger=ledger;</script>'})
 })
 const [a,b]=await Promise.all([context.newPage(),context.newPage()])
 for(const page of [a,b]){await page.goto('https://santa-fixture.test/');await page.waitForFunction(()=>window.tx)}
 const day='2026-12-09'
 const row=i=>({run_id:'ca000000-0000-4000-8000-'+String(i).padStart(12,'0'),scenario_id:'christmas-blocks-v7',rules_version:'santa-manual-v8',reindeer_type:'large'})
 const add=(p,i,t)=>p.evaluate(([r,d,t])=>window.tx(s=>ledger.register(s,r,d,true,false,()=> 'original',t)),[row(i),day,t])
 const claim=(p,t,early=false)=>p.evaluate(([t,u])=>window.tx(s=>ledger.claim(s,t,u)),[t,early])
 const done=(p,c,r,t)=>p.evaluate(([c,r,t])=>window.tx(s=>ledger.settle(s,c,r,t,()=> 'replacement',()=>0)),[c,r,t])
 await add(a,1,1);await add(a,2,2)
 const sent=await claim(a,60001)
 await add(b,3,60002)
 await done(a,sent,{status:'invalid',reason:'receipt_conflict',ordinal:2,accepted_through:2},60003)
 assert.equal(await claim(b,120002,true),undefined)
 await b.reload();await b.waitForFunction(()=>window.tx)
 assert.equal(await claim(b,120002,true),undefined,'reload must not reset the outstanding retry delay')
 const resend=await claim(b,120003)
 assert.equal(resend.id,sent.id)
 assert.deepEqual(resend.body.p_runs,[row(1),row(2),row(3)])
 await done(a,sent,{status:'accepted',accepted_through:2},120004)
 assert.deepEqual(await b.evaluate(()=>window.tx(s=>s.streams.original.rows.map(x=>x.payload.run_id))),[row(1).run_id,row(2).run_id,row(3).run_id])
 await done(b,resend,{status:'accepted',accepted_through:3},120005)
 assert.deepEqual(await a.evaluate(()=>window.tx(s=>[s.streams.original.rows,String(s.streams.replacement)])),[[],'undefined'])
 await a.reload();await a.waitForFunction(()=>window.tx)
 assert.equal(await claim(a,240005,true),undefined,'an accepted start must not be resent after reload')
 console.log('Real '+engine+' IndexedDB: invalid reply left all 3 original IDs, 60s backoff survived reload, stale prior reply ignored.')
}finally{await browser.close()}
