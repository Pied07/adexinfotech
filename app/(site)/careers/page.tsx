import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowDown, ArrowUpRight, BriefcaseBusiness, Mail, MapPin, Sparkles } from 'lucide-react'
import { richTextToPlainText } from '@/components/Blocks'
import { getCareers, getSettings } from '@/lib/cms'

export const metadata: Metadata = { title: 'Careers', description: 'Explore open roles and build what comes next with Marsment.' }

export default async function CareersPage() {
  const jobs = await getCareers()
  const settings = await getSettings()
  const careersEmail = settings?.email || 'info@marsment.com'
  return <main className="careers-page">
    <section className="careers-hero"><div className="container careers-hero-inner">
      <div className="careers-hero-copy"><span className="mars-eyebrow"><span className="eyebrow-beacon" /> THE NEXT CHAPTER STARTS HERE</span>
        <h1 className="section-title">Make your<br /><span className="text-gradient-mars">mark here.</span></h1>
        <p className="section-subtitle">Do ambitious work with a team that thinks beyond the expected. Bring your perspective and help us build what comes next.</p>
        <a className="button button-mars-quote careers-hero-cta" href="#open-roles">Explore open roles <ArrowDown size={15} /></a>
      </div>
      <aside className="careers-hero-panel">
        <div className="careers-hero-panel-top"><span><i /> OPPORTUNITIES</span><BriefcaseBusiness size={17} /></div>
        <div className="careers-hero-count">{String(jobs.length).padStart(2, '0')}</div>
        <h2>{jobs.length === 1 ? 'open role' : 'open roles'}</h2>
        <p>{jobs.length ? 'Find the role that fits your strengths and where you want to go.' : 'There are no open roles right now. Check back soon or send us your CV below.'}</p>
        <a href="#open-roles">{jobs.length ? 'See all opportunities' : 'View careers'} <ArrowDown size={14} /></a>
      </aside>
    </div></section>
    <section className="container careers-listing" id="open-roles">
      <div className="careers-listing-head"><div><span className="mars-eyebrow">OPEN POSITIONS</span><h2>{jobs.length ? `${jobs.length} opportunity${jobs.length === 1 ? '' : 'ies'}` : 'Your next opportunity starts here'}</h2></div><span className="careers-live"><i /> {jobs.length ? 'ACCEPTING APPLICATIONS' : 'CHECK BACK SOON'}</span></div>
      {jobs.length ? <div className="careers-grid">{jobs.map((job) => <Link className="career-card" href={`/careers/${job.slug}`} key={job.id}>
        <div className="career-card-top"><span className="career-card-icon"><BriefcaseBusiness size={19} /></span><ArrowUpRight size={18} className="career-card-arrow" /></div>
        <h3>{job.title}</h3>
        <div className="career-tags">{job.locationType && <span><MapPin size={13} />{job.locationType}</span>}{job.employmentType && <span>{job.employmentType}</span>}{job.opportunityType && <span>{job.opportunityType}</span>}</div>
        {job.description && (() => { const excerpt = richTextToPlainText(job.description); return excerpt ? <p>{excerpt.length > 170 ? `${excerpt.slice(0, 167)}…` : excerpt}</p> : null })()}
        <span className="career-card-link">Explore role <ArrowUpRight size={14} /></span>
      </Link>)}</div> : <div className="careers-empty"><Sparkles size={24} /><h3>No open roles right now</h3><p>We’re always looking for curious people. Check back soon for new opportunities.</p></div>}
    </section>
    <section className="container careers-cv-wrap"><div className="careers-cv-card"><div className="careers-cv-icon"><Mail size={21} /></div><div className="careers-cv-copy"><span className="mars-eyebrow">NO MATCHING ROLE TODAY?</span><h2>Send us your CV.</h2><p>Send your CV to our official email. If a suitable requirement comes up, we’ll be sure to get in touch.</p><a href={`mailto:${careersEmail}`} className="careers-cv-email">{careersEmail}<ArrowUpRight size={15} /></a></div><div className="careers-cv-watermark" aria-hidden="true">CV</div></div></section>
  </main>
}
