import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'intoview • note',
  description: 'Quick visual notes with camera, captions, and film strip metadata.'
}

export default function RootLayout({children}:{children:React.ReactNode}){
  return (
    <html lang="en">
      <body className="min-h-screen bg-bg text-fg">
        {children}
      </body>
    </html>
  )
}
