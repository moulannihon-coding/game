import type { ReactNode } from 'react'

export const metadata = { title: 'Kotak Kota' }
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', userScalable: false }

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id">
      <body style={{ margin: 0, background: '#8fd3ff' }}>{children}</body>
    </html>
  )
}
