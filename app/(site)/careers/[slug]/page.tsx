import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowUpRight, BriefcaseBusiness, MapPin } from 'lucide-react'
import { CareerApplicationForm } from '@/components/CareerApplicationForm'
import { RichText, richTextHasContent, richTextToPlainText } from '@/components/Blocks'
import { getCareer } from '@/lib/cms'

type Props = { params: Promise<{ slug: string }> }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const job = await getCareer(slug)
  const description = job?.description ? richTextToPlainText(job.description).slice(0, 300) : ''
  return { title: job?.title || 'Career opportunity', description: description || 'Explore this career opportunity at Marsment.' }
}

export default async function CareerDetailPage({ params }: Props) {
  const { slug } = await params
  const job = await getCareer(slug)
  if (!job) notFound()
  const details = [
    ['Work setup', job.locationType], ['Employment', job.employmentType], ['Opportunity', job.opportunityType],
    ['Experience', job.experience], ['Salary', job.salary], ['Commission', job.commission],
  ].filter((item): item is [string, string] => typeof item[1] === 'string' && Boolean(item[1]))
  return <main className="careers-page career-detail-page">
    <div className="container career-detail-wrap"><Link className="career-back" href="/careers"><ArrowLeft size={15} /> All careers</Link>
      <section className="career-detail-hero"><span className="mars-eyebrow"><span className="eyebrow-beacon" /> CAREER OPPORTUNITY</span><h1>{job.title}</h1>
        <div className="career-tags career-detail-tags">{job.locationType && <span><MapPin size={13} />{job.locationType}</span>}{job.employmentType && <span><BriefcaseBusiness size={13} />{job.employmentType}</span>}{job.opportunityType && <span>{job.opportunityType}</span>}</div>
        <a className="button button-mars-quote" href="#apply">Apply for this role <ArrowUpRight size={15} /></a>
      </section>
      <div className={`career-detail-layout${details.length ? '' : ' career-detail-layout-full'}`}><article className="career-description"><span className="mars-eyebrow">THE ROLE</span><h2>Make an impact with us.</h2>{richTextHasContent(job.description) ? <div className="career-description-copy"><RichText value={job.description} /></div> : <p>We’re looking for someone ready to make meaningful work with our team. Apply to tell us more about yourself.</p>}</article>
        {details.length > 0 && <aside className="career-facts" aria-label="Role details"><span className="mars-eyebrow">ROLE DETAILS</span>{details.map(([label, value]) => <div key={label}><small>{label}</small><strong>{value}</strong></div>)}<Link className="button button-mars-quote career-facts-apply" href="#apply">Apply for this role <ArrowUpRight size={14} /></Link></aside>}
      </div>
      <section className="career-apply" id="apply"><div className="career-apply-heading"><span className="mars-eyebrow">YOUR NEXT CHAPTER</span><h2>Apply for <span className="text-gradient-mars">{job.title}</span></h2><p>Share a few details with us. We’ll be in touch if there’s a fit.</p></div><CareerApplicationForm slug={slug} /></section>
    </div>
  </main>
}
