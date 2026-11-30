// src/app/layout.tsx
import type { Metadata, Viewport } from 'next';
import './globals.css';
import { AppearanceProvider } from '@/contexts/AppearanceContext';
import { LanguageProvider } from '@/contexts/LanguageContext';

export const metadata: Metadata = {
  title: 'Saathi – Your voice companion',
  description: 'Voice-first companion app for elderly people in India. Speak, don\'t type.',
  manifest: '/manifest.json',
  icons: {
    icon: '/icon-192.png',
    apple: '/icon-192.png',
  },
  appleWebApp: { capable: true, statusBarStyle: 'default', title: 'Saathi' },
  other: {
    google: 'notranslate',
    'mobile-web-app-capable': 'yes',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#FBF7F1',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="hi" translate="no" className="notranslate" suppressHydrationWarning>
      <head>
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="google" content="notranslate" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Nunito:wght@600;700;800;900&family=Inter:wght@400;500;600&family=Noto+Sans+Devanagari:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body suppressHydrationWarning>
        <AppearanceProvider>
          <LanguageProvider>
            {children}
          </LanguageProvider>
        </AppearanceProvider>
      </body>
    </html>
  );
}
