import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import PublicationButton from '../src/components/PublicationButton.ts'

test('publish and unpublish controls show an accessible spinner while working', () => {
 for (const [action, label] of [['publish', 'Publishing…'], ['unpublish', 'Unpublishing…']]) {
  const html = renderToStaticMarkup(createElement(PublicationButton, { action, pending:true, disabled:true, onClick:()=>{} }))
  assert.match(html, /aria-busy="true"/)
  assert.match(html, /disabled=""/)
  assert.match(html, /aria-hidden="true"/)
  assert.match(html, /animate-spin/)
  assert.match(html, /motion-reduce:animate-none/)
  assert.ok(html.includes(label))
 }
})
test('idle controls show the action without a spinner', () => {
 const html = renderToStaticMarkup(createElement(PublicationButton, { action:'unpublish', pending:false, disabled:false, onClick:()=>{} }))
 assert.match(html, />Unpublish<\/button>/)
 assert.doesNotMatch(html, /animate-spin|disabled=""/)
})
