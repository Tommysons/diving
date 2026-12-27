import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { blogInlineLinks, blogLinkUrl } from '../src/lib/blogInlineLinks.ts'

test('preserves plain text and renders multiple labelled links including Russian and timestamps', () => {
 assert.deepEqual(blogInlineLinks('Plain text.'), [{ text: 'Plain text.' }])
 assert.deepEqual(blogInlineLinks('Watch [my dive](https://youtu.be/dclxFrsdWVY?t=30), then [ещё видео](https://www.youtube.com/watch?v=dclxFrsdWVY).'), [
  { text: 'Watch ' }, { text: 'my dive', href: 'https://youtu.be/dclxFrsdWVY?t=30' },
  { text: ', then ' }, { text: 'ещё видео', href: 'https://www.youtube.com/watch?v=dclxFrsdWVY' }, { text: '.' }
 ])
})

test('rejects executable URLs, credentials, control characters and protocol-relative URLs', () => {
 for (const value of ['javascript:alert(1)', 'data:text/html,test', '//evil.test', 'https://user:password@evil.test', 'https://example.test/\npath', 'https://example.test/\\path']) {
  assert.equal(blogLinkUrl(value), null, value)
 }
 const invalid = '[click](javascript:alert(1))'
 assert.deepEqual(blogInlineLinks(invalid), [{ text: invalid }])
 assert.deepEqual(blogInlineLinks('An unfinished [link](https://example.test'), [{ text: 'An unfinished [link](https://example.test' }])
})
