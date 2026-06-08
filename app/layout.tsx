import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Hochzeit Ilona & Alex 💍',
  description: 'Teile deine Fotos von unserer Hochzeit!',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de">
      <body>{children}</body>
    </html>
  )
}
