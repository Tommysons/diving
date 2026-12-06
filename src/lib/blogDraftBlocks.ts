import type { BlogContentBlock } from '@/lib/data/blogPosts'

/** Convert the dashboard's plain-text article into the site's existing blocks. */
export function blogDraftBlocks(text: string): BlogContentBlock[] {
  return text.trim().split(/\n\s*\n/).map(part => part.trim()).filter(Boolean).map(part => {
    if (/^###\s/.test(part)) return { type: 'heading', level: 3, value: part.replace(/^###\s+/, '') }
    if (/^##\s/.test(part)) return { type: 'heading', level: 2, value: part.replace(/^##\s+/, '') }
    if (part.split('\n').every(line => /^[-*]\s+/.test(line))) return { type: 'list', items: part.split('\n').map(line => line.replace(/^[-*]\s+/, '')) }
    if (part.split('\n').every(line => /^>\s?/.test(line))) return { type: 'quote', value: part.split('\n').map(line => line.replace(/^>\s?/, '')).join(' ') }
    return { type: 'paragraph', value: part.replace(/\n/g, ' ') }
  })
}
