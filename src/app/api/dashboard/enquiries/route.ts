import { NextResponse } from 'next/server'
import { bookingDb, requireAdmin } from '@/lib/adminBookings'

export const dynamic = 'force-dynamic'
export async function GET() {
  if (!await requireAdmin()) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  try {
    const rows = await (await bookingDb()).collection('diving_enquiries').find({}).sort({ createdAt: -1 }).limit(200).toArray()
    return NextResponse.json(rows, { headers: { 'Cache-Control': 'no-store' } })
  } catch {
    return NextResponse.json({ error: 'Unable to load diving enquiries' }, { status: 503 })
  }
}
