import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'DeepFocus Lab',
  description: 'Focus session and task management for knowledge workers',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
