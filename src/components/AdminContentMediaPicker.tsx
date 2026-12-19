'use client'

import Image from 'next/image'
import { useEffect, useState } from 'react'

type Media = { _id: string; name?: string; url: string; altEn?: string; deletionPending?: boolean }

type PickerProps =
  | { onSelect: (url: string) => void; onAddSelected?: never; existingUrls?: never }
  | { onSelect?: never; onAddSelected: (urls: string[]) => void; existingUrls: string[] }

export default function AdminContentMediaPicker(props: PickerProps) {
  const [selected, setSelected] = useState<string[]>([])
  const [items, setItems] = useState<Media[]>([])
  const [status, setStatus] = useState('Loading media…')
  const [search, setSearch] = useState('')
  useEffect(() => {
    let active = true
    fetch('/api/dashboard/media', { cache: 'no-store' }).then(async response => {
      if (!response.ok) throw new Error('Unable to load the media library.')
      const data = await response.json()
      if (!Array.isArray(data)) throw new Error('Unable to load the media library.')
      if (active) { setItems(data.filter(item => !item.deletionPending && typeof item.url === 'string' && /^https:\/\//.test(item.url))); setStatus('') }
    }).catch(() => { if (active) setStatus('Unable to load the media library. Close this panel and try again.') })
    return () => { active = false }
  }, [])
  const visible = items.filter(item => (item.name || item.altEn || '').toLowerCase().includes(search.toLowerCase()))
  const multiple = Boolean(props.onAddSelected)
  function select(url: string) {
    if (!multiple) { props.onSelect?.(url); return }
    setSelected(old => old.includes(url) ? old.filter(item => item !== url) : [...old, url])
  }
  return <div className='space-y-3 rounded-xl border border-white/20 p-4'>
    <label className='block text-sm'>Search media<input className='mt-1 w-full rounded-lg border border-white/20 bg-[#0b3045] p-3' value={search} onChange={event => setSearch(event.target.value)} /></label>
    {status ? <p role='status'>{status}</p> : visible.length === 0 ? <p>No images found.</p> : <div className='grid max-h-80 grid-cols-2 gap-3 overflow-auto sm:grid-cols-3'>{visible.map(item => <button type='button' key={item._id} onClick={() => select(item.url)} disabled={multiple && props.existingUrls?.includes(item.url)} aria-pressed={multiple ? selected.includes(item.url) : undefined} className='overflow-hidden rounded-lg border border-white/20 text-left hover:border-cyan-200 aria-pressed:border-cyan-200 aria-pressed:ring-2 aria-pressed:ring-cyan-200 disabled:opacity-50'><Image src={item.url} alt={item.altEn || item.name || 'Library image'} width={200} height={120} unoptimized className='aspect-video w-full object-cover'/><span className='block truncate p-2 text-sm'>{item.name || 'Untitled image'}{multiple && props.existingUrls?.includes(item.url) ? ' · Already in gallery' : selected.includes(item.url) ? ' · Selected' : ''}</span></button>)}</div>}
    {multiple && <button type='button' disabled={!selected.length} onClick={() => props.onAddSelected?.(selected)} className='rounded-lg bg-cyan-100 px-4 py-2 font-semibold text-[#062536] disabled:opacity-50'>Add {selected.length} selected image{selected.length === 1 ? '' : 's'}</button>}
  </div>
}
