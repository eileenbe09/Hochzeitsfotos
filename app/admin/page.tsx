'use client'

import { useState, useEffect } from 'react'
import { db } from '@/lib/firebase'
import { collection, getDocs, deleteDoc, doc, orderBy, query } from 'firebase/firestore'
import JSZip from 'jszip'

const ADMIN_PASSWORD = 'ilonaalex2026'

interface Gast {
  id: string
  name: string
  geburtstag: string
  foto_urls: string[]
  eingereicht_am?: { seconds: number }
}

const s = {
  page: { maxWidth: 900, margin: '0 auto', padding: '1.5rem 1rem 4rem', fontFamily: 'Lato, sans-serif' } as React.CSSProperties,
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' as const, gap: '0.75rem', marginBottom: '1.25rem' },
  title: { fontFamily: 'Cormorant Garamond, serif', fontSize: '1.9rem', fontWeight: 300, fontStyle: 'italic', color: '#5a3e38', margin: 0 } as React.CSSProperties,
  count: { color: '#9e7b72', fontSize: '0.85rem', marginTop: '0.15rem' },
  btnPrimary: { background: 'linear-gradient(135deg,#c48b7f,#9e5e55)', color: '#fff', border: 'none', borderRadius: 999, padding: '0.55rem 1.25rem', fontSize: '0.78rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase' as const, cursor: 'pointer', boxShadow: '0 3px 14px rgba(158,94,85,0.3)', transition: 'opacity .2s' },
  btnDanger: { background: 'none', border: '1.5px solid #e0b0a8', color: '#c07060', borderRadius: 999, padding: '0.3rem 0.9rem', fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase' as const, cursor: 'pointer', transition: 'background .2s, color .2s' },
  card: { background: 'rgba(255,252,249,0.95)', borderRadius: '1rem', padding: '1rem 1.25rem', boxShadow: '0 3px 16px rgba(160,100,80,0.09)', border: '1px solid rgba(210,175,160,0.22)', marginBottom: '0.75rem' },
  cardTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap' as const, gap: '0.5rem', marginBottom: '0.75rem' },
  name: { fontFamily: 'Cormorant Garamond, serif', fontSize: '1.1rem', fontStyle: 'italic', color: '#5a3e38', margin: 0 } as React.CSSProperties,
  meta: { fontSize: '0.72rem', color: '#b89080', marginTop: '0.1rem', letterSpacing: '0.06em' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(75px, 1fr))', gap: '0.4rem' },
  thumb: { width: '100%', aspectRatio: '1', objectFit: 'cover' as const, borderRadius: '0.45rem', border: '1.5px solid #e8d5cc', cursor: 'pointer', transition: 'transform .2s' },
  lightboxBg: { position: 'fixed' as const, inset: 0, zIndex: 999, background: 'rgba(25,15,12,0.9)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'zoom-out' },
  lightboxImg: { maxWidth: '90vw', maxHeight: '90vh', borderRadius: '0.75rem', boxShadow: '0 8px 48px rgba(0,0,0,0.5)' },
}

function formatDate(iso: string) {
  if (!iso) return '—'
  const [y, m, d] = iso.split('-')
  return `${d}.${m}.${y}`
}

function formatTs(ts?: { seconds: number }) {
  if (!ts) return '—'
  return new Date(ts.seconds * 1000).toLocaleString('de-DE')
}

export default function AdminPage() {
  const [pw, setPw] = useState('')
  const [loggedIn, setLoggedIn] = useState(false)
  const [wrong, setWrong] = useState(false)
  const [gaeste, setGaeste] = useState<Gast[]>([])
  const [loading, setLoading] = useState(false)
  const [downloading, setDownloading] = useState(false)
  const [lightbox, setLightbox] = useState<string | null>(null)

  function login() {
    if (pw === ADMIN_PASSWORD) { setLoggedIn(true); setWrong(false) }
    else setWrong(true)
  }

  useEffect(() => {
    if (!loggedIn) return
    setLoading(true)
    getDocs(query(collection(db, 'gaeste'), orderBy('eingereicht_am', 'desc')))
      .then(snap => setGaeste(snap.docs.map(d => ({ id: d.id, ...d.data() } as Gast))))
      .finally(() => setLoading(false))
  }, [loggedIn])

  async function handleDelete(id: string) {
    if (!confirm('Einsendung wirklich löschen?')) return
    await deleteDoc(doc(db, 'gaeste', id))
    setGaeste(g => g.filter(x => x.id !== id))
  }

  async function downloadAll() {
    setDownloading(true)
    try {
      const zip = new JSZip()
      for (const gast of gaeste) {
        const folderName = `${gast.name.replace(/[^a-zA-Z0-9äöüÄÖÜß]/g, '_')}_${formatDate(gast.geburtstag)}`
        const folder = zip.folder(folderName)!
        for (let i = 0; i < gast.foto_urls.length; i++) {
          const url = gast.foto_urls[i]
          // Cloudinary: fl_attachment erzwingt Download ohne CORS-Probleme
          const dlUrl = url.includes('cloudinary.com')
            ? url.replace('/upload/', '/upload/fl_attachment/')
            : url
          try {
            const res = await fetch(dlUrl, { mode: 'cors' })
            if (!res.ok) throw new Error(`HTTP ${res.status}`)
            const blob = await res.blob()
            const mimeExt: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/heic': 'heic' }
            const ext = mimeExt[blob.type] ?? url.split('.').pop()?.split('?')[0] ?? 'jpg'
            folder.file(`foto_${i + 1}.${ext}`, blob)
          } catch {
            console.warn(`Foto ${i + 1} von ${gast.name} konnte nicht geladen werden`)
          }
        }
      }
      const content = await zip.generateAsync({ type: 'blob' })
      const a = document.createElement('a')
      a.href = URL.createObjectURL(content)
      a.download = 'Hochzeit_Ilona_Alex_Fotos.zip'
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
    } finally {
      setDownloading(false)
    }
  }

  if (!loggedIn) {
    return (
      <main className="page" style={{ maxWidth: 400 }}>
        <div className="hero">
          <div className="divider">✦ ✦ ✦</div>
          <h1>Admin</h1>
          <p className="hero-sub">Nur für das Brautpaar</p>
        </div>
        <div className="card">
          <div className="field">
            <label>Passwort</label>
            <input type="password" placeholder="Passwort eingeben" value={pw}
              onChange={e => setPw(e.target.value)} onKeyDown={e => e.key === 'Enter' && login()} />
            {wrong && <span className="error-msg">Falsches Passwort.</span>}
          </div>
          <button className="btn" onClick={login}>Einloggen</button>
        </div>
      </main>
    )
  }

  const totalPhotos = gaeste.reduce((sum, g) => sum + g.foto_urls.length, 0)

  return (
    <main style={s.page}>
      <div style={s.header}>
        <div>
          <h1 style={s.title}>Ilona &amp; Alex — Fotogalerie</h1>
          <p style={s.count}>{loading ? 'Lädt…' : `${gaeste.length} Gäste · ${totalPhotos} Fotos`}</p>
        </div>
        {!loading && gaeste.length > 0 && (
          <button style={s.btnPrimary} onClick={downloadAll} disabled={downloading}>
            {downloading ? 'Wird erstellt…' : '↓ Alle Fotos herunterladen'}
          </button>
        )}
      </div>

      {loading && <p style={{ textAlign: 'center', color: '#9e7b72', marginTop: '2rem' }}>Einen Moment…</p>}

      {gaeste.map(g => (
        <div key={g.id} style={s.card}>
          <div style={s.cardTop}>
            <div>
              <p style={s.name}>{g.name}</p>
              <p style={s.meta}>Geburtstag: {formatDate(g.geburtstag)} &nbsp;·&nbsp; {formatTs(g.eingereicht_am)}</p>
            </div>
            <button style={s.btnDanger} onClick={() => handleDelete(g.id)}
              onMouseOver={e => { (e.currentTarget as HTMLButtonElement).style.background = '#fdecea'; (e.currentTarget as HTMLButtonElement).style.color = '#a03020' }}
              onMouseOut={e => { (e.currentTarget as HTMLButtonElement).style.background = 'none'; (e.currentTarget as HTMLButtonElement).style.color = '#c07060' }}>
              Löschen
            </button>
          </div>
          <div style={s.grid}>
            {g.foto_urls.map((url, i) => (
              <img key={i} src={url} alt={`Foto ${i + 1}`} style={s.thumb}
                onClick={() => setLightbox(url)}
                onMouseOver={e => (e.currentTarget.style.transform = 'scale(1.05)')}
                onMouseOut={e => (e.currentTarget.style.transform = 'scale(1)')} />
            ))}
          </div>
        </div>
      ))}

      {lightbox && (
        <div style={s.lightboxBg} onClick={() => setLightbox(null)}>
          <img src={lightbox} alt="Vollbild" style={s.lightboxImg} />
        </div>
      )}
    </main>
  )
}
