import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Culture Rooftop Bar & Kitchen | Yelahanka, Bengaluru',
  description: 'Experience unparalleled dining and scenic rooftop views in the heart of Yelahanka. Delicious food, expertly crafted cocktails, and a luxury midnight atmosphere.',
  keywords: 'Culture Rooftop, Bar, Kitchen, Yelahanka, Bengaluru, Rooftop Dining, Cocktails, Restaurant',
  authors: [{ name: 'Culture Rooftop' }],
  openGraph: {
    title: 'Culture Rooftop Bar & Kitchen',
    description: 'Experience unparalleled dining and scenic rooftop views in the heart of Yelahanka.',
    url: 'https://culturerooftop.in',
    siteName: 'Culture Rooftop Bar & Kitchen',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Culture Rooftop Bar & Kitchen',
      },
    ],
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Culture Rooftop Bar & Kitchen',
    description: 'Experience unparalleled dining and scenic rooftop views in the heart of Yelahanka.',
    images: ['/og-image.jpg'],
  },
};

import Navbar from '@/components/navigation/Navbar';
import Footer from '@/components/layout/Footer';
import WhatsAppFab from '@/components/ui/WhatsAppFab';
import { AuthProvider } from '@/context/AuthContext';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=0" />
      </head>
      <body suppressHydrationWarning>
        <AuthProvider>
          <Navbar />
          <main>{children}</main>
          <Footer />
          <WhatsAppFab />
        </AuthProvider>
      </body>
    </html>
  );
}
