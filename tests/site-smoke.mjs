import assert from 'node:assert/strict'
import { chromium, request } from 'playwright'
import { MongoClient } from 'mongodb'
const base = 'http://127.0.0.1:3131'
async function main() {
  const api = await request.newContext({ baseURL: base })
  const invalid = await api.post('/api/book', { data: {} })
  assert.equal(invalid.status(), 400, 'invalid booking rejected')
  const booking = { name: 'Test Visitor', email: 'visitor@example.invalid', type: 'scuba_course', activity: 'CI test course', date: '2035-05-15', time: '10:00' }
  const created = await api.post('/api/book', { data: booking })
  assert.equal(created.status(), 200, `booking status: ${await created.text()}`)
  assert.equal((await created.json()).status, 'pending')
  const mongo = new MongoClient('mongodb://127.0.0.1:27017')
  await mongo.connect()
  const collection = mongo.db('lokawndr_ci_test').collection('scuba_bookings')
  const saved = await collection.findOne({ email: booking.email, activity: { $exists: false }, course: booking.activity })
  assert.ok(saved, 'pending booking stored in isolated database')
  await collection.updateOne({ _id: saved._id }, { $set: { status: 'approved' } })
  const availability = await api.get(`/api/availability?date=${booking.date}&type=${booking.type}&activity=${encodeURIComponent(booking.activity)}`)
  assert.deepEqual((await availability.json()).bookedTimes, ['10:00'])
  const conflict = await api.post('/api/book', { data: { ...booking, time: '11:00' } })
  assert.equal(conflict.status(), 400, 'overlapping booking rejected')
  const sitemapResponse = await api.get('/sitemap.xml')
  assert.equal(sitemapResponse.status(), 200)
  const sitemap = await sitemapResponse.text()
  for (const prefix of ['', '/ru']) {
    const guidesPath = `${prefix}/destinations/maldives`
    assert.ok(sitemap.includes(`<loc>https://lokawndr.com${guidesPath}/wella-giri</loc>`), `${prefix} published guide appears in sitemap`)
    const azmeePath = `${guidesPath}/azmee-corner`
    assert.equal((await api.get(azmeePath)).status(), 200, `${azmeePath} is published`)
    assert.ok(sitemap.includes(`<loc>https://lokawndr.com${azmeePath}</loc>`), `${azmeePath} appears in sitemap`)
    for (const slug of ['velavaru-thila', 'bodu-thila']) {
      const path = `${guidesPath}/${slug}`
      const response = await api.get(path)
      assert.equal(response.status(), 404, `${path} draft returns 404`)
      assert.ok(!sitemap.includes(`<loc>https://lokawndr.com${path}</loc>`), `${path} absent from sitemap`)
    }
  }
  const invalidContact = await api.post('/api/contact', { data: {} })
  assert.equal(invalidContact.status(), 400)
  const contact = await api.post('/api/contact', { data: { name: 'Test Visitor', email: 'visitor@example.invalid', subject: 'CI test', message: 'This is an isolated test message.' } })
  assert.equal(contact.status(), 200, `contact status: ${await contact.text()}`)
  assert.equal((await contact.json()).confirmationSent, true)
  const diveEnquiry = await api.post('/api/contact', { data: { kind: 'diving-enquiry', name: 'Enquiry Test', email: 'enquiry@example.invalid', subject: 'Diving enquiry: Maldives', message: 'Destination: Maldives\nDivers: 1', language: 'ru' } })
  assert.equal(diveEnquiry.status(), 200, 'diving enquiry delivered')
  assert.equal((await diveEnquiry.json()).enquirySaved, true, 'diving enquiry saved to isolated database')
  const enquiry = await mongo.db('lokawndr_ci_test').collection('diving_enquiries').findOne({ email: 'enquiry@example.invalid' })
  assert.equal(enquiry?.language, 'ru')
  const failedContact = await api.post('/api/contact', { data: { name: 'Test Visitor', email: 'visitor@example.invalid', subject: 'CI simulated mail failure', message: 'This is an isolated test message.' } })
  assert.equal(failedContact.status(), 502, 'contact reports simulated mail failure')
  await mongo.close()
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] })

  // Before React hydrates, the enquiry form must not submit personal details by GET.
  const noJsContext = await browser.newContext({ javaScriptEnabled: false })
  const noJsPage = await noJsContext.newPage()
  for (const prefix of ['', '/ru']) {
    await noJsPage.goto(base + prefix + '/plan-diving?destination=maldives')
    const form = noJsPage.locator('form').filter({ has: noJsPage.locator('[name=experience]') })
    assert.equal(await form.getAttribute('method'), 'post', 'unhydrated enquiry does not use GET')
    assert.equal(await form.locator('button[type=submit]').isDisabled(), true, 'enquiry submit waits for hydration')
  }
  await noJsContext.close()

  // Test the numbered map using only the CI-only local database, never a preview or production DB.
  assert.equal(process.env.MONGODB_URI, 'mongodb://127.0.0.1:27017', 'map tests require local MongoDB')
  assert.equal(process.env.MONGODB_DB, 'lokawndr_ci_test', 'map tests require the isolated CI database')
  const mapMongo = new MongoClient('mongodb://127.0.0.1:27017')
  await mapMongo.connect()
  const publications = mapMongo.db('lokawndr_ci_test').collection('cms_publications')
  const mapTestId = 'ci-map-site-1'
  const mapText = { title:'Vilu House Reef CI Test',body:'Temporary map test',seo:'Test',excerpt:'Test',tags:[],current:'Slow',visibility:'10 m',boat:'5 min' }
  await publications.insertOne({ sourceId:mapTestId, kind:'dive-site', schemaVersion:1, status:'published', slug:'vilu-house-reef',path:'/destinations/maldives/vilu-house-reef',country:'Maldives',destination:'Dhaalu Atoll',viluMapNumber:1,cover:'/images/generated/maldives-diving.webp',gallery:[],articleDate:'',reefDepth:{min:5,max:25},en:mapText,ru:{...mapText,title:'Тест Vilu House Reef'},updatedAt:new Date() })
  const mapPage = await browser.newPage({ viewport:{width:1440,height:900} })
  for (const [prefix,title] of [['','Vilu House Reef CI Test'],['/ru','Тест Vilu House Reef']]) {
    assert.equal((await mapPage.goto(base+prefix+'/destinations/maldives', {waitUntil:'domcontentloaded'})).status(),200)
    const marker = mapPage.getByRole('button',{name:'1. Vilu House Reef',exact:true}).first()
    assert.equal(await marker.isEnabled(),true,`${prefix} published map marker is enabled`)
    await marker.click()
    const details = mapPage.locator('aside[aria-live=polite]').getByRole('heading',{name:title,exact:true})
    await details.waitFor()
    assert.equal(await details.count(),1,`${prefix} marker shows published details`)
    assert.equal((await mapPage.goto(base+prefix+'/destinations/maldives/vilu-house-reef', {waitUntil:'domcontentloaded'})).status(),200,`${prefix} guide is published`)
  }
  await publications.updateOne({sourceId:mapTestId},{$set:{status:'unpublished'}})
  for (const prefix of ['', '/ru']) {
    assert.equal((await mapPage.goto(base+prefix+'/destinations/maldives/vilu-house-reef', {waitUntil:'domcontentloaded'})).status(),404,`${prefix} unpublished guide returns 404`)
    await mapPage.goto(base+prefix+'/destinations/maldives', {waitUntil:'domcontentloaded'})
    const marker = mapPage.getByRole('button',{name:'1. Vilu House Reef — coming soon',exact:true}).first()
    assert.equal(await marker.isDisabled(),true,`${prefix} unpublished marker is disabled`)
  }
  const afterUnpublish=await api.get('/sitemap.xml')
  assert.ok(!(await afterUnpublish.text()).includes('/destinations/maldives/vilu-house-reef'), 'unpublished guide is absent from sitemap')
  // Test trip discovery and unpublishing using only synthetic CI data.
  const tripId='ci-trip-site-1', tripPath='/dive-trips/ci-test-trip'
  const tripText={title:'Temporary trip',body:'Temporary trip description',seo:'Test trip',stay:'',meals:'',inclusions:'',extras:'',itinerary:'',faq:''}
  await publications.insertOne({sourceId:tripId,kind:'dive-trip',schemaVersion:1,status:'published',slug:'ci-test-trip',path:tripPath,country:'Maldives',destination:'South Ari',cover:'/images/generated/maldives-diving.webp',gallery:[],stayGallery:[],stayCover:'',nights:'7',dives:'14',capacity:'22',dates:'',currency:'USD',price:'',singlePrice:'',doublePrice:'100',en:tripText,ru:{...tripText,title:'Тестовая поездка'},updatedAt:new Date()})
  for (const [prefix,title] of [['','Temporary trip'],['/ru','Тестовая поездка']]) {
    assert.equal((await mapPage.goto(base+prefix+tripPath,{waitUntil:'domcontentloaded'})).status(),200,`${prefix} trip page`)
    assert.equal(await mapPage.getByRole('heading',{name:title,exact:true}).count(),1)
    await mapPage.goto(base+prefix+'/dive-trips',{waitUntil:'domcontentloaded'})
    assert.equal(await mapPage.getByRole('heading',{name:title,exact:true}).count(),1,`${prefix} trip listing`)
  }
  const tripSitemap=await (await api.get('/sitemap.xml')).text()
  assert.ok(tripSitemap.includes('<loc>https://lokawndr.com'+tripPath+'</loc>'))
  assert.ok(tripSitemap.includes('<loc>https://lokawndr.com/ru'+tripPath+'</loc>'))
  await publications.updateOne({sourceId:tripId},{$set:{status:'unpublished'}})
  for (const prefix of ['', '/ru']) {
    assert.equal((await mapPage.goto(base+prefix+tripPath,{waitUntil:'domcontentloaded'})).status(),404,`${prefix} unpublished trip`)
    await mapPage.goto(base+prefix+'/dive-trips',{waitUntil:'domcontentloaded'})
    assert.equal(await mapPage.getByRole('heading',{name:prefix?'Тестовая поездка':'Temporary trip',exact:true}).count(),0)
  }
  assert.ok(!(await (await api.get('/sitemap.xml')).text()).includes(tripPath))
  await publications.deleteOne({sourceId:tripId})
  await publications.deleteOne({sourceId:mapTestId})
  await mapMongo.close()
  await mapPage.close()
  for (const size of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
    const page = await browser.newPage({ viewport: size })
    for (const [prefix, language] of [['', 'en'], ['/ru', 'ru']]) {
      let enquiryPayload
      await page.route('**/api/contact', async route => {
        enquiryPayload = route.request().postDataJSON()
        await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true, confirmationSent: true }) })
      })
      const enquiryPage = await page.goto(base + prefix + '/plan-diving?destination=maldives', { waitUntil: 'domcontentloaded' })
      assert.equal(enquiryPage.status(), 200, `${size.width} ${prefix} enquiry page`)
      assert.equal(await page.locator('[name=destination]').inputValue(), 'Maldives')
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 2, 'enquiry page fits viewport')
      await page.locator('[name=name]').fill('Test Visitor')
      await page.locator('[name=email]').fill('visitor@example.invalid')
      await page.locator('[name=experience]').selectOption('Certified diver')
      await page.locator('[name=interest]').selectOption('Fun dives')
      await page.locator('[name=message]').fill('Testing a diving enquiry')
      await page.locator('button[type=submit]').click()
      try {
        await page.locator('[role=status]').waitFor()
      } catch (error) {
        const diagnostic = { viewport: size, language, url: page.url(), requestSent: !!enquiryPayload, alerts: await page.locator('[role=alert]').allTextContents(), invalidFields: await page.locator(':invalid').evaluateAll(fields => fields.map(field => field.getAttribute('name'))) }
        throw new Error('Enquiry confirmation did not appear: ' + JSON.stringify(diagnostic), { cause: error })
      }
      assert.equal(enquiryPayload.language, language)
      assert.match(enquiryPayload.message, /Destination: Maldives/)
      await page.unroute('**/api/contact')
    }
    const paths = ['/', '/ru', '/activities', '/ru/activities', '/destinations', '/ru/destinations', '/destinations/thailand', '/ru/destinations/thailand', '/destinations/maldives', '/ru/destinations/maldives', '/destinations/maldives/wella-giri', '/ru/destinations/maldives/wella-giri', '/scubadivingcourses', '/ru/scubadivingcourses', '/snorkeling', '/ru/snorkeling', '/blog', '/ru/blog', '/contact', '/ru/contact']
    for (const path of paths) {
      const response = await page.goto(base + path, { waitUntil: 'domcontentloaded' })
      assert.equal(response.status(), 200, `${size.width} ${path} response`)
      assert.ok(await page.locator('h1').count(), `${size.width} ${path} has heading`)
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
      assert.ok(overflow <= 2, `${size.width} ${path} horizontal overflow: ${overflow}`)
    }
    const divePaths = [
      ...['chumphon-pinnacle', 'southwest-pinnacle', 'white-rock', 'twins', 'sattakut-shipwreck', '313-shipwreck'].map(slug => '/divesites/' + slug),
      ...['udhdhoo-reef', 'wella-giri', 'lhohi-caves', 'yuki-reef', 'azmee-corner'].map(slug => '/destinations/maldives/' + slug),
    ]
    for (const prefix of ['', '/ru']) for (const path of divePaths) {
      const response = await page.goto(base + prefix + path, { waitUntil: 'domcontentloaded' })
      assert.equal(response.status(), 200, `${size.width} ${prefix}${path} response`)
      const story = page.locator('#dive-story-title')
      await story.scrollIntoViewIfNeeded()
      assert.ok(await story.isVisible(), `${size.width} ${prefix}${path} visual story`)
      if (path.endsWith('/wella-giri')) {
        assert.equal(await page.locator('section[aria-labelledby="dive-story-title"] img').count(), 2, `${size.width} ${prefix}${path} story photographs`)
      }
      assert.equal(await page.locator('a[href=\"#dive-conditions\"]').count(), 1, `${size.width} ${prefix}${path} conditions link`)
      assert.equal(await page.locator('#dive-conditions').count(), 1, `${size.width} ${prefix}${path} conditions target`)
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
      assert.ok(overflow <= 2, `${size.width} ${prefix}${path} horizontal overflow: ${overflow}`)
      for (const draft of ['velavaru-thila', 'bodu-thila']) assert.equal(await page.locator(`a[href$=\"/${draft}\"]`).count(), 0, `${prefix}${path} must not link to ${draft}`)
    }
    await page.goto(base + '/ru/scubadivingcourses')
    const open = page.getByRole('button', { name: /записаться|забронировать/i }).first()
    await open.click()
    assert.ok(await page.getByPlaceholder('Эл. почта').isVisible(), 'Russian booking form translated')
    const form = page.locator('form').filter({ has: page.getByPlaceholder('Эл. почта') })
    await form.getByPlaceholder('Имя').fill('Тест')
    await form.getByPlaceholder('Эл. почта').fill('browser@example.invalid')
    await form.locator('input[type=date]').fill('2035-05-16')
    await form.locator('select').selectOption('14:00')
    await form.getByRole('button', { name: 'Отправить заявку' }).click()
    await page.getByRole('status').filter({ hasText: 'Заявка получена.' }).waitFor()
    await page.goto(base + '/')
    const carousel = page.getByRole('region', { name: 'Dive and snorkel videos' })
    await carousel.scrollIntoViewIfNeeded()
    const first = async () => carousel.locator('a').first().getAttribute('href')
    let before = await first()
    await carousel.getByRole('button', { name: 'Next', exact: true }).click()
    await page.waitForTimeout(800)
    assert.notEqual(await first(), before, 'carousel next advances')
    await page.evaluate(() => document.activeElement instanceof HTMLElement && document.activeElement.blur())
    await page.mouse.move(1, 1)
    before = await first()
    await page.waitForTimeout(5000)
    assert.notEqual(await first(), before, 'carousel advances automatically')
    await carousel.hover()
    await page.waitForTimeout(500)
    before = await first()
    await page.waitForTimeout(4500)
    assert.equal(await first(), before, 'hover pauses carousel')
    await carousel.getByRole('button', { name: 'Pause automatic slides' }).click()
    await page.evaluate(() => document.activeElement instanceof HTMLElement && document.activeElement.blur())
    await page.mouse.move(1, 1)
    before = await first()
    await page.waitForTimeout(4500)
    assert.equal(await first(), before, 'carousel pause stops autoplay')
    if (size.width === 390) {
      before = await first()
      await carousel.locator('.overflow-hidden').first().evaluate(el => {
        const start = new Touch({ identifier: 1, target: el, clientX: 300, clientY: 100 })
        const end = new Touch({ identifier: 1, target: el, clientX: 100, clientY: 100 })
        el.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, touches: [start], changedTouches: [start] }))
        el.dispatchEvent(new TouchEvent('touchend', { bubbles: true, touches: [], changedTouches: [end] }))
      })
      await page.waitForTimeout(800)
      assert.notEqual(await first(), before, 'emulated touch swipe advances carousel')
    }
    await page.close()
  }
  const reduced = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
  await reduced.goto(base + '/')
  const reducedCarousel = reduced.getByRole('region', { name: 'Dive and snorkel videos' })
  await reducedCarousel.scrollIntoViewIfNeeded()
  const firstReduced = await reducedCarousel.locator('a').first().getAttribute('href')
  await reduced.waitForTimeout(4500)
  assert.equal(await reducedCarousel.locator('a').first().getAttribute('href'), firstReduced, 'reduced motion disables autoplay')
  await reducedCarousel.getByRole('button', { name: 'Next', exact: true }).click()
  assert.notEqual(await reducedCarousel.locator('a').first().getAttribute('href'), firstReduced, 'manual navigation works with reduced motion')
  await browser.close()
  await api.dispose()
  console.log('PASS: isolated booking, contact, responsive route and carousel smoke checks')
}
main().catch(error => { console.error(error); process.exit(1) })
