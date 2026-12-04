'use client'
import { useCallback, useEffect, useState } from 'react'

type Enquiry = { _id: string; name: string; email: string; subject: string; message: string; language: string; createdAt: string; status?: 'pending' | 'answered' }
export default function AdminEnquiries() {
  const [rows, setRows] = useState<Enquiry[]>([])
  const [selected, setSelected] = useState<string[]>([])
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [filter, setFilter] = useState('all')
  const load = useCallback(async () => {
    try {
      const response = await fetch('/api/dashboard/enquiries', { cache: 'no-store' })
      if (!response.ok) throw new Error('Unable to load enquiries. Please retry.')
      setRows(await response.json()); setError(''); setSelected([])
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to load enquiries.') }
    finally { setLoading(false) }
  }, [])
  // Start loading on mount; later updates occur when the request settles.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void load() }, [load])
  const visible = rows.filter(row => filter === 'all' || (row.status || 'pending') === filter)
  async function update(ids: string[], status?: 'pending' | 'answered') {
    if (busy || ids.length === 0) return
    if (!status && !window.confirm(`Permanently delete ${ids.length} ${ids.length === 1 ? 'enquiry' : 'enquiries'} from the dashboard? This does not delete emails.`)) return
    setBusy(true); setError(''); setNotice('')
    try {
      const response = await fetch('/api/dashboard/enquiries', { method: status ? 'PATCH' : 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ids, ...(status ? { status } : {}) }) })
      const data = await response.json().catch(() => null)
      if (!response.ok) throw new Error(data?.error || 'Unable to update enquiries.')
      const count = status ? data.matched : data.deleted
      setNotice(`${count} ${count === 1 ? 'enquiry' : 'enquiries'} ${status ? (status === 'answered' ? 'marked as answered' : 'marked as pending') : 'deleted'}.${count !== ids.length ? ' Some selected enquiries were no longer available.' : ''}`)
      await load()
    } catch (e) { setError(e instanceof Error ? e.message : 'Unable to update enquiries.') }
    finally { setBusy(false) }
  }
  return <section className='space-y-4'>
    <div className='flex flex-wrap items-center justify-between gap-3'><div><h2 className='text-2xl font-bold'>Diving enquiries</h2><p className='mt-1 text-sm text-slate-300'>The latest 200 enquiries. Reply by email, then tick “Answer sent.”</p></div><button type='button' disabled={loading || busy} onClick={() => { setLoading(true); void load() }} className='rounded-lg border border-cyan-200/40 px-4 py-2'>Refresh</button></div>
    {error && <p role='alert' className='rounded-lg bg-red-950 p-3 text-red-200'>{error}</p>}{notice && <p role='status' className='rounded-lg bg-cyan-950 p-3 text-cyan-100'>{notice}</p>}
    <div className='flex flex-wrap items-center gap-3 rounded-xl border border-white/15 p-3'><label className='text-sm'>Status <select value={filter} onChange={e => { setFilter(e.target.value); setSelected([]) }} className='ml-2 rounded-lg bg-[#0b3045] p-2'><option value='all'>All</option><option value='pending'>Pending</option><option value='answered'>Answer sent</option></select></label><label className='flex items-center gap-2 text-sm'><input type='checkbox' disabled={loading || busy || visible.length === 0} checked={visible.length > 0 && visible.every(row => selected.includes(row._id))} onChange={e => setSelected(e.target.checked ? visible.map(row => row._id) : [])}/> Select all visible</label><span className='text-sm'>{selected.length} selected</span><button type='button' disabled={busy || !selected.length} onClick={() => void update(selected, 'answered')} className='rounded-lg border border-cyan-200/40 px-3 py-2 disabled:opacity-40'>Mark answered</button><button type='button' disabled={busy || !selected.length} onClick={() => void update(selected, 'pending')} className='rounded-lg border border-cyan-200/40 px-3 py-2 disabled:opacity-40'>Mark pending</button><button type='button' disabled={busy || !selected.length} onClick={() => void update(selected)} className='rounded-lg border border-red-400 px-3 py-2 text-red-200 disabled:opacity-40'>Delete selected</button></div>
    {loading ? <p>Loading enquiries…</p> : visible.length === 0 ? <p>No enquiries match this filter.</p> : <div className='space-y-3'>{visible.map(row => <article key={row._id} className='rounded-xl border border-white/15 p-4'><div className='flex flex-wrap items-center gap-4'><label className='flex items-center gap-2 text-sm'><input type='checkbox' disabled={busy} checked={selected.includes(row._id)} onChange={e => setSelected(current => e.target.checked ? [...current, row._id] : current.filter(id => id !== row._id))}/><span className='sr-only'>Select enquiry from </span>{row.name}</label><span className={'rounded-full px-3 py-1 text-xs font-semibold '+(row.status === 'answered' ? 'bg-emerald-900 text-emerald-100' : 'bg-amber-900 text-amber-100')}>{row.status === 'answered' ? 'Answer sent' : 'Pending'}</span><label className='flex items-center gap-2 text-sm'><input type='checkbox' disabled={busy} checked={row.status === 'answered'} onChange={e => void update([row._id], e.target.checked ? 'answered' : 'pending')}/> Answer sent</label><button type='button' disabled={busy} onClick={() => void update([row._id])} className='ml-auto rounded-lg border border-red-400 px-3 py-1 text-sm text-red-200'>Delete</button></div><p className='mt-2 text-sm text-slate-300'>{row.subject} · {row.language === 'ru' ? 'Russian' : 'English'} · {new Date(row.createdAt).toLocaleString()}</p><a href={'mailto:' + encodeURIComponent(row.email)} className='mt-2 inline-block text-cyan-200 underline'>{row.email}</a><p className='mt-3 whitespace-pre-wrap text-sm text-slate-100'>{row.message}</p></article>)}</div>}
  </section>
}
