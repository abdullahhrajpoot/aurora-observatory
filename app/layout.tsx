import type { Metadata } from 'next';
import './globals.css';
import Navigation from '@/components/Navigation';

export const metadata: Metadata = {
  title: 'Aurora Observatory — Geomagnetic Storm Registry',
  description: 'Scientific tracking of geomagnetic storms and aurora borealis events',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="scanlines" />
        <Navigation />
        <div className="page-wrapper" style={{ paddingTop: 60 }}>
          {children}
        </div>
      </body>
    </html>
  );
}
