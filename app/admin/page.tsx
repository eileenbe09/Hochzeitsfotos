'use client'

import { useState, useEffect } from 'react'
import { db } from '@/lib/firebase'
import { collection, getDocs, orderBy, query } from 'firebase/firestore'

const ADMIN_PASSWORD = 'ilonaalex2026'

interface Gast {
  id: string
  name: string
  geburtstag: string
  foto_urls: string[]
  eingereicht_am?: { seconds: number }
}

export default function AdminPage() {
  const [password, setPassword] = useState('')
  const [loggedIn, setLoggedIn] = useState(false)
  const [wrongPassword, setWrongPassword] = useState(false)
  const [gaeste, setGaeste] = useState<Gast[]>([])
  const [loading, setLoading] = useState(false)
  const [lightbox, setLightbox] = useState<string | null>(null)

  function login() {
    if (password === ADMIN_PASSWORD) {
      setLoggedIn(true)
      setWrongPassword(false)
    } else {
      setWrongPassword(true)
    }
  }

  useEffect(() => {
    if (!loggedIn) return
    setLoading(true)
    getDocs(query(collection(db, 'gaeste'), orderBy('eingereicht_am', 'desc')))
      .then(snap => {
        setGaeste(snap.docs.map(d => ({ id: d.id, ...d.data() } as Gast)))
      })
      .finally(() => setLoading(false))
  }, [loggedIn])

  function formatDate(iso: string) {
    if (!iso) return '—'
    const [y, m, d] = iso.split('-')
    return `${d}.${m}.${y}`
  }

  function formatTimestamp(ts?: { seconds: number }) {
    if (!ts) return '—'
    return new Date(ts.seconds * 1000).toLocaleString('de-DE')
  }

  if (!loggedIn) {
    return (
      <main className="page" style={{ maxWidth: 420 }}>
        <div className="hero">
          <div className="divider">✦ ✦ ✦</div>
          <h1>Admin</h1>
          <p className="hero-sub">Nur für das Brautpaar</p>
        </div>
        <div className="card">
          <div className="field">
            <label>Passwort</label>
            <input
              type="password"
              placeholder="Passwort eingeben"
              value={password}
              onChange={e => setPassword(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && login()}
            />
            {wrongPassword && <span className="error-msg">Falsches Passwort.</span>}
          </div>
          <button className="btn" onClick={login}>Einloggen</button>
        </div>
      </main>
    )
  }

  return (
    <main style={{ maxWidth: 960, margin: '0 auto', padding: '2rem 1.25rem 4rem', fontFamily: 'Lato, sans-serif' }}>
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '2.5rem', fontWeight: 300, fontStyle: 'italic', color: '#5a3e38' }}>
          Ilona &amp; Alex — Fotogalerie
        </h1>
        <p style={{ color: '#9e7b72', marginTop: '0.4rem' }}>
          {loading ? 'Wird geladen…' : `${gaeste.length} Einsendung${gaeste.length !== 1 ? 'en' : ''}`}
        </p>
      </div>

      {loading && <p style={{ textAlign: 'center', color: '#9e7b72' }}>Einen Moment…</p>}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {gaeste.map(g => (
          <div key={g.id} style={{
            background: 'rgba(255,252,249,0.95)',
            borderRadius: '1.25rem',
            padding: '1.5rem',
            boxShadow: '0 4px 24px rgba(160,100,80,0.1)',
            border: '1px solid rgba(210,175,160,0.25)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
              <div>
                <div style={{ fontSize: '1.25rem', fontFamily: 'Cormorant Garamond, serif', fontStyle: 'italic', color: '#5a3e38', fontWeight: 400 }}>
                  {g.name}
                </div>
                <div style={{ fontSize: '0.8rem', color: '#b89080', marginTop: '0.2rem', letterSpacing: '0.08em' }}>
                  Geburtstag: {formatDate(g.geburtstag)}
                </div>
              </div>
              <div style={{ fontSize: '0.75rem', color: '#c0a090', textAlign: 'right' }}>
                Hochgeladen am<br />{formatTimestamp(g.eingereicht_am)}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: '0.5rem' }}>
              {g.foto_urls.map((url, i) => (
                <img
                  key={i}
                  src={url}
                  alt={`Foto ${i + 1} von ${g.name}`}
                  onClick={() => setLightbox(url)}
                  style={{
                    width: '100%',
                    aspectRatio: '1',
                    objectFit: 'cover',
                    borderRadius: '0.6rem',
                    border: '2px solid #e8d5cc',
                    cursor: 'pointer',
                    transition: 'transform 0.2s',
                  }}
                  onMouseOver={e => (e.currentTarget.style.transform = 'scale(1.04)')}
                  onMouseOut={e => (e.currentTarget.style.transform = 'scale(1)')}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Lightbox */}
      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          style={{
            position: 'fixed', inset: 0, zIndex: 999,
            background: 'rgba(30,20,18,0.88)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'zoom-out',
          }}
        >
          <img
            src={lightbox}
            alt="Vollbild"
            style={{ maxWidth: '90vw', maxHeight: '90vh', borderRadius: '1rem', boxShadow: '0 8px 48px rgba(0,0,0,0.5)' }}
          />
        </div>
      )}
    </main>
  )
}
