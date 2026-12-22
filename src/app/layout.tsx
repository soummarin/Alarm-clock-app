import type { Metadata, Viewport } from 'next';
import './globals.css';
import { AppProvider } from '@/context/AppProvider';
import { BottomNav } from '@/components/ui/BottomNav';

export const metadata: Metadata = {
  title: 'RiseUp | Mobile Alarm',
  description: 'A modern, completely free alarm clock designed to help you actually get out of bed.',
  manifest: '/manifest.json',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: '#4F46E5',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <div className="app-container">
          <AppProvider>
            <main className="main-content">
              {children}
            </main>
            <BottomNav />
          </AppProvider>
        </div>
      </body>
    </html>
  );
}
