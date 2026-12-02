import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mediaDeletionMode,isAllowedDeletionUrl} from '../src/lib/mediaDeletionPolicy.ts'
const testEnv={VERCEL_ENV:'preview',MEDIA_LIBRARY_TEST_MODE:'true',VERCEL_GIT_COMMIT_REF:'feature/media-library-management',MONGODB_DB:'lokawndr_media_test',MEDIA_TEST_STORE_ID:'store_iy0XV4SqO3vaQEju',MEDIA_TEST_READ_WRITE_TOKEN:'test-token',MEDIA_DELETION_ENABLED:'true'}
test('only explicitly enabled isolated preview may delete test blobs',()=>{
 assert.equal(mediaDeletionMode(testEnv),'test')
 for(const [key,value] of Object.entries({VERCEL_ENV:'development',MEDIA_LIBRARY_TEST_MODE:'false',VERCEL_GIT_COMMIT_REF:'main',MONGODB_DB:'scuba_booking',MEDIA_TEST_STORE_ID:'store_other',MEDIA_TEST_READ_WRITE_TOKEN:'',MEDIA_DELETION_ENABLED:'false'}))assert.equal(mediaDeletionMode({...testEnv,[key]:value}),null,key)
 assert.equal(isAllowedDeletionUrl(new URL('https://iy0xv4sqo3vaqeju.public.blob.vercel-storage.com/media/0123-abcd.webp'),'test',testEnv),true)
 for(const url of ['https://other.public.blob.vercel-storage.com/media/0123-abcd.webp','https://iy0xv4sqo3vaqeju.public.blob.vercel-storage.com/media/0123-abcd.webp?x=1','https://iy0xv4sqo3vaqeju.public.blob.vercel-storage.com/not-media/0123-abcd.webp'])assert.equal(isAllowedDeletionUrl(new URL(url),'test',testEnv),false,url)
})
test('production deletion remains opt-in',()=>{
 assert.equal(mediaDeletionMode({VERCEL_ENV:'production'}),null)
 assert.equal(mediaDeletionMode({VERCEL_ENV:'production',MEDIA_DELETION_ENABLED:'true'}),'production')
 assert.equal(mediaDeletionMode({VERCEL_ENV:'production',MEDIA_DELETION_ENABLED:'true',MEDIA_LIBRARY_TEST_MODE:'true'}),null)
})
