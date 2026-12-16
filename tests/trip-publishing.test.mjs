import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { tripSnapshot } from '../src/lib/tripPublishing.ts'
const trip = { slug:'sample-trip', titleEn:'Trip',titleRu:'Поездка',bodyEn:'English',bodyRu:'Русский',seoEn:'English SEO',seoRu:'Русское SEO',country:'Maldives',destination:'South Ari',mediaUrl:'/images/test.webp',gallery:'/images/test.webp',stayGallery:'/images/room.webp',nights:'7',dives:'14',capacity:'22',currency:'USD',doublePrice:'1725',singlePrice:'2275',inclusionsEn:'Dives',inclusionsRu:'Погружения' }
test('trip snapshots preserve bilingual details and detached galleries', () => {
 const result = tripSnapshot(trip)
 assert.deepEqual(result.errors,[])
 assert.equal(result.snapshot.path,'/dive-trips/sample-trip')
 assert.equal(result.snapshot.en.inclusions,'Dives')
 assert.equal(result.snapshot.ru.inclusions,'Погружения')
 assert.deepEqual(result.snapshot.stayGallery,['/images/room.webp'])
})
test('trip snapshots reject incomplete translations, unsafe images and invalid prices', () => {
 const result = tripSnapshot({...trip,titleRu:'',stayGallery:'javascript:alert(1)',doublePrice:'-1',currency:'dollars'})
 assert.equal(result.snapshot,null)
 assert.ok(result.errors.length >= 4)
})
test('direct videos are retained and unsafe video URLs are rejected', () => {
 const result = tripSnapshot({...trip,videoGallery:'https://example.com/dive.mp4\n/videos/reef.webm'})
 assert.deepEqual(result.snapshot.videoGallery,['https://example.com/dive.mp4','/videos/reef.webm'])
 for (const url of ['javascript:alert(1)', '//evil.example/test.mp4', 'http://example.com/test.mp4', 'https://example.com/watch?v=1', 'https://user:pass@example.com/video.mp4']) {
  assert.equal(tripSnapshot({...trip,videoGallery:url}).snapshot,null, url)
 }
})
