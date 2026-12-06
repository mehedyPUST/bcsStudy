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
  themeColor: '#2C684C',
};

export const metadata: Metadata = {
  title: 'BCS Prep Desk — Personal BCS Preparation Workspace',
  description:
    'Personal Bangladesh Civil Service (BCS) preparation workspace with syllabus tracking, MCQ practice, negative-marked model tests, revision notes, and study logs.',
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'BCS Prep Desk',
  },
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  openGraph: {
    title: 'BCS Prep Desk — Personal BCS Preparation Workspace',
    description:
      'Personal Bangladesh Civil Service (BCS) preparation workspace with syllabus tracking, MCQ practice, negative-marked model tests, revision notes, and study logs.',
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
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;700&family=Hind+Siliguri:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&family=Noto+Serif+Bengali:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#E1E3DA] text-[#242B26] dark:bg-[#121C20] dark:text-[#D5DFDA] antialiased selection:bg-[#D5E4D8] selection:text-[#1E2B23] dark:selection:bg-[#2A5344] dark:selection:text-[#E2ECE7]">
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
