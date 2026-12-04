import { NextRequest, NextResponse } from 'next/server'
import { bookingDb, requireAdmin } from '@/lib/adminBookings'
import { enquiryPreviewIsSafe, isEnquiryStatus, parseEnquiryIds } from '@/lib/enquiryActions'
import { deleteEnquiries, setEnquiryStatus } from '@/lib/enquiryOperations'

export const dynamic = 'force-dynamic'
const reply = (value: unknown, status = 200) => NextResponse.json(value, { status, headers: { 'Cache-Control': 'no-store' } })
async function authorized(request?: NextRequest) {
  if (request && request.headers.get('origin') !== request.nextUrl.origin) return false
  return await requireAdmin()
}
export async function GET() {
  if (!await authorized()) return reply({ error: 'Forbidden' }, 403)
  if (!enquiryPreviewIsSafe(process.env)) return reply({ error: 'Isolated preview database is not configured' }, 503)
  try {
    const rows = await (await bookingDb()).collection('diving_enquiries').find({}).sort({ createdAt: -1 }).limit(200).toArray()
    return reply(rows)
  } catch { return reply({ error: 'Unable to load diving enquiries' }, 503) }
}
export async function PATCH(req: NextRequest) {
  if (!await authorized(req)) return reply({ error: 'Forbidden' }, 403)
  if (!enquiryPreviewIsSafe(process.env)) return reply({ error: 'Isolated preview database is not configured' }, 503)
  try {
    const body = await req.json()
    const ids = parseEnquiryIds(body.ids)
    if (!ids || !isEnquiryStatus(body.status)) return reply({ error: 'Invalid enquiry selection or status' }, 400)
    const result = await setEnquiryStatus((await bookingDb()).collection('diving_enquiries'), ids, body.status)
    return reply({ success: true, matched: result.matchedCount })
  } catch { return reply({ error: 'Unable to update enquiries' }, 503) }
}
export async function DELETE(req: NextRequest) {
  if (!await authorized(req)) return reply({ error: 'Forbidden' }, 403)
  if (!enquiryPreviewIsSafe(process.env)) return reply({ error: 'Isolated preview database is not configured' }, 503)
  try {
    const body = await req.json()
    const ids = parseEnquiryIds(body.ids)
    if (!ids) return reply({ error: 'Invalid enquiry selection' }, 400)
    const result = await deleteEnquiries((await bookingDb()).collection('diving_enquiries'), ids)
    return reply({ success: true, deleted: result.deletedCount })
  } catch { return reply({ error: 'Unable to delete enquiries' }, 503) }
}
