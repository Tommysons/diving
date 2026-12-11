import { ObjectId, type ClientSession, type Db } from 'mongodb'
import { containsMediaUrl } from './mediaReferences.ts'
import { publicationSnapshot, type PublishKind } from './contentPublishing.ts'
import { tripSnapshot } from './tripPublishing.ts'
import { blogPosts } from './data/blogPosts.ts'
import { blogPostsRU } from './data/blogPostsRU.ts'
import { diveSites, diveSitesRU } from './data/diveSites.ts'
import { maldivesGuideSites, publishedMaldivesGuideSites } from './data/maldivesGuides.ts'

/** Reserved paths include unpublished static guides so a new page cannot shadow them. */
function reservedPath(path: string): boolean {
  const blogSlugs = new Set([...blogPosts, ...blogPostsRU].map(post => post.slug))
  const thaiSlugs = new Set([...diveSites, ...diveSitesRU].map(site => site.slug))
  const maldivesSlugs = new Set<string>(maldivesGuideSites.map(site => site.slug))
  if (path.startsWith('/dive-trips/')) return path === '/dive-trips/maldives-mahibadhoo'
  if (path.startsWith('/blog/')) return blogSlugs.has(path.slice('/blog/'.length))
  if (path.startsWith('/divesites/')) return thaiSlugs.has(path.slice('/divesites/'.length))
  if (path.startsWith('/destinations/maldives/')) return maldivesSlugs.has(path.slice('/destinations/maldives/'.length))
  return true
}

type PublishingKind = PublishKind | 'dive-trip'

type PublishResult = { ok: true; path: string } | { ok: false; error: string; details?: string[] }

/** Publish a validated snapshot while protecting existing guides and media. */
export async function savePublication(db: Db, session: ClientSession | undefined, draftId: string, kind: PublishingKind): Promise<PublishResult> {
  if (!/^[a-f0-9]{24}$/i.test(draftId) || !['blog', 'dive-site', 'dive-trip'].includes(kind)) return { ok: false, error: 'Invalid draft' }
  draftId = draftId.toLowerCase()
    const draft = await db.collection('cms_drafts').findOne({ _id: new ObjectId(draftId), kind }, { session })
    if (!draft) return { ok: false, error: 'Draft not found' }
    const result = kind === 'dive-trip' ? tripSnapshot(draft) : publicationSnapshot(kind, draft)
    if (!result.snapshot) return { ok: false, error: 'Draft is not ready', details: result.errors }
    const snapshot = result.snapshot
    const staticPublished = snapshot.path.startsWith('/destinations/maldives/') && publishedMaldivesGuideSites.some(site => site.slug === snapshot.slug)
    if (staticPublished || (reservedPath(snapshot.path) && !(snapshot.kind === 'dive-site' && snapshot.viluMapNumber))) return { ok: false, error: 'This address belongs to existing website content' }
    const collection = db.collection('cms_publications')
    const previous = await collection.findOne({ sourceId: draftId }, { session })
    if (previous && previous.path !== snapshot.path) return { ok: false, error: 'The address of an existing publication cannot be changed' }
    const collision = await collection.findOne({ path: snapshot.path, sourceId: { $ne: draftId } }, { session })
    if (collision) return { ok: false, error: 'Another publication already uses this address' }
    if (snapshot.kind === 'dive-site' && snapshot.viluMapNumber && await collection.findOne({ kind: 'dive-site', viluMapNumber: snapshot.viluMapNumber, sourceId: { $ne: draftId } }, { session })) return { ok: false, error: 'This Vilu Reef marker is already linked to another publication' }
    const unavailable = await db.collection('media_library').find({ $or: [{ deletionPending: true }, { deletedAt: { $exists: true } }] }, { projection: { url: 1 }, session }).toArray()
    if (unavailable.some(image => typeof image.url === 'string' && containsMediaUrl(snapshot, image.url))) return { ok: false, error: 'A selected image is deleted or being deleted' }
    const now = new Date()
    await collection.updateOne({ sourceId: draftId }, { $set: { ...snapshot, status: 'published', updatedAt: now }, $setOnInsert: { sourceId: draftId, createdAt: now } }, { upsert: true, session })
    return { ok: true, path: snapshot.path }
}

export async function unpublishPublication(db: Db, session: ClientSession | undefined, draftId: string, kind: PublishingKind): Promise<PublishResult> {
  if (!/^[a-f0-9]{24}$/i.test(draftId) || !['blog', 'dive-site', 'dive-trip'].includes(kind)) return { ok: false, error: 'Invalid draft' }
  draftId = draftId.toLowerCase()
    const collection = db.collection('cms_publications')
    const existing = await collection.findOne({ sourceId: draftId, kind }, { session })
    if (!existing) return { ok: false, error: 'Publication not found' }
    await collection.updateOne({ _id: existing._id }, { $set: { status: 'unpublished', updatedAt: new Date() } }, { session })
    return { ok: true, path: String(existing.path) }
}
