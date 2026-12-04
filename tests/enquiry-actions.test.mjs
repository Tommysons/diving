import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { parseEnquiryIds, isEnquiryStatus, enquiryPreviewIsSafe } from '../src/lib/enquiryActions.ts'

test('only bounded valid enquiry IDs are accepted and duplicates are removed', () => {
  const id = '0123456789abcdef01234567'
  assert.deepEqual(parseEnquiryIds([id, id.toUpperCase()]), [id])
  assert.equal(parseEnquiryIds([]), null)
  assert.equal(parseEnquiryIds([id, 'bad']), null)
  assert.equal(parseEnquiryIds(Array(201).fill(id)), null)
  assert.equal(parseEnquiryIds({}), null)
})
test('only pending and answered statuses are accepted', () => {
  assert.equal(isEnquiryStatus('pending'), true)
  assert.equal(isEnquiryStatus('answered'), true)
  assert.equal(isEnquiryStatus('approved'), false)
})
test('feature preview refuses the wrong database', () => {
  const preview = { VERCEL_ENV: 'preview', VERCEL_GIT_COMMIT_REF: 'feature/diving-enquiry-upgrades' }
  assert.equal(enquiryPreviewIsSafe(preview), false)
  assert.equal(enquiryPreviewIsSafe({ ...preview, MONGODB_DB: 'scuba_booking' }), false)
  assert.equal(enquiryPreviewIsSafe({ ...preview, MONGODB_DB: 'lokawndr_enquiry_preview' }), true)
  assert.equal(enquiryPreviewIsSafe({ VERCEL_ENV: 'preview', VERCEL_GIT_COMMIT_REF: 'feature/diving-enquiry-release' }), false)
  assert.equal(enquiryPreviewIsSafe({ VERCEL_ENV: 'preview', VERCEL_GIT_COMMIT_REF: 'feature/diving-enquiry-release', MONGODB_DB: 'lokawndr_enquiry_preview' }), true)
  assert.equal(enquiryPreviewIsSafe({ VERCEL_ENV: 'production' }), true)
})
