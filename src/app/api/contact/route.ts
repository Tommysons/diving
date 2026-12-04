import { NextResponse } from 'next/server'
import { Resend } from 'resend'
import { contactSchema } from '@/lib/validation/contactSchema'

const resend = new Resend(process.env.RESEND_API_KEY)

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!)
}

export async function POST(req: Request) {
  try {
    const body = await req.json()

    const validation = contactSchema.safeParse(body)
    if (!validation.success) {
      return NextResponse.json(
        {
          error: 'Invalid form data',
          details: validation.error.format(),
        },
        { status: 400 }
      )
    }

    const { name, email, subject, message } = validation.data
    const ru = body.language === 'ru'
    const isDiveEnquiry = body.kind === 'diving-enquiry'
    if (isDiveEnquiry && process.env.VERCEL_ENV === 'preview' && ['feature/diving-enquiry-upgrades', 'feature/diving-enquiry-release'].includes(process.env.VERCEL_GIT_COMMIT_REF || '') && process.env.MONGODB_DB !== 'lokawndr_enquiry_preview') {
      return NextResponse.json({ error: 'The isolated enquiry test database is not configured' }, { status: 503 })
    }
    if (isDiveEnquiry && (name.length > 200 || email.length > 254 || subject.length > 200 || message.length > 5000)) {
      return NextResponse.json({ error: 'Enquiry is too long' }, { status: 400 })
    }
    const timeSent = new Date().toISOString()
    if (!process.env.RESEND_API_KEY || !process.env.ADMIN_EMAIL) {
      return NextResponse.json({ error: 'Email service is not configured' }, { status: 503 })
    }
    const safeName = escapeHtml(name)
    const safeEmail = escapeHtml(email)
    const safeSubject = escapeHtml(subject || '(no subject)')
    const safeMessage = escapeHtml(message).replace(/\n/g, '<br>')

    if (!email) {
      return NextResponse.json({ error: 'No email provided' }, { status: 400 })
    }

    // 1️⃣ Send email to admin
    const adminResult = await resend.emails.send({
      from: 'Loka Wonder <contact@lokawndr.com>',
      to: process.env.ADMIN_EMAIL!, // Vercel variable
      subject: subject || 'New Contact Message from website',
      html: `
        <h3>New message from your website contact form</h3>
        <p><strong>Name:</strong> ${safeName}</p>
        <p><strong>Email:</strong> ${safeEmail}</p>
        <p><strong>Subject:</strong> ${
          safeSubject
        }</p>
        <p><strong>Customer language:</strong> ${ru?'Russian':'English'}</p><p><strong>Time Sent:</strong> ${timeSent}</p>
        <p><strong>Message:</strong></p>
        <p>${safeMessage}</p>
      `,
    })

    if (adminResult.error) {
      console.error('Admin email delivery failed:', adminResult.error)
      return NextResponse.json({ error: 'Unable to deliver enquiry' }, { status: 502 })
    }

    // Email remains the primary delivery channel. Never report a delivery failure
    // after it succeeds, since retrying would send the same enquiry twice.
    let enquirySaved = false
    if (isDiveEnquiry) {
      try {
        const { bookingDb } = await import('@/lib/adminBookings')
        await (await bookingDb()).collection('diving_enquiries').insertOne({
          name, email, subject, message, language: ru ? 'ru' : 'en', status: 'pending', createdAt: new Date(),
        })
        enquirySaved = true
      } catch (error) { console.error('Unable to save diving enquiry in dashboard', error) }
    }

    // 2️⃣ Send confirmation email to user (English + Russian)
    const confirmationResult = await resend.emails.send({
      from: 'Loka Wonder <contact@lokawndr.com>',
      to: email!,
      subject: isDiveEnquiry ? (ru ? 'Спасибо за интерес к дайвингу с LokaWndr' : 'Thanks for getting in touch about diving') : (ru ? 'Мы получили ваше сообщение' : 'We received your message'),
      html: isDiveEnquiry
        ? (ru ? `<p>Здравствуйте, ${safeName}!</p><p>Спасибо, что рассказали нам о своих планах на дайвинг. Очень приятно, что вы обратились в LokaWndr!</p><p>Мы изучим ваш запрос и свяжемся с вами, чтобы обсудить возможные варианты. Даты и наличие мест нужно будет подтвердить; этот запрос пока не является бронированием.</p><p>Если вы вспомните что-то ещё или захотите задать вопрос, просто напишите на contact@lokawndr.com.</p><p>До связи,<br>LokaWndr</p><p><small>Это автоматическое подтверждение получения вашего запроса.</small></p>` : `<p>Hi ${safeName},</p><p>Thanks for telling us about your diving plans. We’re glad you got in touch with LokaWndr!</p><p>We’ll take a look at your enquiry and get back to you to discuss the possible options. Dates and availability still need to be confirmed, so this enquiry isn’t a booking yet.</p><p>If you think of anything else or have a question in the meantime, just email us at contact@lokawndr.com.</p><p>Talk soon,<br>LokaWndr</p><p><small>This is an automatic confirmation that your enquiry was received.</small></p>`)
        : (ru ? `<p>Здравствуйте, ${safeName}!</p><p>Спасибо за ваше обращение! Мы получили ваше сообщение и свяжемся с вами в ближайшее время.</p><p><strong>Ваше сообщение:</strong></p><p>${safeMessage}</p><p>С уважением,<br>LokaWndr</p>` : `<p>Hello ${safeName},</p><p>Thank you for reaching out! We have received your message and will get back to you shortly.</p><p><strong>Your message:</strong></p><p>${safeMessage}</p><p>Best regards,<br>LokaWndr</p>`),
    }).catch(() => ({ error: { message: 'Confirmation delivery failed' } }))

    if (confirmationResult.error) {
      console.error('Customer acknowledgement failed:', confirmationResult.error)
    }
    return NextResponse.json({ success: true, confirmationSent: !confirmationResult.error, ...(isDiveEnquiry ? { enquirySaved } : {}) })
  } catch (error) {
    console.error('Error sending email:', error)
    return NextResponse.json({ error: 'Failed to send email' }, { status: 500 })
  }
}
