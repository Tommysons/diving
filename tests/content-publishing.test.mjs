import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { contentPath, isContentImageUrl, validateForPublication } from '../src/lib/contentPublishing.ts'

const common = { titleEn:'Reef',titleRu:'Риф',bodyEn:'English',bodyRu:'Русский',seoEn:'English summary',seoRu:'Описание',slug:'test-reef',mediaUrl:'/images/reef.webp' }
const site = { ...common, country:'Maldives',destination:'Dhaalu Atoll',reefDepthMin:'5',reefDepthMax:'25',current:'Slow',currentRu:'Слабое',visibility:'10 m',visibilityRu:'10 м' }
const blog = { ...common,excerptEn:'Summary',excerptRu:'Описание',articleDate:'2026-12-05' }
test('maps published content to existing bilingual route patterns', () => {
 assert.equal(contentPath('blog','','test-reef'),'/blog/test-reef')
 assert.equal(contentPath('dive-site','Maldives','test-reef'),'/destinations/maldives/test-reef')
 assert.equal(contentPath('dive-site','Thailand','test-reef'),'/divesites/test-reef')
 assert.equal(contentPath('dive-site','Other','test-reef'),null)
 assert.equal(contentPath('blog','','../other'),null)
})
test('requires both languages and rejects invalid depth, media and dates', () => {
 assert.deepEqual(validateForPublication('dive-site',site),[])
 assert.deepEqual(validateForPublication('blog',blog),[])
 assert.ok(validateForPublication('dive-site',{...site,reefDepthMin:'25',reefDepthMax:'5'}).length)
 assert.ok(validateForPublication('dive-site',{...site,reefDepthMin:'-1'}).length)
 assert.ok(validateForPublication('blog',{...blog,titleRu:'',articleDate:'2026-02-30'}).length >= 2)
 assert.equal(isContentImageUrl('//evil.example/image'),false)
 assert.equal(isContentImageUrl('javascript:alert(1)'),false)
 assert.equal(isContentImageUrl('https://example.com/image.webp'),true)
})

test('publication snapshots retain separate language content and stable reef depths', async () => {
 const { publicationSnapshot } = await import('../src/lib/contentPublishing.ts')
 const draft = { ...site, gallery: '/images/one.webp\n/images/two.webp', tagsEn: 'reef, sharks', tagsRu: 'риф, акулы' }
 const result = publicationSnapshot('dive-site', draft)
 assert.deepEqual(result.errors, [])
 assert.equal(result.snapshot.path, '/destinations/maldives/test-reef')
 assert.deepEqual(result.snapshot.reefDepth, { min: 5, max: 25 })
 assert.equal(result.snapshot.ru.title, 'Риф')
 assert.deepEqual(result.snapshot.en.tags, ['reef', 'sharks'])
 draft.titleEn = 'Changed draft'
 draft.gallery = '/images/different.webp'
 assert.equal(result.snapshot.en.title, 'Reef')
 assert.deepEqual(result.snapshot.gallery, ['/images/one.webp', '/images/two.webp'])
 assert.equal(publicationSnapshot('dive-site', { ...site, reefDepthMin: '30' }).snapshot, null)
})

test('dive-site templates reject locations they would mislabel', () => {
 assert.ok(validateForPublication('dive-site', { ...site, destination:'South Ari Atoll' }).some(error => error.includes('templates')))
 assert.deepEqual(validateForPublication('dive-site', { ...site, country:'Thailand', destination:'Koh Tao' }), [])
 assert.ok(validateForPublication('dive-site', { ...site, reefDepthMax:'-1' }).length)
})
