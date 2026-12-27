'use client'

import { useId, useRef, useState } from 'react'
import { blogLinkUrl } from '@/lib/blogInlineLinks'
import BlogInlineText from '@/components/BlogInlineText'

export default function BlogTextEditor({ label, value, onChange, className }: {
  label: string; value: string; onChange: (value: string) => void; className: string
}) {
  const id = useId()
  const area = useRef<HTMLTextAreaElement>(null)
  const selected = useRef({ start: 0, end: 0 })
  const [link, setLink] = useState<{ start: number; end: number; text: string; url: string } | null>(null)
  const [error, setError] = useState('')
  const [color, setColor] = useState('#67e8f9')
  const [highlight, setHighlight] = useState('#fde047')
  const [preview, setPreview] = useState(false)
  const button = 'rounded-lg border border-cyan-200/40 px-3 py-2 text-cyan-100 hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-200'
  function rememberSelection() {
    selected.current = { start: area.current?.selectionStart ?? 0, end: area.current?.selectionEnd ?? 0 }
  }
  function replaceSelection(before: string, after: string) {
    const { start, end } = selected.current
    if (start === end) { setError('Select the words you want to format first.'); return }
    const content = value.slice(start, end)
    onChange(value.slice(0, start) + before + content + after + value.slice(end))
    setError('')
    setLink(null)
    selected.current = { start: start + before.length, end: end + before.length }
    requestAnimationFrame(() => {
      area.current?.focus()
      area.current?.setSelectionRange(start + before.length, end + before.length)
    })
  }
  function openLink() {
    const { start, end } = selected.current
    setLink({ start, end, text: value.slice(start, end), url: '' })
    setError('')
  }
  function insertLink() {
    if (!link) return
    const text = link.text.trim()
    const href = blogLinkUrl(link.url.trim())
    if (!text || /[\[\]\r\n]/.test(text)) { setError('Enter a word or short phrase without brackets.'); return }
    if (!href) { setError('Enter a full web address beginning with https:// or http://.'); return }
    const markup = '[' + text + '](' + href.replace(/\(/g, '%28').replace(/\)/g, '%29') + ')'
    onChange(value.slice(0, link.start) + markup + value.slice(link.end))
    setLink(null)
    setError('')
    selected.current = { start: link.start + markup.length, end: link.start + markup.length }
    requestAnimationFrame(() => { area.current?.focus(); area.current?.setSelectionRange(link.start + markup.length, link.start + markup.length) })
  }
  return <div className='space-y-3 text-sm sm:col-span-2'>
    <label htmlFor={id} className='block'>{label}</label>
    <div role='group' aria-label={label + ' formatting'} className='flex flex-wrap items-center gap-2'>
      <button type='button' className={button} onClick={() => replaceSelection('**', '**')}><strong>Bold</strong></button>
      <button type='button' className={button} onClick={() => replaceSelection('*', '*')}><em>Italic</em></button>
      <button type='button' className={button} onClick={() => replaceSelection('__', '__')}><u>Underline</u></button>
      <button type='button' className={button} onClick={() => replaceSelection('~~', '~~')}><s>Strike</s></button>
      <button type='button' className={button} onClick={openLink}>Add link</button>
      <label className='flex items-center gap-2'>Text color<input type='color' aria-label={label + ' text color'} value={color} onChange={event => setColor(event.target.value)} className='h-8 w-10' /></label>
      <button type='button' className={button} onClick={() => replaceSelection('[color=' + color + ']', '[/color]')}>Apply color</button>
      <label className='flex items-center gap-2'>Highlight<input type='color' aria-label={label + ' highlight color'} value={highlight} onChange={event => setHighlight(event.target.value)} className='h-8 w-10' /></label>
      <button type='button' className={button} onClick={() => replaceSelection('[highlight=' + highlight + ']', '[/highlight]')}>Apply highlight</button>
      <button type='button' className={button} aria-expanded={preview} onClick={() => setPreview(!preview)}>{preview ? 'Hide formatting preview' : 'Preview formatting'}</button>
    </div>
    <textarea ref={area} id={id} rows={10} className={className} value={value} onSelect={rememberSelection} onChange={event => { onChange(event.target.value); setLink(null) }} />
    <p className='text-slate-300'>Select words, then choose a formatting tool or Add link. Formatting marks stay editable here. Use Preview formatting to see the result.</p>
    {error && <p role='alert' className='text-amber-200'>{error}</p>}
    {link && <fieldset className='space-y-3 rounded-lg border border-cyan-200/30 p-4'>
      <legend className='px-2'>Insert link</legend>
      <label className='block'>Link text<input autoFocus className={className} value={link.text} onChange={event => setLink({ ...link, text: event.target.value })} /></label>
      <label className='block'>Video or page URL<input type='url' className={className} placeholder='https://www.youtube.com/watch?v=…' value={link.url} onChange={event => setLink({ ...link, url: event.target.value })} /></label>
      <div className='flex gap-3'><button type='button' onClick={insertLink} className='rounded-lg bg-cyan-100 px-4 py-2 font-semibold text-slate-950'>Insert link</button><button type='button' onClick={() => { setLink(null); area.current?.focus() }} className={button}>Cancel</button></div>
    </fieldset>}
    {preview && <div className='whitespace-pre-wrap rounded-xl border border-white/20 bg-[#0b354a] p-5 text-lg leading-relaxed' aria-label={label + ' formatting preview'}><BlogInlineText text={value} /></div>}
  </div>
}

