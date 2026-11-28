import type { MetadataRoute } from 'next'
import { getPosts, getServices, getSettings } from '@/lib/cms'
import { serviceSlug, starterServices } from '@/lib/starter-services'

const siteUrl = 'https://www.marsment.com'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [settings, cmsServices, posts] = await Promise.all([getSettings(), getServices(), getPosts()])
  const staticLastModified = settings?.updatedAt ? new Date(settings.updatedAt) : undefined
  const services = cmsServices.length
    ? cmsServices
    : starterServices.map((service) => ({ ...service, slug: serviceSlug(service.title) }))

  const staticPages: Array<{ path: string; priority: number }> = [
    { path: '', priority: 1 },
    { path: 'services', priority: 0.8 },
    { path: 'about', priority: 0.8 },
    { path: 'insights', priority: 0.8 },
    { path: 'contact', priority: 0.8 },
    { path: 'privacy-policy', priority: 0.8 },
    { path: 'terms', priority: 0.8 },
  ]

  return [
    ...staticPages.map(({ path, priority }) => ({
      url: path ? `${siteUrl}/${path}` : `${siteUrl}/`,
      lastModified: staticLastModified,
      priority,
    })),
    ...services
      .filter((service) => service.slug)
      .map((service) => ({
        url: `${siteUrl}/services/${service.slug}`,
        lastModified: 'updatedAt' in service && service.updatedAt ? new Date(service.updatedAt) : undefined,
        priority: 0.8,
      })),
    ...posts
      .filter((post) => post.slug)
      .map((post) => ({
        url: `${siteUrl}/insight/${post.slug}`,
        lastModified: post.updatedAt ? new Date(post.updatedAt) : post.publishedAt ? new Date(post.publishedAt) : undefined,
        priority: 0.64,
      })),
  ]
}
