import type { Metadata } from 'next'
import { getSettings, mediaURL } from '@/lib/cms'
import { SiteShell } from '@/components/SiteShell'
import './globals.css'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings()
  const businessName = settings?.businessName || process.env.NEXT_PUBLIC_BUSINESS_NAME || 'MARSMENT'
  return {
    verification: { google: 'Kmkow3XP_Ie3d1b8wMY73beKye392ESV65ayF3_5brw' },
    metadataBase: new URL(process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'),
    title: { default: settings?.seoTitle || businessName, template: `%s | ${businessName}` },
    description: settings?.seoDescription || settings?.tagline || 'Digital strategy, creative and technology for ambitious brands.',
    icons: { icon: mediaURL(settings?.logoIcon) || mediaURL(settings?.logo) || '/icon.svg' },
  }
}

const organizationJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Marsment',
  alternateName: 'Marsment Digital Marketing and Web Development Agency',
  url: 'https://www.marsment.com/',
  logo: 'https://res.cloudinary.com/dcdpw1kt/image/upload/f_auto,q_auto/v1795635311/adex-infotech/byzwgjzxqspepebjr8pr.png?_a=BAMAAAUu0',
  contactPoint: {
    '@type': 'ContactPoint',
    telephone: '9733413928',
    contactType: 'customer service',
    areaServed: 'IN',
    availableLanguage: ['en', 'Bengali', 'Hindi'],
  },
  sameAs: [
    'https://www.facebook.com/MarsmentCompany/',
    'https://www.instagram.com/marsment2026',
    'https://www.youtube.com/@Marsment-b6x',
    'https://www.marsment.com/',
  ],
}

const breadcrumbJsonLd = {
  '@context': 'https://schema.org/',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.marsment.com/' },
    { '@type': 'ListItem', position: 2, name: 'Services', item: 'https://www.marsment.com/services' },
    { '@type': 'ListItem', position: 3, name: 'About', item: 'https://www.marsment.com/about' },
    { '@type': 'ListItem', position: 4, name: 'Insights', item: 'https://www.marsment.com/insights' },
    { '@type': 'ListItem', position: 5, name: 'Contact', item: 'https://www.marsment.com/contact' },
    { '@type': 'ListItem', position: 6, name: 'Graphic Design', item: 'https://www.marsment.com/services/graphic-design' },
    { '@type': 'ListItem', position: 7, name: 'Video Editing', item: 'https://www.marsment.com/services/video-editing' },
    { '@type': 'ListItem', position: 8, name: 'Website Development', item: 'https://www.marsment.com/services/website-development' },
    { '@type': 'ListItem', position: 9, name: 'AI & Machine Learning Solutions', item: 'https://www.marsment.com/services/ai--machine-learning-solutions' },
    { '@type': 'ListItem', position: 10, name: 'SaaS', item: 'https://www.marsment.com/services/saas' },
    { '@type': 'ListItem', position: 11, name: 'SEO and GEO', item: 'https://www.marsment.com/services/seo-and-geo' },
    { '@type': 'ListItem', position: 12, name: 'WordPress and SEO', item: 'https://www.marsment.com/services/wordpress-and-seo' },
    { '@type': 'ListItem', position: 13, name: 'Digital Marketing', item: 'https://www.marsment.com/services/digital-marketing' },
    { '@type': 'ListItem', position: 14, name: 'Social Media', item: 'https://www.marsment.com/services/social-media' },
    { '@type': 'ListItem', position: 15, name: 'GMB', item: 'https://www.marsment.com/services/gmb' },
    { '@type': 'ListItem', position: 16, name: 'WhatsApp Marketing', item: 'https://www.marsment.com/services/whatsapp-marketing' },
    { '@type': 'ListItem', position: 17, name: 'Email Marketing', item: 'https://www.marsment.com/services/email-marketing' },
    { '@type': 'ListItem', position: 18, name: 'Google Ads', item: 'https://www.marsment.com/services/google-ads' },
    { '@type': 'ListItem', position: 19, name: 'Google Listing', item: 'https://www.marsment.com/services/google-listing' },
    { '@type': 'ListItem', position: 20, name: 'Lead Generation', item: 'https://www.marsment.com/services/lead-generation' },
  ],
}

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    // This layout owns the <html>/<body> for all (site) routes.
    // The root app/layout.tsx is a passthrough so it doesn't conflict with
    // the Payload admin's own <html>/<body> in app/(payload)/layout.tsx.
    <html lang="en">
      <head>
        <script async src="https://www.googletagmanager.com/gtm.js?id=GTM-KHSN5ZNC" />
        <script
          dangerouslySetInnerHTML={{
            __html: "window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date());",
          }}
        />
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1949448212233509"
          crossOrigin="anonymous"
        />
      </head>
      <body style={{ margin: 0, padding: 0 }}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd).replace(/</g, '\\u003c') }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, '\\u003c') }}
        />
        <script async src="https://www.googletagmanager.com/gtm.js?id=GTM-W6MHTBNS" />
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  )
}
