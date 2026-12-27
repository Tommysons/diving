export type BlogInlinePart = { text: string; href?: string }

/** Accept web links while leaving unsupported destinations as readable text. */
export function blogLinkUrl(value: string): string | null {
  if (/[\u0000-\u0020\u007f\\\\]/.test(value)) return null
  try {
    const url = new URL(value)
    return (url.protocol === 'https:' || url.protocol === 'http:') && !url.username && !url.password ? url.href : null
  } catch { return null }
}

export function blogInlineLinks(text: string): BlogInlinePart[] {
  const parts: BlogInlinePart[] = []
  const pattern = /\[([^\]\n]+)\]\((https?:\/\/[^\s]+?)\)(?=[\s.,!?;:]|$)/g
  let offset = 0
  for (const match of text.matchAll(pattern)) {
    const href = blogLinkUrl(match[2])
    if (!href) continue
    if (match.index! > offset) parts.push({ text: text.slice(offset, match.index) })
    parts.push({ text: match[1], href })
    offset = match.index! + match[0].length
  }
  if (offset < text.length) parts.push({ text: text.slice(offset) })
  return parts
}

