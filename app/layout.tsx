import type { Metadata, Viewport } from 'next'
import { IBM_Plex_Mono, Space_Grotesk } from 'next/font/google'
import type { ReactNode } from 'react'
import { meta, person } from '@/lib/content'
import './globals.css'

const grotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-grotesk' })
const plex = IBM_Plex_Mono({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-plex' })

export const metadata: Metadata = {
  metadataBase: new URL(person.url),
  title: meta.title,
  description: meta.description,
  alternates: { canonical: '/' },
  openGraph: { type: 'profile', url: '/', title: meta.title, description: meta.social },
}

export const viewport: Viewport = { themeColor: '#f7f6ef' }

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${grotesk.variable} ${plex.variable}`}>
      <body className="font-sans">{children}</body>
    </html>
  )
}
