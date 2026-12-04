/** Map positions are percentages on the illustrated map, not GPS coordinates. */
export function validDraftMapPosition(x: string, y: string): boolean {
  if (!x && !y) return true
  if (!x || !y) return false
  const valid = (v: string) => /^(?:\d{1,2}(?:\.\d{1,2})?|100(?:\.0{1,2})?)$/.test(v) && Number(v) <= 100
  return valid(x) && valid(y)
}
export function isSafeDiveSitePreview(env: Record<string, string | undefined>): boolean {
  return env.VERCEL_ENV !== 'preview' || env.VERCEL_GIT_COMMIT_REF !== 'feature/dive-site-publishing' || (env.MONGODB_DB === 'lokawndr_dive_sites_test' && env.MEDIA_LIBRARY_TEST_MODE === 'true')
}
