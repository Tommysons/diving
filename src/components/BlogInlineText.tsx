import { Fragment } from 'react'
import { blogInlineLinks } from '@/lib/blogInlineLinks'

/** Render a small formatting syntax as React elements, without injecting HTML. */
export default function BlogInlineText({ text, depth = 0 }: { text: string; depth?: number }) {
  if (depth > 12) return <>{text}</>
  const pattern = /\[color=(#[\da-fA-F]{6})\]([\s\S]+?)\[\/color\]|\[highlight=(#[\da-fA-F]{6})\]([\s\S]+?)\[\/highlight\]|\*\*([^*]+)\*\*|\*([^*]+)\*|__([^_]+)__|~~([^~]+)~~/g
  const nodes: React.ReactNode[] = []
  const links = (value: string) => blogInlineLinks(value).map((part, index) => part.href
    ? <a key={index} href={part.href} target='_blank' rel='noopener noreferrer' className='font-semibold text-cyan-200 underline decoration-cyan-300 underline-offset-4 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-200'>{part.text}</a>
    : part.text)
  let offset = 0
  for (const match of text.matchAll(pattern)) {
    if (match.index! > offset) nodes.push(<Fragment key={'plain' + offset}>{links(text.slice(offset, match.index))}</Fragment>)
    const inner = match[2] ?? match[4] ?? match[5] ?? match[6] ?? match[7] ?? match[8]
    const children = <BlogInlineText text={inner} depth={depth + 1} />
    const key = match.index
    nodes.push(match[1] ? <span key={key} style={{ color: match[1] }}>{children}</span>
      : match[3] ? <mark key={key} style={{ backgroundColor: match[3], color: '#06283a' }} className='rounded px-1'>{children}</mark>
      : match[5] ? <strong key={key}>{children}</strong>
      : match[6] ? <em key={key}>{children}</em>
      : match[7] ? <u key={key}>{children}</u>
      : <s key={key}>{children}</s>)
    offset = match.index! + match[0].length
  }
  if (offset < text.length) nodes.push(<Fragment key={'plain' + offset}>{links(text.slice(offset))}</Fragment>)
  return <>{nodes}</>
}
