import { viluMapEntry } from './data/viluMap.ts'
/** Pure validation and URL helpers for the dashboard publishing workflow. */
export type ContentDraft = Record<string, unknown>
export type PublishKind = 'blog' | 'dive-site'
export const DIVE_FAQ_COUNT = 3

function value(draft: ContentDraft, key: string): string {
  return typeof draft[key] === 'string' ? (draft[key] as string).trim() : ''
}

export function contentPath(kind: PublishKind, country: string, slug: string): string | null {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return null
  if (kind === 'blog') return `/blog/${slug}`
  if (country.trim().toLowerCase() === 'maldives') return `/destinations/maldives/${slug}`
  if (country.trim().toLowerCase() === 'thailand') return `/divesites/${slug}`
  return null
}

export function isContentImageUrl(url: string): boolean {
  if (/^\/(?!\/)[^\s\\]*$/.test(url)) return true
  try { const parsed = new URL(url); return parsed.protocol === 'https:' && !parsed.username && !parsed.password && !/\s/.test(url) } catch { return false }
}

export function validateForPublication(kind: PublishKind, draft: ContentDraft): string[] {
  const errors: string[] = []
  const requireFields: [string, string][] = [['titleEn', 'English title'], ['titleRu', 'Russian title'], ['bodyEn', 'English text'], ['bodyRu', 'Russian text'], ['seoEn', 'English SEO description'], ['seoRu', 'Russian SEO description']]
  if (kind === 'blog') requireFields.push(['excerptEn', 'English excerpt'], ['excerptRu', 'Russian excerpt'], ['articleDate', 'Article date'])
  else requireFields.push(['country', 'Country'], ['destination', 'Destination'], ['reefDepthMin', 'Top of reef'], ['reefDepthMax', 'Bottom of reef'], ['current', 'English current'], ['currentRu', 'Russian current'], ['visibility', 'English visibility'], ['visibilityRu', 'Russian visibility'])
  for (const [key, label] of requireFields) if (!value(draft, key)) errors.push(`${label} is required`)
  if (!contentPath(kind, value(draft, 'country'), value(draft, 'slug'))) errors.push('A valid URL slug and supported country are required')
  const cover = value(draft, 'mediaUrl')
  if (!cover || !isContentImageUrl(cover)) errors.push('A valid cover image is required')
  const gallery = value(draft, 'gallery').split('\n').map(item => item.trim()).filter(Boolean)
  if (gallery.some(url => !isContentImageUrl(url))) errors.push('Gallery images must use valid HTTPS URLs or local paths')
  if (kind === 'blog') {
    const date = value(draft, 'articleDate')
    if (date && (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date)) errors.push('Article date must be a valid date')
  } else {
    for (let i = 1; i <= DIVE_FAQ_COUNT; i++) {
      const keys = [`faq${i}QuestionEn`, `faq${i}AnswerEn`, `faq${i}QuestionRu`, `faq${i}AnswerRu`]
      if (keys.some(key => value(draft, key)) && keys.some(key => !value(draft, key))) errors.push(`Complete question ${i} and its answer in both languages`)
    }
    const country = value(draft, 'country').toLowerCase(), destination = value(draft, 'destination').toLowerCase()
    const mapNumber = value(draft, 'viluMapNumber')
    if (mapNumber) {
      const entry = viluMapEntry(mapNumber)
      if (!entry || country !== 'maldives' || destination !== 'dhaalu atoll' || entry.slug !== value(draft, 'slug')) errors.push('Choose a valid Vilu Reef map entry and keep its matching URL slug')
    }
    if ((country === 'maldives' && destination !== 'dhaalu atoll') || (country === 'thailand' && destination !== 'koh tao')) errors.push('The current dive-site templates support Dhaalu Atoll and Koh Tao')
    const min = value(draft, 'reefDepthMin'), max = value(draft, 'reefDepthMax')
    const validDepth = (v: string) => /^\d+(?:\.\d+)?$/.test(v) && Number.isFinite(Number(v))
    if ((min && !validDepth(min)) || (max && !validDepth(max)) || (min && max && validDepth(min) && validDepth(max) && Number(min) > Number(max))) errors.push('Reef depths must be non-negative and the bottom cannot be shallower than the top')
  }
  return errors
}

/** A detached, bilingual copy of a draft. Saving more draft changes cannot alter it. */
export type PublicationSnapshot = {
  schemaVersion: 1
  kind: PublishKind
  slug: string
  path: string
  country: string
  viluMapNumber?: number | null
  destination: string
  cover: string
  gallery: string[]
  articleDate: string
  reefDepth: { min: number; max: number } | null
  en: { title: string; body: string; seo: string; excerpt: string; tags: string[]; current: string; visibility: string; boat: string; faqs?: { question: string; answer: string }[] }
  ru: { title: string; body: string; seo: string; excerpt: string; tags: string[]; current: string; visibility: string; boat: string; faqs?: { question: string; answer: string }[] }
}

export function publicationSnapshot(kind: PublishKind, draft: ContentDraft): { snapshot: PublicationSnapshot | null; errors: string[] } {
  const errors = validateForPublication(kind, draft)
  const slug = value(draft, 'slug'), country = value(draft, 'country')
  const path = contentPath(kind, country, slug)
  if (errors.length || !path) return { snapshot: null, errors }
  const translation = (suffix: 'En' | 'Ru') => ({
    title: value(draft, 'title' + suffix), body: value(draft, 'body' + suffix), seo: value(draft, 'seo' + suffix),
    excerpt: value(draft, 'excerpt' + suffix), tags: value(draft, 'tags' + suffix).split(',').map(tag => tag.trim()).filter(Boolean),
    current: value(draft, suffix === 'En' ? 'current' : 'currentRu'),
    visibility: value(draft, suffix === 'En' ? 'visibility' : 'visibilityRu'),
    boat: value(draft, suffix === 'En' ? 'boat' : 'boatRu'),
    ...(kind === 'dive-site' ? { faqs: Array.from({ length: DIVE_FAQ_COUNT }, (_, index) => ({ question: value(draft, `faq${index + 1}Question${suffix}`), answer: value(draft, `faq${index + 1}Answer${suffix}`) })).filter(faq => faq.question && faq.answer) } : {}),
  })
  return { errors: [], snapshot: {
    schemaVersion: 1, kind, slug, path, country, viluMapNumber: value(draft, 'viluMapNumber') ? Number(value(draft, 'viluMapNumber')) : null, destination: value(draft, 'destination'),
    cover: value(draft, 'mediaUrl'), gallery: value(draft, 'gallery').split('\n').map(url => url.trim()).filter(Boolean),
    articleDate: value(draft, 'articleDate'),
    reefDepth: kind === 'dive-site' ? { min: Number(value(draft, 'reefDepthMin')), max: Number(value(draft, 'reefDepthMax')) } : null,
    en: translation('En'), ru: translation('Ru'),
  } }
}
