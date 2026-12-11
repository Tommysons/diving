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
test('unsupported video cannot silently disappear from a published trip', () => {
 assert.equal(tripSnapshot({...trip,videoGallery:'https://example.com/test.mp4'}).snapshot,null)
})
