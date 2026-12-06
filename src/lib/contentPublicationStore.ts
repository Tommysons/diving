import 'server-only'
import { ObjectId } from 'mongodb'
import { withMediaMutation } from '@/lib/mediaMutation'
import { containsMediaUrl } from '@/lib/mediaReferences'
import { publicationSnapshot, type PublishKind } from '@/lib/contentPublishing'
import { blogPosts } from '@/lib/data/blogPosts'
import { blogPostsRU } from '@/lib/data/blogPostsRU'
import { diveSites, diveSitesRU } from '@/lib/data/diveSites'
import { maldivesGuideSites } from '@/lib/data/maldivesGuides'

/** Reserved paths include unpublished static guides so a new page cannot shadow them. */
function reservedPath(path: string): boolean {
  const blogSlugs = new Set([...blogPosts, ...blogPostsRU].map(post => post.slug))
  const thaiSlugs = new Set([...diveSites, ...diveSitesRU].map(site => site.slug))
  const maldivesSlugs = new Set<string>(maldivesGuideSites.map(site => site.slug))
  if (path.startsWith('/blog/')) return blogSlugs.has(path.slice('/blog/'.length))
  if (path.startsWith('/divesites/')) return thaiSlugs.has(path.slice('/divesites/'.length))
  if (path.startsWith('/destinations/maldives/')) return maldivesSlugs.has(path.slice('/destinations/maldives/'.length))
  return true
}

type PublishResult = { ok: true; path: string } | { ok: false; error: string; details?: string[] }

/** Internal persistence only. No route or dashboard control calls this until public rendering is connected. */
export async function savePublicationSnapshot(draftId: string, kind: PublishKind): Promise<PublishResult> {
  if (!/^[a-f0-9]{24}$/i.test(draftId) || !['blog', 'dive-site'].includes(kind)) return { ok: false, error: 'Invalid draft' }
  draftId = draftId.toLowerCase()
  return withMediaMutation(async (db, session) => {
    const draft = await db.collection('cms_drafts').findOne({ _id: new ObjectId(draftId), kind }, { session })
    if (!draft) return { ok: false, error: 'Draft not found' }
    const result = publicationSnapshot(kind, draft)
    if (!result.snapshot) return { ok: false, error: 'Draft is not ready', details: result.errors }
    const snapshot = result.snapshot
    if (reservedPath(snapshot.path)) return { ok: false, error: 'This address belongs to existing website content' }
    const collection = db.collection('cms_publications')
    const previous = await collection.findOne({ sourceId: draftId }, { session })
    if (previous && previous.path !== snapshot.path) return { ok: false, error: 'The address of an existing publication cannot be changed' }
    const collision = await collection.findOne({ path: snapshot.path, sourceId: { $ne: draftId } }, { session })
    if (collision) return { ok: false, error: 'Another publication already uses this address' }
    const unavailable = await db.collection('media_library').find({ $or: [{ deletionPending: true }, { deletedAt: { $exists: true } }] }, { projection: { url: 1 }, session }).toArray()
    if (unavailable.some(image => typeof image.url === 'string' && containsMediaUrl(snapshot, image.url))) return { ok: false, error: 'A selected image is deleted or being deleted' }
    const now = new Date()
    await collection.updateOne({ sourceId: draftId }, { $set: { ...snapshot, status: 'published', updatedAt: now }, $setOnInsert: { sourceId: draftId, createdAt: now } }, { upsert: true, session })
    return { ok: true, path: snapshot.path }
  })
}

export async function unpublishSnapshot(draftId: string, kind: PublishKind): Promise<PublishResult> {
  if (!/^[a-f0-9]{24}$/i.test(draftId) || !['blog', 'dive-site'].includes(kind)) return { ok: false, error: 'Invalid draft' }
  draftId = draftId.toLowerCase()
  return withMediaMutation(async (db, session) => {
    const collection = db.collection('cms_publications')
    const existing = await collection.findOne({ sourceId: draftId, kind }, { session })
    if (!existing) return { ok: false, error: 'Publication not found' }
    await collection.updateOne({ _id: existing._id }, { $set: { status: 'unpublished', updatedAt: new Date() } }, { session })
    return { ok: true, path: String(existing.path) }
  })
}
