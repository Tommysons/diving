import 'server-only'
import clientPromise from '@/lib/mongodb'
import { blogPosts, type BlogPost } from '@/lib/data/blogPosts'
import { blogPostsRU } from '@/lib/data/blogPostsRU'
import { blogDraftBlocks } from '@/lib/blogDraftBlocks'
import type { PublicationSnapshot } from '@/lib/contentPublishing'

/** Read only explicitly published versions; failures leave the original pages available. */
export async function publishedContent(kind: 'blog' | 'dive-site'): Promise<PublicationSnapshot[]> {
  try {
    const db = (await clientPromise).db(process.env.MONGODB_DB || 'scuba_booking')
    const rows = await db.collection('cms_publications').find({ kind, status: 'published', schemaVersion: 1 }).sort({ updatedAt: -1 }).limit(1000).toArray()
    return rows.map(row => ({ schemaVersion: 1, kind: row.kind, slug: row.slug, path: row.path, country: row.country, viluMapNumber: row.viluMapNumber ?? null, destination: row.destination, cover: row.cover, gallery: row.gallery, articleDate: row.articleDate, reefDepth: row.reefDepth, en: row.en, ru: row.ru })) as PublicationSnapshot[]
  } catch (error) {
    console.error('Unable to read published content', error)
    throw error
  }
}
export async function allBlogPosts(locale: 'en' | 'ru', allowStaticFallback = false): Promise<BlogPost[]> {
  const original = locale === 'ru' ? blogPostsRU : blogPosts
  const rows = await publishedContent('blog').catch(error => { if (allowStaticFallback) return []; throw error })
  const safe = rows.filter(row => !original.some(post => post.slug === row.slug) && row[locale] && typeof row[locale].body === 'string')
  return [...safe.map(row => ({ title: row[locale].title, slug: row.slug, excerpt: row[locale].excerpt, seoDescription: row[locale].seo, image: row.cover, date: row.articleDate, tags: row[locale].tags, content: blogDraftBlocks(row[locale].body) })), ...original]
}

export async function publishedDiveAt(path: string): Promise<PublicationSnapshot | undefined> {
 return (await publishedContent('dive-site')).find(item => item.path === path)
}

export async function publishedTrips() {
  const db = (await clientPromise).db(process.env.MONGODB_DB || 'scuba_booking')
  const rows = await db.collection('cms_publications').find({ kind: 'dive-trip', status: 'published', schemaVersion: 1 }).sort({ updatedAt: -1 }).limit(1000).toArray()
  return rows.map(row => ({ ...row, _id: undefined })) as unknown as import('./tripPublishing').TripSnapshot[]
}
