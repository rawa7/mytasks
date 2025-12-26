import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'MyTasks - Task Management',
  description: 'Multi-user task management with time tracking',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>{children}</body>
    </html>
  )
}

