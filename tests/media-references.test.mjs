import { test } from 'node:test'
import assert from 'node:assert/strict'
import { containsMediaUrl } from '../src/lib/mediaReferences.ts'
const url='https://example.public.blob.vercel-storage.com/media/test.webp'
test('detects embedded references in nested saved content',()=>{
 assert.equal(containsMediaUrl({gallery:[{html:`<img src="${url}">`}]},url),true)
 assert.equal(containsMediaUrl({gallery:['another image'],empty:null},url),false)
})
