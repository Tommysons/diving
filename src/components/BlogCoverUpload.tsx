'use client'

import { useState } from 'react'
import { optimizeImage } from '@/lib/optimizeImage'

type Props = {
  disabled: boolean
  titleEn: string
  titleRu: string
  country: string
  destination: string
  activity: string
  onBusy: (busy: boolean) => void
  onUploaded: (url: string) => void
}

const input = 'w-full rounded-lg border border-white/20 bg-[#0b3045] p-3 text-white'

export default function BlogCoverUpload({ disabled, titleEn, titleRu, country, destination, activity, onBusy, onUploaded }: Props) {
  const [file, setFile] = useState<File | null>(null)
  const [altEn, setAltEn] = useState('')
  const [altRu, setAltRu] = useState('')
  const [message, setMessage] = useState('')
  const [inputKey, setInputKey] = useState(0)

  async function upload() {
    if (!file || disabled) return
    if (!altEn.trim() || !altRu.trim()) {
      setMessage('Add a short description of the image in English and Russian.')
      return
    }
    onBusy(true)
    setMessage('Optimizing and uploading image…')
    try {
      const blob = await optimizeImage(file)
      const data = new FormData()
      data.append('image', blob, 'image.webp')
      const name = file.name.replace(/\.[^.]+$/, '').trim().slice(0, 300) || 'Blog cover image'
      for (const [key, value] of Object.entries({ name, country, destination, activity, altEn: altEn.trim(), altRu: altRu.trim() })) data.append(key, value)
      const response = await fetch('/api/dashboard/media', { method: 'POST', body: data })
      const result = await response.json().catch(() => null)
      if (!response.ok || typeof result?.url !== 'string' || !/^https:\/\//.test(result.url)) {
        throw new Error(result?.error || 'Upload failed. Please try again.')
      }
      onUploaded(result.url)
      setFile(null)
      setInputKey(key => key + 1)
      setMessage('Image uploaded and selected as the cover. Save the draft to keep it.')
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Upload failed. Please try again.')
    } finally {
      onBusy(false)
    }
  }

  return <fieldset disabled={disabled} className='space-y-3 rounded-xl border border-white/20 p-4'>
    <legend className='px-2 font-semibold'>Upload cover image from your device</legend>
    <p className='text-sm text-slate-300'>Choose a JPEG, PNG or WebP image up to 25 MB. The image is optimized for the website and saved to the media library.</p>
    <label className='block text-sm'>Choose image
      <input key={inputKey} type='file' accept='image/jpeg,image/png,image/webp' className={input} onChange={event => {
        setFile(event.target.files?.[0] || null)
        setMessage('')
        if (!altEn) setAltEn(titleEn)
        if (!altRu) setAltRu(titleRu)
      }}/>
    </label>
    <label className='block text-sm'>Image description in English<input className={input} value={altEn} maxLength={300} onChange={event => setAltEn(event.target.value)}/></label>
    <label className='block text-sm'>Image description in Russian<input className={input} value={altRu} maxLength={300} onChange={event => setAltRu(event.target.value)}/></label>
    <p className='text-xs text-slate-300'>These descriptions are saved with the image in the media library.</p>
    <button type='button' disabled={!file || disabled} onClick={() => void upload()} className='rounded-lg bg-cyan-100 px-4 py-2 font-semibold text-[#062536] disabled:opacity-50'>Upload and use as cover</button>
    {message && <p role='status' aria-live='polite' className='text-sm'>{message}</p>}
  </fieldset>
}
