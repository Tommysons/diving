'use client'

import Image from 'next/image'
import { useEffect, useState } from 'react'

type Media = { _id: string; name?: string; url: string; altEn?: string; deletionPending?: boolean }

export default function AdminContentMediaPicker({ onSelect }: { onSelect: (url: string) => void }) {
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
  return <div className='space-y-3 rounded-xl border border-white/20 p-4'>
    <label className='block text-sm'>Search media<input className='mt-1 w-full rounded-lg border border-white/20 bg-[#0b3045] p-3' value={search} onChange={event => setSearch(event.target.value)} /></label>
    {status ? <p role='status'>{status}</p> : visible.length === 0 ? <p>No images found.</p> : <div className='grid max-h-80 grid-cols-2 gap-3 overflow-auto sm:grid-cols-3'>{visible.map(item => <button type='button' key={item._id} onClick={() => onSelect(item.url)} className='overflow-hidden rounded-lg border border-white/20 text-left hover:border-cyan-200'><Image src={item.url} alt={item.altEn || item.name || 'Library image'} width={200} height={120} unoptimized className='aspect-video w-full object-cover'/><span className='block truncate p-2 text-sm'>{item.name || 'Untitled image'}</span></button>)}</div>}
  </div>
}
