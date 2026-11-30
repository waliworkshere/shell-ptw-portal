import type { Metadata } from 'next';
import { Space_Grotesk, Inter, IBM_Plex_Mono, IBM_Plex_Sans_Arabic } from 'next/font/google';
import './globals.css';
import { StoreProvider } from '@/lib/store';
import { ProctorProvider } from '@/components/proctor';
import { LangRuntime } from '@/components/i18n';
import { Analytics } from '@vercel/analytics/next';
import Script from 'next/script';

const display = Space_Grotesk({ subsets: ['latin'], variable: '--font-display', weight: ['500', '600', '700'] });
const body = Inter({ subsets: ['latin'], variable: '--font-body', weight: ['400', '500', '600'] });
const arabic = IBM_Plex_Sans_Arabic({ subsets: ['arabic'], variable: '--font-arabic', weight: ['400', '500', '600', '700'] });
const mono = IBM_Plex_Mono({ subsets: ['latin'], variable: '--font-mono', weight: ['400', '500', '600'] });

export const metadata: Metadata = {
  title: 'Gemsafety — Permit to Work & Competence',
  description: 'Permit to Work, training, Safety Passport and HSSE reporting for Shell retail stations in Oman (Artelia).',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable} ${arabic.variable}`}>
      <body className="font-sans">
        <StoreProvider>
          <ProctorProvider>{children}</ProctorProvider>
          <LangRuntime />
        </StoreProvider>
        <Analytics />
        {/* FCW Client Services marker: inert for visitors, only active inside the FCW client portal */}
        <Script src="https://fcw-client-services.vercel.app/fcw-widget.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
