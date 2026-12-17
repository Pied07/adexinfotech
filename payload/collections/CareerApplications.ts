import type { CollectionConfig } from 'payload'

export const CareerApplications: CollectionConfig = {
  slug: 'career-applications',
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'email', 'jobTitle', 'createdAt'] },
  access: { create: () => false, read: ({ req }) => Boolean(req.user), update: ({ req }) => Boolean(req.user), delete: ({ req }) => Boolean(req.user) },
  fields: [
    { name: 'name', type: 'text', required: true }, { name: 'email', type: 'email', required: true },
    { name: 'jobTitle', type: 'text', required: true }, { name: 'jobSlug', type: 'text', required: true },
    { name: 'highestQualification', type: 'text', required: true }, { name: 'noticePeriod', type: 'text', required: true },
    { name: 'experience', type: 'text', required: true }, { name: 'location', type: 'text', required: true },
    { name: 'coverLetter', type: 'textarea' },
  ],
}
