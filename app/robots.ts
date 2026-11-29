import { MetadataRoute } from 'next'
import { siteUrl } from '@/lib/site'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: ['*', 'Mediapartners-Google', 'Google-Display-Ads-Bot'],
      disallow: [
        '/admin',
        '/dashboard',
        '/api/',
        '/login',
        '/signup',
        '/forgot-password',
        '/auth',
      ],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  }
}
