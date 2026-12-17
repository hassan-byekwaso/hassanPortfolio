import { Quote } from 'lucide-react'

export default function TestimonialsSection({ testimonials, lang }) {
  const approvedTestimonials = testimonials.filter((testimonial) => (
    testimonial.status === 'approved'
    && testimonial.approvedForPublicUse === true
    && testimonial.name?.trim()
    && testimonial.quote?.trim()
  ))

  if (!approvedTestimonials.length) return null

  const copy = lang === 'fr'
    ? {
        eyebrow: 'Témoignages clients',
        title: 'Ils nous ont fait confiance',
        description: 'Des retours partagés avec l’accord de leurs auteurs.',
      }
    : {
        eyebrow: 'Client Testimonials',
        title: 'Experiences working with PixForge',
        description: 'Feedback shared with permission from our clients.',
      }

  return (
    <section id="testimonials" className="section-pad surface-section">
      <div className="container">
        <header className="heading heading-center">
          <p className="eyebrow">{copy.eyebrow}</p>
          <h2>{copy.title}</h2>
          <p className="heading-description">{copy.description}</p>
        </header>
        <div className="testimonials-grid">
          {approvedTestimonials.map((testimonial) => (
            <figure className="testimonial-card" key={testimonial.id}>
              <Quote className="testimonial-quote-mark" size={22} aria-hidden="true" />
              <blockquote>{testimonial.quote}</blockquote>
              <figcaption>
                {testimonial.image && (
                  <img
                    className="testimonial-avatar"
                    src={testimonial.image}
                    alt={testimonial.imageAlt || ''}
                    loading="lazy"
                    decoding="async"
                  />
                )}
                <span className="testimonial-attribution">
                  <strong>{testimonial.name}</strong>
                  {testimonial.role && <span>{testimonial.role}</span>}
                  {testimonial.service && <small>{testimonial.service}</small>}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}