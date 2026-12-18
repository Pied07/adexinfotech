
import type { MetadataRoute } from 'next'

import {
  getPosts,
  getServices,
  getSettings,
  getCareers,
} from '@/lib/cms'

import {
  serviceSlug,
  starterServices,
} from '@/lib/starter-services'

const siteUrl = 'https://www.marsment.com'

export const dynamic = 'force-dynamic'

type SitemapEntry = MetadataRoute.Sitemap[number]

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [settings, cmsServices, posts, careers] = await Promise.all([
    getSettings(),
    getServices(),
    getPosts(),
    getCareers(),
  ])

  const staticLastModified = settings?.updatedAt
    ? new Date(settings.updatedAt)
    : undefined

  // Services fallback
  const services = cmsServices.length
    ? cmsServices
    : starterServices.map((service) => ({
        ...service,
        slug: serviceSlug(service.title),
      }))

  // Static public pages
  const staticPages: SitemapEntry[] = [
    {
      url: `${siteUrl}/`,
      lastModified: staticLastModified,
      priority: 1,
    },
    {
      url: `${siteUrl}/services`,
      lastModified: staticLastModified,
      priority: 0.8,
    },
    {
      url: `${siteUrl}/about`,
      lastModified: staticLastModified,
      priority: 0.8,
    },
    {
      url: `${siteUrl}/insights`,
      lastModified: staticLastModified,
      priority: 0.8,
    },
    {
      url: `${siteUrl}/contact`,
      lastModified: staticLastModified,
      priority: 0.8,
    },
    {
      url: `${siteUrl}/careers`,
      lastModified: staticLastModified,
      priority: 0.8,
    },
    {
      url: `${siteUrl}/privacy-policy`,
      lastModified: staticLastModified,
      priority: 0.5,
    },
    {
      url: `${siteUrl}/terms`,
      lastModified: staticLastModified,
      priority: 0.5,
    },
  ]

  // Dynamic service detail pages
  const servicePages: SitemapEntry[] = services
    .filter((service) => service.slug)
    .map((service) => ({
      url: `${siteUrl}/services/${service.slug}`,
      lastModified:
        'updatedAt' in service && service.updatedAt
          ? new Date(service.updatedAt)
          : undefined,
      priority: 0.8,
    }))

  // Dynamic insight detail pages
  const insightPages: SitemapEntry[] = posts
    .filter((post) => post.slug)
    .map((post) => ({
      url: `${siteUrl}/insight/${post.slug}`,
      lastModified: post.updatedAt
        ? new Date(post.updatedAt)
        : post.publishedAt
          ? new Date(post.publishedAt)
          : undefined,
      priority: 0.64,
    }))

  // Dynamic career detail pages
  const careerPages: SitemapEntry[] = careers
    .filter(
      (career) =>
        career.slug &&
        career._status === 'published' &&
        career.publicationStatus === 'published'
    )
    .map((career) => ({
      url: `${siteUrl}/careers/${career.slug}`,
      lastModified: career.updatedAt
        ? new Date(career.updatedAt)
        : undefined,
      priority: 0.7,
    }))

  // Combine all sitemap entries
  const allPages: SitemapEntry[] = [
    ...staticPages,
    ...servicePages,
    ...insightPages,
    ...careerPages,
  ]

  // Remove duplicate URLs
  const uniquePages = Array.from(
    new Map(
      allPages.map((page) => [page.url, page])
    ).values()
  )

  return uniquePages
}
