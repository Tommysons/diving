import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { MongoClient, ObjectId } from 'mongodb'
import { savePublication, unpublishPublication } from '../src/lib/publicationOperations.ts'
import { deleteContentDraft } from '../src/lib/deleteContentDraft.ts'

test('publication storage protects map entries, images and published versions', async () => {
 assert.equal(process.env.MONGODB_URI, 'mongodb://127.0.0.1:27017', 'Only local CI MongoDB may be used')
 assert.equal(process.env.MONGODB_DB, 'lokawndr_ci_test', 'Only the isolated CI database may be used')
 const client = new MongoClient(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 })
 await client.connect()
 const db = client.db('lokawndr_ci_test'), drafts = db.collection('cms_drafts'), published = db.collection('cms_publications'), media = db.collection('media_library')
 const ids = Array.from({length:5},()=>new ObjectId()), mediaId = new ObjectId()
 const site = {kind:'dive-site',titleEn:'Vilu House Reef',titleRu:'Риф Vilu House',bodyEn:'Original English',bodyRu:'Русский текст',seoEn:'English SEO',seoRu:'Русское SEO',slug:'vilu-house-reef',country:'Maldives',destination:'Dhaalu Atoll',viluMapNumber:'1',reefDepthMin:'5',reefDepthMax:'25',current:'Slow',currentRu:'Слабое',visibility:'10 m',visibilityRu:'10 м',mediaUrl:'/images/test.webp'}
 try {
  await drafts.insertMany([{_id:ids[0],...site},{_id:ids[1],...site},{_id:ids[2],...site,slug:'udhdhoo-reef',viluMapNumber:'4'},{_id:ids[3],...site,slug:'velavaru-thila',viluMapNumber:'5'},{_id:ids[4],...site,slug:'alika-reef',viluMapNumber:'2',mediaUrl:'https://example.com/deleted.webp'}])
  let result = await savePublication(db, undefined, ids[0].toHexString(), 'dive-site')
  assert.equal(result.ok,true)
  let publicRow = await published.findOne({sourceId:ids[0].toHexString()})
  assert.equal(publicRow.viluMapNumber,1)
  assert.equal(publicRow.en.body,'Original English')
  await drafts.updateOne({_id:ids[0]},{$set:{bodyEn:'Edited English draft',bodyRu:'Изменённый русский текст',reefDepthMin:'7',reefDepthMax:'28'}})
  publicRow = await published.findOne({sourceId:ids[0].toHexString()})
  assert.equal(publicRow.en.body,'Original English','English draft edits stay private')
  assert.equal(publicRow.ru.body,'Русский текст','Russian draft edits stay private')
  assert.equal((await savePublication(db,undefined,ids[1].toHexString(),'dive-site')).ok,false,'duplicate address is rejected')
  assert.equal((await savePublication(db,undefined,ids[2].toHexString(),'dive-site')).ok,false,'existing published site is protected')
  assert.equal((await savePublication(db,undefined,ids[3].toHexString(),'dive-site')).ok,true,'unpublished numbered placeholder can be published')
  await media.insertOne({_id:mediaId,url:'https://example.com/deleted.webp',deletedAt:new Date()})
  assert.equal((await savePublication(db,undefined,ids[4].toHexString(),'dive-site')).ok,false,'deleted image is rejected')
  assert.equal((await savePublication(db,undefined,ids[0].toHexString(),'dive-site')).ok,true)
  publicRow = await published.findOne({sourceId:ids[0].toHexString()})
  assert.equal(publicRow.en.body,'Edited English draft')
  assert.equal(publicRow.ru.body,'Изменённый русский текст')
  assert.deepEqual(publicRow.reefDepth,{min:7,max:28})
  assert.equal(await deleteContentDraft(db,undefined,ids[0].toHexString()),'published','published content cannot be deleted')
  assert.ok(await drafts.findOne({_id:ids[0]}))
  assert.equal((await unpublishPublication(db,undefined,ids[0].toHexString(),'dive-site')).ok,true)
  assert.equal((await published.findOne({sourceId:ids[0].toHexString()})).status,'unpublished')
  assert.equal(await deleteContentDraft(db,undefined,ids[0].toHexString()),'deleted')
  assert.equal(await drafts.findOne({_id:ids[0]}),null)
  assert.equal(await published.findOne({sourceId:ids[0].toHexString()}),null)
 } finally {
  await published.deleteMany({sourceId:{$in:ids.map(id=>id.toHexString())}})
  await drafts.deleteMany({_id:{$in:ids}})
  await media.deleteOne({_id:mediaId})
  await client.close()
 }
})
