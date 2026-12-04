export type EnquiryStatus = 'pending' | 'answered'
export function parseEnquiryIds(value: unknown): string[] | null {
  if (!Array.isArray(value) || value.length < 1 || value.length > 200 || value.some(id => typeof id !== 'string' || !/^[a-f0-9]{24}$/i.test(id))) return null
  return [...new Set(value.map(id => id.toLowerCase()))]
}
export function isEnquiryStatus(value: unknown): value is EnquiryStatus {
  return value === 'pending' || value === 'answered'
}
export function enquiryPreviewIsSafe(env: Record<string, string | undefined>): boolean {
  return env.VERCEL_ENV !== 'preview' || !['feature/diving-enquiry-upgrades', 'feature/diving-enquiry-release'].includes(env.VERCEL_GIT_COMMIT_REF || '') || env.MONGODB_DB === 'lokawndr_enquiry_preview'
}
