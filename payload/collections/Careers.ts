import { slugField, type CollectionConfig } from 'payload'

export const Careers: CollectionConfig = {
  slug: 'careers',
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'publicationStatus', 'locationType', 'employmentType', '_status', 'updatedAt'] },
  access: { read: ({ req }) => req.user ? true : { and: [{ _status: { equals: 'published' } }, { publicationStatus: { equals: 'published' } }] } },
  versions: { drafts: true },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'publicationStatus', label: 'Status', type: 'select', required: true, defaultValue: 'published', options: [{ label: 'Published', value: 'published' }, { label: 'Unpublished', value: 'unpublished' }], admin: { position: 'sidebar' } },
    slugField({ useAsSlug: 'title' }),
    { name: 'description', type: 'richText', admin: { description: 'Write the full role description with formatted headings, paragraphs, and lists.' } },
    { name: 'locationType', type: 'select', options: [{ label: 'Remote', value: 'remote' }, { label: 'Hybrid', value: 'hybrid' }, { label: 'Office', value: 'office' }] },
    { name: 'employmentType', type: 'select', options: [{ label: 'Permanent', value: 'permanent' }, { label: 'Contract', value: 'contract' }] },
    { name: 'experience', type: 'text', admin: { description: 'For example: 2–4 years or Entry level' } },
    { name: 'opportunityType', type: 'select', options: [{ label: 'Full time', value: 'full-time' }, { label: 'Internship', value: 'internship' }] },
    { name: 'salary', type: 'text' },
    { name: 'commission', type: 'text' },
  ],
}
