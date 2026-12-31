import type { ReactNode } from 'react'

export const metadata = { title: 'Kotak Kota' }

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id">
      <body style={{ margin: 0, background: '#8fd3ff' }}>{children}</body>
    </html>
  )
}
