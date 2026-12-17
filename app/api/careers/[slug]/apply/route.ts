import { NextResponse } from 'next/server'
import { getCMS } from '@/lib/cms'

const clean = (value: FormDataEntryValue | null) => typeof value === 'string' ? value.trim() : ''

export async function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const form = await request.formData()
  const name = clean(form.get('name'))
  const email = clean(form.get('email'))
  const highestQualification = clean(form.get('highestQualification'))
  const noticePeriod = clean(form.get('noticePeriod'))
  const experience = clean(form.get('experience'))
  const location = clean(form.get('location'))
  const coverLetter = clean(form.get('coverLetter'))
  const resume = form.get('resume')

  if (!name || !email || !highestQualification || !noticePeriod || !experience || !location) {
    return NextResponse.json({ error: 'Please complete all required fields.' }, { status: 400 })
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 400 })
  if (!(resume instanceof File) || resume.size === 0) return NextResponse.json({ error: 'Please attach your resume to continue.' }, { status: 400 })
  if (resume instanceof File && resume.size > 8 * 1024 * 1024) return NextResponse.json({ error: 'Resume must be 8 MB or smaller.' }, { status: 400 })
  if (resume instanceof File && resume.size > 0 && !['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'].includes(resume.type)) {
    return NextResponse.json({ error: 'Resume must be a PDF, DOC, or DOCX file.' }, { status: 400 })
  }

  const payload = await getCMS()
  if (!payload) return NextResponse.json({ error: 'The application service is temporarily unavailable.' }, { status: 503 })
  const found = await payload.find({ collection: 'careers', where: { slug: { equals: slug }, _status: { equals: 'published' } }, limit: 1 })
  const job = found.docs[0]
  if (!job) return NextResponse.json({ error: 'This career opportunity is no longer available.' }, { status: 404 })

  const webhook = process.env.DISCORD_CAREERS_WEBHOOK_URL
  if (!webhook) return NextResponse.json({ error: 'The career application channel is not configured yet.' }, { status: 503 })

  const discordForm = new FormData()
  const fields = [
    { name: 'Position', value: job.title },
    { name: 'Applicant', value: name }, { name: 'Email', value: email },
    { name: 'Highest qualification', value: highestQualification }, { name: 'Notice period', value: noticePeriod },
    { name: 'Experience', value: experience }, { name: 'Location', value: location },
    { name: 'Cover letter', value: coverLetter || 'Not provided' },
  ].map((field) => ({ name: field.name, value: field.value.slice(0, 1024), inline: false }))
  discordForm.set('payload_json', JSON.stringify({
    username: 'Marsment Careers',
    allowed_mentions: { parse: [] },
    content: `New career application for: ${job.title}`.slice(0, 180),
    embeds: [{ title: 'New Career Application', color: 0xE8452C, fields, timestamp: new Date().toISOString() }],
  }))
  if (resume instanceof File) {
    discordForm.set('files[0]', new Blob([await resume.arrayBuffer()], { type: resume.type }), resume.name.replace(/[\r\n]/g, '').slice(0, 180))
  }
  try {
    const sent = await fetch(webhook, { method: 'POST', body: discordForm, signal: AbortSignal.timeout(20_000) })
    if (!sent.ok) {
      console.error('Career Discord webhook returned', sent.status, await sent.text())
      return NextResponse.json({ error: 'We could not deliver your application. Please try again shortly.' }, { status: 502 })
    }
  } catch (error) {
    console.error('Career Discord delivery failed:', error)
    return NextResponse.json({ error: 'We could not deliver your application. Please try again shortly.' }, { status: 502 })
  }

  try {
    await payload.create({ collection: 'career-applications', overrideAccess: true, data: { name, email, jobTitle: job.title, jobSlug: slug, highestQualification, noticePeriod, experience, location, coverLetter } })
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('Career application database save failed:', error)
    return NextResponse.json({ error: 'Your application reached our team, but we could not save its record. Please contact us if you need confirmation.' }, { status: 500 })
  }
}
