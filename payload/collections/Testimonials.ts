import type { CollectionConfig } from 'payload'

export const Testimonials: CollectionConfig = {
  slug: 'testimonials',
  admin: { useAsTitle: 'name', defaultColumns: ['name', 'rating', 'createdAt'] },
  access: { read: () => true },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'content', type: 'textarea', required: true },
    {
      name: 'rating', type: 'number', required: true, min: 1, max: 5, defaultValue: 0,
      admin: { components: { Field: '@/components/admin/StarRatingField#StarRatingField' }, description: 'Click a star to set the rating. Click it again to clear.' },
    },
    { name: 'featured', type: 'checkbox', defaultValue: true, admin: { description: 'Show this testimonial on the homepage.' } },
  ],
}
