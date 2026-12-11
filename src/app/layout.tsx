import type { Metadata, Viewport } from 'next';
import React from 'react';
import { OfflineIndicator } from '@/src/components/OfflineIndicator';
import { PWARegister } from '@/src/components/PWARegister';
import { AiProviderProvider } from '@/src/contexts/AiProviderContext';
import { ThemeProvider } from '@/src/contexts/ThemeContext';
import './globals.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#059669' },
    { media: '(prefers-color-scheme: dark)', color: '#090D16' },
  ],
};

export const metadata: Metadata = {
  title: 'Job Assistant — BCS, PSC & Career Preparation Workspace',
  description:
    'Job Assistant: personal BCS, PSC Non-Cadre, and competitive government job preparation workspace with syllabus tracking, MCQ practice, negative-marked model tests, and study logs.',
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Job Assistant',
  },
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  openGraph: {
    title: 'Job Assistant — BCS, PSC & Career Preparation Workspace',
    description:
      'Job Assistant: personal BCS, PSC Non-Cadre, and competitive government job preparation workspace with syllabus tracking, MCQ practice, negative-marked model tests, and study logs.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preload" href="/fonts/balooda2.ttf" as="font" type="font/ttf" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Hind+Siliguri:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&family=Noto+Sans+Bengali:wght@400;500;600;700&family=Noto+Serif+Bengali:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[var(--bg-canvas)] text-[var(--ink-primary)] antialiased selection:bg-[var(--accent-soft)] selection:text-[var(--ink-primary)]">
        <ThemeProvider>
          <AiProviderProvider>
            <PWARegister />
            {children}
            <OfflineIndicator />
          </AiProviderProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
