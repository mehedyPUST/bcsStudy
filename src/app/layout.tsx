import type { Metadata, Viewport } from 'next';
import React from 'react';
import { OfflineIndicator } from '@/src/components/OfflineIndicator';
import { PWARegister } from '@/src/components/PWARegister';
import { ThemeProvider } from '@/src/contexts/ThemeContext';
import './globals.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#059669',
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

const THEME_INIT_SCRIPT = `(() => {
  try {
    var saved = localStorage.getItem('bcs-theme');
    if (saved === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.style.colorScheme = 'dark';
    }
  } catch (e) {}
})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;700&family=Hind+Siliguri:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&family=Noto+Serif+Bengali:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#F8FAFC] text-slate-900 dark:bg-[#001E2B] dark:text-[#E8EDEB] antialiased selection:bg-emerald-100 selection:text-emerald-900 dark:selection:bg-[#00ED64] dark:selection:text-[#001E2B]">
        <ThemeProvider>
          <PWARegister />
          {children}
          <OfflineIndicator />
        </ThemeProvider>
      </body>
    </html>
  );
}
