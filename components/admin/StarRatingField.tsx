'use client'

import { useField } from '@payloadcms/ui'
import { Star } from 'lucide-react'

export function StarRatingField({ path, readOnly }: { path: string; readOnly?: boolean }) {
  const { value, setValue } = useField<number>({ path })
  const rating = Number(value) || 0
  return (
    <div role="radiogroup" aria-label="Testimonial rating" style={{ display: 'flex', gap: 8 }}>
      {[1, 2, 3, 4, 5].map((star) => (
        <button key={star} type="button" role="radio" aria-checked={rating === star} aria-label={`${star} ${star === 1 ? 'star' : 'stars'}`} disabled={readOnly} onClick={() => setValue(rating === star ? 0 : star)} style={{ border: 0, padding: 2, background: 'transparent', color: star <= rating ? '#facc15' : '#9ca3af', cursor: readOnly ? 'default' : 'pointer' }}>
          <Star size={28} fill={star <= rating ? 'currentColor' : 'none'} />
        </button>
      ))}
      <span aria-live="polite" style={{ alignSelf: 'center', marginLeft: 8 }}>{rating ? `${rating} / 5` : 'Select a rating'}</span>
    </div>
  )
}
