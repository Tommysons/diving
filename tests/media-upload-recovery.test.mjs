import {test} from 'node:test'
import assert from 'node:assert/strict'
import {reconcileUpload} from '../src/lib/mediaUploadRecovery.ts'
test('recovery keeps journal when blob is absent',async()=>{
 const calls=[]
 assert.equal(await reconcileUpload('entry',{exists:async()=>false,commit:async()=>calls.push('commit'),clear:async()=>calls.push('clear')}),'pending')
 assert.deepEqual(calls,[])
})
test('recovery records the image before clearing its journal',async()=>{
 const calls=[]
 assert.equal(await reconcileUpload('entry',{exists:async()=>true,commit:async()=>calls.push('commit'),clear:async()=>calls.push('clear')}),'recovered')
 assert.deepEqual(calls,['commit','clear'])
})
test('database failure preserves journal for another attempt',async()=>{
 const calls=[]
 await assert.rejects(reconcileUpload('entry',{exists:async()=>true,commit:async()=>{throw Error('database unavailable')},clear:async()=>calls.push('clear')}))
 assert.deepEqual(calls,[])
})
