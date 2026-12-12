import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createRecords} from '../../src/integration/ranking'
import type { LegacyReceipt } from '../../src/integration/legacy-start-outbox'
import {LegacyStartRetry, type Entry} from '../../src/integration/protocol'
test("same legacy start survives blocked LocalStorage and a temporary response across new records instances",async()=>{
 const disk=new Map<string,string>()
 const storage=()=>({
   get length(){return disk.size},
   getItem:(k:string)=>disk.get(k)??null,
   key:(i:number)=>[...disk.keys()][i]??null,
   setItem(k:string,v:string){if(k.includes('outbox/start/'))throw new Error('fixture storage full');disk.set(k,v)},
   removeItem:(k:string)=>{disk.delete(k)},
 })
 let now=Date.parse('2026-12-11T14:59:59Z'), failed=true, batchCalls=0
 const calls:Entry[]=[]
 const receipts=new Map<string,LegacyReceipt>()
 const legacyOutbox={save:async(r:LegacyReceipt)=>{receipts.set(r.entry.runId,structuredClone(r))},list:async()=>[...receipts.values()],remove:async(id:string)=>{receipts.delete(id)}}
 const remote={submit:async(e:Entry)=>{calls.push(e);if(failed)throw new LegacyStartRetry(600)},rank:async()=>[],submitStartBatch:async()=>{batchCalls++}}
 const runId='2f7fae33-9514-471d-880d-7976d3dbab0d'
 const first=createRecords({storage,now:()=>now,remote,legacyOutbox})
 first.onStart(runId,'large')
 await first.flush()
 assert.equal(calls.length,1)
 assert.equal(receipts.get(runId)?.day,'2026-12-11')
 const next=createRecords({storage,now:()=>now,remote,legacyOutbox})
 failed=false
 now+=599999
 await next.flush()
 assert.equal(calls.length,1)
 now+=2
 await next.flush()
 assert.equal(calls.length,2,'reopen after Retry-After must send the saved legacy run ID')
 assert.deepEqual(calls[0],calls[1])
 await createRecords({storage,now:()=>now,remote,legacyOutbox}).flush()
 await first.flush() // The old tab still has a memory copy after the new tab receives its ACK.
 assert.equal(calls.length,2)
 assert.equal(receipts.size,0)
 assert.equal(batchCalls,0)
})

test('a denied retry read cannot send the older LocalStorage receipt before the fallback deadline',async()=>{
 const disk=new Map<string,string>()
 const storage=()=>({
   get length(){return disk.size},
   getItem:(k:string)=>disk.get(k)??null,
   key:(i:number)=>[...disk.keys()][i]??null,
   setItem(k:string,v:string){if(k.includes('legacy-start-retry'))throw new Error('partial storage quota');disk.set(k,v)},
   removeItem:(k:string)=>{disk.delete(k)},
 })
 let now=Date.parse('2026-12-11T14:59:59Z'), denied=false, fail=true
 let gate: {due:number;failures:number}|undefined
 const calls:Entry[]=[]
 const legacyOutbox={
  save:async()=>{},list:async()=>[],remove:async()=>{},
  readRetry:async()=>{if(denied)throw new Error('temporarily denied');return gate},
  saveRetry:async(v:NonNullable<typeof gate>)=>{gate=v},
  clearRetry:async(v:NonNullable<typeof gate>)=>{if(gate?.due===v.due)gate=undefined},
 }
 const remote={submit:async(entry:Entry)=>{calls.push(entry);if(fail)throw new LegacyStartRetry(600)},rank:async()=>[]}
 const runId='2f7fae33-9514-471d-880d-7976d3dbab0d'
 const first=createRecords({storage,now:()=>now,remote,legacyOutbox})
 first.onStart(runId,'large')
 await first.flush()
 assert.equal(gate?.due,now+600000)
 assert.equal(calls.length,1)
 denied=true;fail=false
 const next=createRecords({storage,now:()=>now,remote,legacyOutbox})
 await next.flush()
 assert.equal(calls.length,1,'a hidden newer deadline is not zero')
 denied=false; now+=599999
 await next.flush()
 assert.equal(calls.length,1)
 now++
 await next.flush()
 assert.equal(calls.length,2)
 assert.deepEqual(calls[0],calls[1])
})

test('recheck the legacy deadline after reading the outbox, not only before it',async()=>{
 const disk=new Map<string,string>()
 const storage=()=>({get length(){return disk.size},getItem:(k:string)=>disk.get(k)??null,
   key:(i:number)=>[...disk.keys()][i]??null,setItem:(k:string,v:string)=>{disk.set(k,v)},removeItem:(k:string)=>{disk.delete(k)}})
 let now=Date.parse('2026-12-11T14:59:59Z'), denied=false, turn=0
 const calls:Entry[]=[]
 const legacyOutbox={
  save:async()=>{},remove:async()=>{},
  list:async()=>{if(turn===0)denied=true;return []},
  readRetry:async()=>{if(denied)throw new Error('deadline unavailable after list');return undefined},
 }
 const remote={submit:async(entry:Entry)=>{calls.push(entry)},rank:async()=>[]}
 const runId='2f7fae33-9514-471d-880d-7976d3dbab0d'
 const client=createRecords({storage,now:()=>now,remote,legacyOutbox})
 client.onStart(runId,'large')
 await client.flush()
 assert.equal(calls.length,0)
 denied=false;turn++;now+=5000
 await client.flush()
 assert.equal(calls[0]?.runId,runId)
 assert.equal(calls.length,1)
})
