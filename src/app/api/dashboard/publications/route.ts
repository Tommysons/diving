import { NextRequest, NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/adminBookings'
import { savePublicationSnapshot, unpublishSnapshot } from '@/lib/contentPublicationStore'

export const dynamic = 'force-dynamic'
const isolated = () => process.env.VERCEL_ENV === 'production' || process.env.MONGODB_DB === 'lokawndr_content_preview'
export async function GET() {
 if (!await requireAdmin()) return NextResponse.json({error:'Forbidden'}, {status:403})
 return NextResponse.json({available:isolated()}, {headers:{'Cache-Control':'no-store'}})
}
export async function POST(request: NextRequest) {
 if (!await requireAdmin() || request.headers.get('origin') !== request.nextUrl.origin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
 // Preview tests must never write published content into the production database.
 if (!isolated()) return NextResponse.json({ error: 'Publishing requires the isolated preview database lokawndr_content_preview.' }, { status: 503 })
 let body: { id?: unknown; kind?: unknown; action?: unknown }
 try { body = await request.json() } catch { return NextResponse.json({ error: 'Invalid request' }, { status: 400 }) }
 if (typeof body.id !== 'string' || (body.kind !== 'blog' && body.kind !== 'dive-site' && body.kind !== 'dive-trip') || (body.action !== 'publish' && body.action !== 'unpublish')) return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
 try {
  const result = body.action === 'publish' ? await savePublicationSnapshot(body.id, body.kind) : await unpublishSnapshot(body.id, body.kind)
  return NextResponse.json(result, { status: result.ok ? 200 : 400, headers: { 'Cache-Control': 'no-store' } })
 } catch { return NextResponse.json({ error: 'Unable to change publication. Please retry.' }, { status: 503 }) }
}
