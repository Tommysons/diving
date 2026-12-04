import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { validDraftMapPosition, isSafeDiveSitePreview } from '../src/lib/diveSiteDraft.ts'
test('map coordinates are optional, paired, and valid percentages', () => {
 assert.equal(validDraftMapPosition('', ''), true)
 assert.equal(validDraftMapPosition('12.5', '100'), true)
 for (const [x,y] of [['1',''],['-1','2'],['101','5'],['1.234','5'],['NaN','5']]) assert.equal(validDraftMapPosition(x,y), false)
})
test('dive-site preview fails closed unless its isolated database and media mode are set', () => {
 const preview = { VERCEL_ENV:'preview', VERCEL_GIT_COMMIT_REF:'feature/dive-site-publishing' }
 assert.equal(isSafeDiveSitePreview(preview), false)
 assert.equal(isSafeDiveSitePreview({...preview,MONGODB_DB:'lokawndr_dive_sites_test'}), false)
 assert.equal(isSafeDiveSitePreview({...preview,MONGODB_DB:'lokawndr_dive_sites_test',MEDIA_LIBRARY_TEST_MODE:'true'}), true)
 assert.equal(isSafeDiveSitePreview({VERCEL_ENV:'production'}), true)
})
