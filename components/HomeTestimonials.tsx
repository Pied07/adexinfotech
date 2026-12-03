'use client'

import { useRef } from 'react'
import { ArrowLeft, ArrowRight, Quote, Star } from 'lucide-react'

export type TestimonialItem = { id: string | number; name: string; content: string; rating: number }

export function HomeTestimonials({ testimonials }: { testimonials: TestimonialItem[] }) {
  const track = useRef<HTMLDivElement>(null)
  if (!testimonials.length) return null
  const move = (direction: number) => {
    const card = track.current?.querySelector<HTMLElement>('.testimonial-card')
    if (card) track.current?.scrollBy({ left: direction * (card.offsetWidth + 20), behavior: 'smooth' })
  }
  return (
    <section className="home-testimonials section-pad" aria-labelledby="testimonials-title">
      <div className="container">
        <div className="home-section-heading testimonial-heading" data-reveal>
          <div><div className="mars-eyebrow"><span className="eyebrow-beacon" /><span>CLIENT TRANSMISSIONS</span></div><h2 className="section-title" id="testimonials-title">Trusted by teams.<br /><span className="text-mars">Proven in orbit.</span></h2></div>
          <div className="testimonial-controls"><p className="section-subtitle">Real words from people we’ve had the privilege to work with.</p><div className="testimonial-arrows"><button type="button" aria-label="Previous testimonials" onClick={() => move(-1)}><ArrowLeft size={18} /></button><button type="button" aria-label="Next testimonials" onClick={() => move(1)}><ArrowRight size={18} /></button></div></div>
        </div>
        <div className="testimonial-track" ref={track} aria-label="Testimonials" tabIndex={0}>
          {testimonials.map((item) => <article className="testimonial-card" key={item.id}>
            <div className="testimonial-card-top"><Quote size={28} /><div className="testimonial-stars" aria-label={`${item.rating} out of 5 stars`}>{Array.from({ length: 5 }, (_, i) => <Star key={i} size={17} fill={i < item.rating ? 'currentColor' : 'none'} />)}</div></div>
            <p className="testimonial-content">“{item.content}”</p><div className="testimonial-author"><span className="testimonial-avatar">{item.name.trim().charAt(0).toUpperCase()}</span><strong>{item.name}</strong><span className="testimonial-verified">CLIENT</span></div>
          </article>)}
        </div>
      </div>
    </section>
  )
}
