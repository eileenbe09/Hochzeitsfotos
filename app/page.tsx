'use client'

import { useState, useRef, DragEvent, ChangeEvent } from 'react'
import { db } from '@/lib/firebase'
import { collection, addDoc, serverTimestamp } from 'firebase/firestore'

const CLOUDINARY_CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME!
const CLOUDINARY_UPLOAD_PRESET = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET!

async function uploadToCloudinary(file: File): Promise<string> {
  const form = new FormData()
  form.append('file', file)
  form.append('upload_preset', CLOUDINARY_UPLOAD_PRESET)
  form.append('folder', 'hochzeit-ilona-alex')

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
    { method: 'POST', body: form }
  )
  if (!res.ok) throw new Error('Cloudinary Upload fehlgeschlagen')
  const data = await res.json()
  return data.secure_url as string
}

export default function HomePage() {
  const [name, setName] = useState('')
  const [birthday, setBirthday] = useState('')
  const [files, setFiles] = useState<File[]>([])
  const [previews, setPreviews] = useState<string[]>([])
  const [dragover, setDragover] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [done, setDone] = useState(false)
  const [errors, setErrors] = useState<{ name?: string; birthday?: string; files?: string }>({})
  const fileInputRef = useRef<HTMLInputElement>(null)

  function addFiles(incoming: FileList | null) {
    if (!incoming) return
    const valid = Array.from(incoming).filter(f => f.type.startsWith('image/'))
    const merged = [...files, ...valid].slice(0, 20)
    setFiles(merged)
    setPreviews(merged.map(f => URL.createObjectURL(f)))
    setErrors(e => ({ ...e, files: undefined }))
  }

  function onDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault()
    setDragover(false)
    addFiles(e.dataTransfer.files)
  }

  function validate() {
    const e: typeof errors = {}
    if (!name.trim()) e.name = 'Bitte gib deinen Namen ein.'
    if (!birthday) e.birthday = 'Bitte gib deinen Geburtstag ein.'
    if (files.length === 0) e.files = 'Bitte wähle mindestens ein Foto aus.'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  async function handleSubmit() {
    if (!validate()) return
    setUploading(true)
    setProgress(0)

    try {
      const photoUrls: string[] = []

      for (let i = 0; i < files.length; i++) {
        const url = await uploadToCloudinary(files[i])
        photoUrls.push(url)
        setProgress(Math.round(((i + 1) / files.length) * 90))
      }

      await addDoc(collection(db, 'gaeste'), {
        name: name.trim(),
        geburtstag: birthday,
        foto_urls: photoUrls,
        eingereicht_am: serverTimestamp(),
      })

      setProgress(100)
      setTimeout(() => setDone(true), 400)
    } catch (err) {
      console.error(err)
      setErrors({ files: 'Fehler beim Hochladen. Bitte versuche es erneut.' })
    } finally {
      setUploading(false)
    }
  }

  function reset() {
    setName('')
    setBirthday('')
    setFiles([])
    setPreviews([])
    setProgress(0)
    setDone(false)
    setErrors({})
  }

  return (
    <main className="page">
      <div className="hero">
        <div className="divider">✦ ✦ ✦</div>
        <h1>Ilona &amp; Alex</h1>
        <p className="hero-date">13. Juni 2026</p>
        <p className="hero-sub">Teile deine schönsten Momente mit uns</p>
      </div>

      <div className="card">
        {done ? (
          <div className="success">
            <div className="success-icon">🌸</div>
            <h2>Vielen Dank!</h2>
            <p>Deine Fotos wurden erfolgreich hochgeladen.<br />Wir freuen uns über jede Erinnerung!</p>
            <button className="reset-btn" onClick={reset}>Weitere Fotos hochladen</button>
          </div>
        ) : (
          <>
            <div className="field">
              <label htmlFor="name">Dein Name</label>
              <input
                id="name"
                type="text"
                placeholder="z.B. Maria Müller"
                value={name}
                onChange={(e: ChangeEvent<HTMLInputElement>) => {
                  setName(e.target.value)
                  setErrors(er => ({ ...er, name: undefined }))
                }}
              />
              {errors.name && <span className="error-msg">{errors.name}</span>}
            </div>

            <div className="field">
              <label htmlFor="birthday">Dein Geburtstag</label>
              <input
                id="birthday"
                type="date"
                value={birthday}
                onChange={(e: ChangeEvent<HTMLInputElement>) => {
                  setBirthday(e.target.value)
                  setErrors(er => ({ ...er, birthday: undefined }))
                }}
              />
              {errors.birthday && <span className="error-msg">{errors.birthday}</span>}
            </div>

            <div className="field">
              <label>Fotos (max. 20)</label>
              <div
                className={`upload-area${dragover ? ' dragover' : ''}`}
                onDragOver={e => { e.preventDefault(); setDragover(true) }}
                onDragLeave={() => setDragover(false)}
                onDrop={onDrop}
                onClick={() => fileInputRef.current?.click()}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={e => addFiles(e.target.files)}
                  style={{ display: 'none' }}
                />
                <div className="upload-icon">📷</div>
                <p>Fotos hier ablegen oder tippen zum Auswählen</p>
                <p className="upload-hint">JPG, PNG, HEIC · max. 20 Bilder</p>
              </div>
              {errors.files && <span className="error-msg">{errors.files}</span>}

              {previews.length > 0 && (
                <div className="preview-grid">
                  {previews.map((src, i) => (
                    <img key={i} src={src} alt={`Vorschau ${i + 1}`} />
                  ))}
                </div>
              )}
            </div>

            {uploading && (
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${progress}%` }} />
              </div>
            )}

            <button className="btn" onClick={handleSubmit} disabled={uploading}>
              {uploading ? `Wird hochgeladen… ${progress}%` : '✦  Fotos absenden  ✦'}
            </button>
          </>
        )}
      </div>
      <div className="ornament">✦ ✦ ✦</div>
    </main>
  )
}
