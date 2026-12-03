/** Find a media URL in saved content, including encoded links and nested galleries. */
export function containsMediaUrl(value: unknown, url: string): boolean {
 if (typeof value === 'string') {
  if(value.includes(url))return true
  const htmlDecoded=value.replace(/&amp;|&#38;|&#x26;/gi,'&')
  if(htmlDecoded.includes(url))return true
  try{return decodeURIComponent(htmlDecoded).includes(url)}catch{return false}
 }
 if (Array.isArray(value)) return value.some(item => containsMediaUrl(item, url))
 if (value && typeof value === 'object') return Object.values(value).some(item => containsMediaUrl(item, url))
 return false
}
