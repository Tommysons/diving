'use client'
import { useCallback, useEffect, useState } from 'react'

type Enquiry = { _id: string; name: string; email: string; subject: string; message: string; language: string; createdAt: string }
export default function AdminEnquiries() {
  const [rows, setRows] = useState<Enquiry[]>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const load = useCallback(async () => {
    try {
      const response = await fetch('/api/dashboard/enquiries', { cache: 'no-store' })
      if (!response.ok) throw new Error('Unable to load enquiries. Please retry.')
      setRows(await response.json()); setError('')
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to load enquiries.') }
    finally { setLoading(false) }
  }, [])
  // Start loading on mount; later updates occur when the request settles.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void load() }, [load])
  return <section className='space-y-4'>
    <div className='flex flex-wrap items-center justify-between gap-3'><div><h2 className='text-2xl font-bold'>Diving enquiries</h2><p className='mt-1 text-sm text-slate-300'>The latest 200 enquiries. Reply to visitors by email.</p></div><button type='button' disabled={loading} onClick={() => { setLoading(true); void load() }} className='rounded-lg border border-cyan-200/40 px-4 py-2'>Refresh</button></div>
    {error && <p role='alert' className='rounded-lg bg-red-950 p-3 text-red-200'>{error}</p>}
    {loading ? <p>Loading enquiries…</p> : rows.length === 0 ? <p>No diving enquiries yet.</p> : <div className='space-y-3'>{rows.map(row => <article key={row._id} className='rounded-xl border border-white/15 p-4'><h3 className='font-bold'>{row.name}</h3><p className='mt-1 text-sm text-slate-300'>{row.subject} · {row.language === 'ru' ? 'Russian' : 'English'} · {new Date(row.createdAt).toLocaleString()}</p><a href={'mailto:' + encodeURIComponent(row.email)} className='mt-2 inline-block text-cyan-200 underline'>{row.email}</a><p className='mt-3 whitespace-pre-wrap text-sm text-slate-100'>{row.message}</p></article>)}</div>}
  </section>
}
