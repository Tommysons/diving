import { build } from 'esbuild'
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
await build({entryPoints:['tests/blog-upload-harness.tsx'],bundle:true,outfile:'/tmp/blog-upload-test-bundle.js',alias:{'@/lib/optimizeImage':'./src/lib/optimizeImage.ts'},jsx:'automatic'})
const js = await readFile('/tmp/blog-upload-test-bundle.js')
const server=createServer((req,res)=>{res.setHeader('Content-Type',req.url==='/bundle.js'?'text/javascript':'text/html');res.end(req.url==='/bundle.js'?js:'<div id="root"></div><script src="/bundle.js"></script>')}).listen(0,'127.0.0.1')
await new Promise(r=>server.once('listening',r))
const browser=await chromium.launch({headless:true,args:['--no-sandbox']})
try {
 const page=await browser.newPage()
 let hits=0, payload=''
 await page.route('**/api/dashboard/media',async route=>{hits++;payload=route.request().postData()||'';await route.fulfill({status:201,json:{url:'https://example.com/image.webp'}})})
 await page.goto('http://127.0.0.1:'+server.address().port)
 const image=Buffer.from((await page.evaluate(() => { const canvas=document.createElement('canvas'); canvas.width=8;canvas.height=8;return canvas.toDataURL('image/png').split(',')[1] })), 'base64')
 await page.getByLabel('Choose image').setInputFiles({name:'reef.png',mimeType:'image/png',buffer:image})
 await page.getByRole('button',{name:'Upload and use as cover'}).click()
 await page.getByText('Add a short description of the image in English and Russian.').waitFor()
 assert.equal(hits,0)
 await page.getByLabel('Image description in English').fill('A reef')
 await page.getByLabel('Image description in Russian').fill('Риф')
 await page.getByRole('button',{name:'Upload and use as cover'}).click()
 await page.getByText('Image uploaded and selected as the cover. Save the draft to keep it.').waitFor({timeout:10000})
 assert.equal(await page.locator('output').textContent(),'https://example.com/image.webp')
 assert.equal(hits,1);assert.ok(payload.includes('image/webp'));assert.ok(payload.includes('A reef'));assert.ok(payload.includes('Maldives'))
 await page.getByLabel('Choose image').setInputFiles({name:'bad.txt',mimeType:'text/plain',buffer:Buffer.from('bad')})
 await page.getByRole('button',{name:'Upload and use as cover'}).click()
 await page.getByText('Choose a JPEG, PNG or WebP image under 25 MB.').waitFor()
 assert.equal(hits,1,'invalid files are not uploaded')
 await page.unroute('**/api/dashboard/media')
 await page.route('**/api/dashboard/media',route=>route.fulfill({status:503,json:{error:'Storage unavailable'}}))
 await page.getByLabel('Choose image').setInputFiles({name:'reef.png',mimeType:'image/png',buffer:image})
 await page.getByRole('button',{name:'Upload and use as cover'}).click()
 await page.getByText('Storage unavailable').waitFor()
 assert.equal(await page.locator('output').textContent(),'https://example.com/image.webp','failed upload leaves previous cover selected')
 console.log('PASS: validation, optimization, upload, cover selection and failure handling')
} finally {await browser.close();server.close()}
