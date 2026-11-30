import type { Metadata } from 'next'
import { getServices, getSettings, mapURL, mediaURL } from '@/lib/cms'
import { InquiryForm } from '@/components/InquiryForm'
import { PageIntro } from '@/components/Blocks'
import { SocialIcon } from '@/components/SocialIcon'
import { Mail, Phone, MapPin, Clock, ArrowUpRight } from 'lucide-react'

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings()
  return {
    title: { absolute: settings?.contactSeoTitle || 'Contact Marsment | Start a Project' },
    description: settings?.contactSeoDescription || 'Contact Marsment to discuss web development, digital marketing, or a custom technology project for your business.',
  }
}

export default async function ContactPage() {
  const [rawSettings, services] = await Promise.all([getSettings(), getServices()])
  const settings = rawSettings as Record<string, unknown> | null
  const image = mediaURL(settings?.aboutImage) || process.env.NEXT_PUBLIC_ABOUT_IMAGE_URL
  const email = (settings?.email as string) || 'info@marsment.com'
  const phone = settings?.phone as string | undefined
  const address = settings?.address as string | undefined
  const mapLink = mapURL(settings?.mapLink)
  const socialLinks = settings?.socialLinks as { id?: string; label?: string; url?: string; icon?: string }[] | undefined
  const mapEmbedUrl = mapLink
    ? (() => {
        // Use a supplied Google Maps embed URL directly. For ordinary share or
        // directions links, render a responsive Google map centered on the
        // saved address (or use the map URL as a search fallback).
        try {
          const parsed = new URL(mapLink)
          if (!['https:', 'http:'].includes(parsed.protocol)) return undefined
          if (/google\.[^/]+\/maps\/embed/i.test(parsed.hostname + parsed.pathname)) return parsed.toString()
          const coordinates = mapLink.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/)
            || mapLink.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/)
          const search = coordinates ? `${coordinates[1]},${coordinates[2]}` : address || mapLink
          return `https://www.google.com/maps?q=${encodeURIComponent(search)}&output=embed`
        } catch {
          return undefined
        }
      })()
    : undefined

  return (
    <main className="contact-page">
      <PageIntro
        eyebrow={(settings?.contactPageEyebrow as string) || 'DIRECT TRANSMISSION • MARSMENT'}
        title={<>{(settings?.contactPageTitle as string) || 'Establish Contact.'}<br />{(settings?.contactPageAccent as string) || 'Initiate Your Launch.'}</>}
        text={(settings?.contactPageSubtitle as string) || 'A detailed brief, a rough idea, or a high-stakes challenge—our engineering and growth crew is ready to engage.'}
      />

      <section className="contact-layout container">
        <div className="contact-left" data-reveal>
          <div className="contact-photo">
            {image ? (
              <img src={image} alt="MARSMENT Command Center" />
            ) : (
              <div className="contact-photo-fallback">
                <span>MARSMENT MISSION CONTROL</span>
              </div>
            )}
            <div className="contact-photo-overlay">
              <span className="overlay-tag">
                <span className="dot-cyan" /> REAL-TIME COMMS LINK
              </span>
              <h3>THE FIRST STEP<br />IS A CONVERSATION.</h3>
            </div>
          </div>

          <div className="contact-details">
            <div className="mars-eyebrow">
              <span className="eyebrow-beacon" />
              <span>DIRECT CHANNELS</span>
            </div>
            <h2 className="contact-details-title">
              {(settings?.contactDetailsHeading as string) || 'Good ideas deserve'}<br />
              <span className="text-mars">{(settings?.contactDetailsAccent as string) || 'immediate attention.'}</span>
            </h2>
            <p className="contact-blurb">
              {(settings?.contactBlurb as string) || 'Reach our leadership directly. We analyze every inquiry thoroughly and reply with clear scope recommendations within one working day.'}
            </p>

            <div className="contact-methods-stack">
              <a className="contact-method-card" href={`mailto:${email}`}>
                <div className="method-icon"><Mail size={18} /></div>
                <div className="method-info">
                  <small>OFFICIAL EMAIL</small>
                  <b>{email}</b>
                </div>
                <ArrowUpRight size={16} className="method-arrow" />
              </a>

              {phone && (
                <a className="contact-method-card" href={`tel:${phone}`}>
                  <div className="method-icon"><Phone size={18} /></div>
                  <div className="method-info">
                    <small>DIRECT LINE</small>
                    <b>{phone}</b>
                  </div>
                  <ArrowUpRight size={16} className="method-arrow" />
                </a>
              )}

              {address && (
                <div className="contact-method-card">
                  <div className="method-icon"><MapPin size={18} /></div>
                  <div className="method-info">
                    <small>BASE LOCATION</small>
                    {mapLink ? <a href={mapLink} target="_blank" rel="noreferrer"><b>{address}</b></a> : <b>{address}</b>}
                  </div>
                  {mapLink && <ArrowUpRight size={16} className="method-arrow" />}
                </div>
              )}
            </div>

            {!!socialLinks?.length && (
              <div className="contact-socials">
                <span className="contact-socials-label">FOLLOW MARSMENT</span>
                <div className="contact-social-links">
                  {socialLinks.filter((social) => social.label && social.url).map((social) => (
                    <a href={social.url} key={social.id || social.url} aria-label={`Follow us on ${social.label}`} target="_blank" rel="noreferrer">
                      <SocialIcon name={social.icon || social.label} size={18} />
                      <span>{social.label}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}

            <div className="response-guarantee-note">
              <Clock size={16} className="text-cyan" />
              <span>{(settings?.contactResponseGuarantee as string) || 'Standard response window: within 24 operational hours.'}</span>
            </div>

            {mapEmbedUrl && (
              <div className="contact-map-wrap">
                <iframe
                  className="contact-map"
                  src={mapEmbedUrl}
                  title={address ? `Map showing ${address}` : 'Business location map'}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>
            )}
          </div>
        </div>

        <div className="form-panel" data-reveal>
          <div className="form-panel-header">
            <div className="mars-eyebrow">
              <span className="eyebrow-beacon" />
              <span>PROJECT SPECIFICATION</span>
            </div>
            <h2>{(settings?.contactFormTitle as string) || 'Request a Quote / Consultation'}</h2>
            <p className="form-intro">
              {(settings?.contactFormIntro as string) || 'Provide project details below to schedule an introductory discovery session with our technical leads.'}
            </p>
          </div>
          <InquiryForm services={services as unknown as { title: string }[]} />
        </div>
      </section>
    </main>
  )
}
