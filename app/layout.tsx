import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Coy',
  description: 'Double-blind crush matching and discovery.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-[#f2ede7] text-[#181615] min-h-[100dvh] antialiased flex flex-col items-center justify-center selection:bg-[#ff385c] selection:text-white">
        {children}
      </body>
    </html>
  );
}
