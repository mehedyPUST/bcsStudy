import type { Metadata, Viewport } from 'next';
import React from 'react';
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
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'BCS Prep Desk',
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
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;700&family=Hind+Siliguri:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#F8FAFC] text-slate-900 antialiased selection:bg-emerald-100 selection:text-emerald-900">
        {children}
      </body>
    </html>
  );
}
