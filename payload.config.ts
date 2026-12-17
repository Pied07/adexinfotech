import { postgresAdapter } from '@payloadcms/db-postgres'
import { EXPERIMENTAL_TableFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import { buildConfig } from 'payload'
import { cloudinaryStorage } from 'payload-storage-cloudinary'
import { setDefaultResultOrder } from 'node:dns'
import { setDefaultAutoSelectFamily } from 'node:net'
import { Services } from './payload/collections/Services.ts'
import { Posts } from './payload/collections/Posts.ts'
import { Inquiries } from './payload/collections/Inquiries.ts'
import { Testimonials } from './payload/collections/Testimonials.ts'
import { Media } from './payload/collections/Media.ts'
import { Users } from './payload/collections/Users.ts'
import { Careers } from './payload/collections/Careers.ts'
import { CareerApplications } from './payload/collections/CareerApplications.ts'
import { SiteSettings } from './payload/globals/SiteSettings.ts'

// Configure the PostgreSQL client before Payload initializes its connection pool.
setDefaultResultOrder('ipv4first')
setDefaultAutoSelectFamily(false)

const databaseConnectionString = (() => {
  const value = process.env.DATABASE_URI || ''
  try {
    const uri = new URL(value)
    // Keep pg's current secure behavior explicit and avoid its legacy-mode warning.
    if (uri.searchParams.get('sslmode') === 'require') {
      uri.searchParams.set('sslmode', 'verify-full')
    }
    return uri.toString()
  } catch {
    return value
  }
})()

export default buildConfig({
  admin: { user: 'users', importMap: { baseDir: process.cwd() } },
  collections: [Users, Services, Posts, Inquiries, Testimonials, Media, Careers, CareerApplications],
  globals: [SiteSettings],
  plugins: process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET
    ? [cloudinaryStorage({
        cloudConfig: {
          cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
          api_key: process.env.CLOUDINARY_API_KEY,
          api_secret: process.env.CLOUDINARY_API_SECRET,
        },
        collections: {
          media: {
            folder: 'adex-infotech',
            transformations: { default: { quality: 'auto', fetch_format: 'auto' }, preserveOriginal: true },
          },
        },
      })]
    : [],
  editor: lexicalEditor({ features: ({ defaultFeatures }) => [...defaultFeatures, EXPERIMENTAL_TableFeature()] }),
  secret: process.env.PAYLOAD_SECRET!,
  db: postgresAdapter({
    pool: {
      connectionString: databaseConnectionString,
      connectionTimeoutMillis: 10_000,
      keepAlive: true,
      max: 5,
    },
    // Never prompt for an interactive schema push inside a web request. This
    // also prevents data-loss schema changes from being applied at runtime.
    push: false,
  }),
  typescript: { outputFile: 'payload-types.ts' },
})

