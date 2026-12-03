import { Quote, Star } from 'lucide-react'

export type TestimonialItem = { id: string | number; name: string; content: string; rating: number }

export function HomeTestimonials({ testimonials }: { testimonials: TestimonialItem[] }) {
  if (!testimonials.length) return null
  const cards = (duplicate = false) => testimonials.map((item) => <article className="testimonial-card" key={`${duplicate ? 'duplicate-' : ''}${item.id}`}>
    <div className="testimonial-card-top"><Quote size={28} /><div className="testimonial-stars" aria-label={`${item.rating} out of 5 stars`}>{Array.from({ length: 5 }, (_, i) => <Star key={i} size={17} fill={i < item.rating ? 'currentColor' : 'none'} />)}</div></div>
    <p className="testimonial-content">“{item.content}”</p><div className="testimonial-author"><span className="testimonial-avatar">{item.name.trim().charAt(0).toUpperCase()}</span><strong>{item.name}</strong><span className="testimonial-verified">CLIENT</span></div>
  </article>)
  return (
    <section className="home-testimonials section-pad" aria-labelledby="testimonials-title">
      <div className="container">
        <div className="home-section-heading testimonial-heading" data-reveal>
          <div><div className="mars-eyebrow"><span className="eyebrow-beacon" /><span>CLIENT TRANSMISSIONS</span></div><h2 className="section-title" id="testimonials-title">Trusted by teams.<br /><span className="text-mars">Proven in orbit.</span></h2></div>
          <p className="section-subtitle">Real words from people we’ve had the privilege to work with.</p>
        </div>
        <div className="testimonial-marquee" aria-label="Client testimonials, scrolling marquee">
          <div className="testimonial-marquee-track">
            <div className="testimonial-marquee-group">{cards()}</div>
            <div className="testimonial-marquee-group" aria-hidden="true">{cards(true)}</div>
          </div>
        </div>
      </div>
    </section>
  )
}
