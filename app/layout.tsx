import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { Providers } from './providers'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Wallet Mind Map Analyzer | Tatum MCP Hackathon',
  description: 'Visualize wallet token activity through AI-powered blockchain analysis using Tatum MCP',
  keywords: ['blockchain', 'wallet', 'analytics', 'visualization', 'tatum', 'mcp'],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} gradient-bg min-h-screen`}>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  )
}
