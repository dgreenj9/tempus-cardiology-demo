import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Tempus Next Cardiology — EMG Care Gap Platform',
  description: 'AI-Powered Care Gap Acceleration for Example Medical Group',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
