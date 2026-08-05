import { Space_Grotesk, Inter, Sora } from 'next/font/google';
import ClientLayoutWrapper from '@/components/ClientLayoutWrapper';
import '@/app/globals.css';
import { BRAND_NAME, BRAND_DESCRIPTION } from '@/constants';
import { headers } from 'next/headers';
import prisma from '@/lib/prisma';
import UnderConstruction from '@/components/UnderConstruction';

export const metadata = {
  metadataBase: new URL('https://veerlogistics.com'),
  title: {
    default: `${BRAND_NAME} | Premium Global Logistics`,
    template: `%s | ${BRAND_NAME}`
  },
  description: BRAND_DESCRIPTION,
  keywords: ["international courier", "cargo services", "express cargo", "Ahmedabad courier", "door pickup", "medicine delivery", "student courier", "global shipping", "FedEx partner", "DHL partner"],
  authors: [{ name: "VEER International Team" }],
  openGraph: {
    title: `${BRAND_NAME} | Premium Global Logistics`,
    description: BRAND_DESCRIPTION,
    url: 'https://veerlogistics.com',
    siteName: BRAND_NAME,
    locale: 'en_US',
    type: 'website',
    images: [
      {
        url: 'https://veerlogistics.com/veer-international-logo.png',
        width: 1200,
        height: 630,
        alt: `${BRAND_NAME} Logo`
      }
    ]
  },
  twitter: {
    card: 'summary_large_image',
    title: `${BRAND_NAME} | Premium Global Logistics`,
    description: BRAND_DESCRIPTION,
    images: ['https://veerlogistics.com/veer-international-logo.png']
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default async function RootLayout({ children }) {
  const headersList = await headers();
  const pathname = headersList.get('x-pathname') || '';
  const isAdmin = pathname.startsWith('/veeradmin') || pathname.startsWith('/api');

  let websiteLive = true;
  if (!isAdmin) {
    try {
      if (prisma.siteSetting) {
        const liveSetting = await prisma.siteSetting.findUnique({
          where: { key: 'website_live' }
        });
        if (liveSetting) {
          websiteLive = liveSetting.value === 'true';
        }
      } else {
        console.warn("Prisma client is missing 'siteSetting' model. Defaulting website to Live.");
      }
    } catch (error) {
      console.error("Error reading site settings:", error);
    }
  }

  // Structured Schema.org data for local logistics business
  const schemaMarkup = {
    "@context": "https://schema.org",
    "@type": "LogisticsBusiness",
    "name": BRAND_NAME,
    "image": "https://veerlogistics.com/veer-international-logo.png",
    "@id": "https://veerlogistics.com/#organization",
    "url": "https://veerlogistics.com",
    "telephone": "+917600762570",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "SHOP NO 28 HAREKRISHNA SOPING CENTER NEAR SHIVAJI CHOWK, NAVA NARODA",
      "addressLocality": "Ahmedabad",
      "addressRegion": "Gujarat",
      "postalCode": "382330",
      "addressCountry": "IN"
    },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": 23.085,
      "longitude": 72.673
    },
    "openingHoursSpecification": {
      "@type": "OpeningHoursSpecification",
      "dayOfWeek": [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday"
      ],
      "opens": "09:00",
      "closes": "20:00"
    },
    "sameAs": [
      "https://www.instagram.com/veer_international_courier?igsh=MWprd2gwZ3F0Y3NsaQ=="
    ]
  };

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaMarkup) }}
        />
      </head>
      <body className="antialiased overflow-x-hidden" suppressHydrationWarning>
        {websiteLive ? (
          <ClientLayoutWrapper>
            {children}
          </ClientLayoutWrapper>
        ) : (
          <UnderConstruction />
        )}
      </body>
    </html>
  );
}
