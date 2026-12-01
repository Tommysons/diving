/** Find a literal URL in nested saved content, including rich text and galleries. */
export function containsMediaUrl(value: unknown, url: string): boolean {
 if (typeof value === 'string') return value.includes(url)
 if (Array.isArray(value)) return value.some(item => containsMediaUrl(item, url))
 if (value && typeof value === 'object') return Object.values(value).some(item => containsMediaUrl(item, url))
 return false
}
