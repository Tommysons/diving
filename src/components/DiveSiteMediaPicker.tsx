'use client'
import Image from 'next/image'
import { useEffect, useState } from 'react'

type Photo = { _id: string; url: string; name: string; altEn: string; country?: string; destination?: string; deletionPending?: boolean }
export default function DiveSiteMediaPicker({ selected, onSelect, onClose }: { selected: string[]; onSelect: (url: string) => void; onClose: () => void }) {
 const [photos, setPhotos] = useState<Photo[]>([])
 const [search, setSearch] = useState('')
 const [loading, setLoading] = useState(true)
 const [error, setError] = useState('')
 useEffect(() => {
  const controller = new AbortController()
  fetch('/api/dashboard/media', { cache: 'no-store', signal: controller.signal }).then(async response => {
   if (!response.ok) throw Error('Unable to load Media Library')
   const data: Photo[] = await response.json()
   setPhotos(data.filter(photo => !photo.deletionPending))
  }).catch(err => { if (err.name !== 'AbortError') setError('Unable to load Media Library. Close and try again.') }).finally(() => { if (!controller.signal.aborted) setLoading(false) })
  return () => controller.abort()
 }, [])
 const filtered = photos.filter(photo => [photo.name, photo.country, photo.destination].join(' ').toLowerCase().includes(search.toLowerCase()))
 return <section aria-label='Choose photos from Media Library' className='space-y-3 rounded-xl border border-cyan-200/30 bg-[#062536] p-4'>
  <div className='flex items-center justify-between gap-2'><h3 className='font-semibold'>Choose photos from Media Library</h3><button type='button' onClick={onClose} className='rounded border border-white/30 px-3 py-1'>Close</button></div>
  <input aria-label='Search Media Library' placeholder='Search by name or location' className='w-full rounded-lg border border-white/20 bg-[#0b3045] p-3 text-white' value={search} onChange={e => setSearch(e.target.value)}/>
  {loading ? <p>Loading photos…</p> : error ? <p role='alert' className='text-red-200'>{error}</p> : filtered.length === 0 ? <p>No matching photos found.</p> : <div className='grid max-h-96 grid-cols-2 gap-3 overflow-y-auto sm:grid-cols-3'>{filtered.map(photo => <button type='button' key={photo._id} disabled={selected.includes(photo.url)} onClick={() => onSelect(photo.url)} className='overflow-hidden rounded-lg border border-white/20 text-left disabled:opacity-50'><Image src={photo.url} alt={photo.altEn || photo.name} width={300} height={180} unoptimized className='aspect-video w-full object-cover'/><span className='block break-words p-2 text-sm'>{photo.name}{selected.includes(photo.url) ? ' · Added' : ''}</span></button>)}</div>}
 </section>
}
