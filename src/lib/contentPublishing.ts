/** Pure validation and URL helpers for the dashboard publishing workflow. */
export type ContentDraft = Record<string, unknown>
export type PublishKind = 'blog' | 'dive-site'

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
    const min = value(draft, 'reefDepthMin'), max = value(draft, 'reefDepthMax')
    const validDepth = (v: string) => /^\d+(?:\.\d+)?$/.test(v) && Number.isFinite(Number(v))
    if ((min && !validDepth(min)) || (max && !validDepth(max)) || (min && max && validDepth(min) && validDepth(max) && Number(min) > Number(max))) errors.push('Reef depths must be non-negative and the bottom cannot be shallower than the top')
  }
  return errors
}
