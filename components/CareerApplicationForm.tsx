'use client'

import { useState, type FormEvent } from 'react'
import { ArrowUpRight, UploadCloud } from 'lucide-react'

export function CareerApplicationForm({ slug }: { slug: string }) {
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [resumeName, setResumeName] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const formElement = event.currentTarget
    setBusy(true)
    setMessage('')
    try {
      const response = await fetch(`/api/careers/${encodeURIComponent(slug)}/apply`, { method: 'POST', body: new FormData(formElement) })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Your application could not be submitted.')
      setMessage('Application received. Thank you for your interest!')
      setResumeName('')
      formElement.reset()
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Your application could not be submitted.')
    } finally {
      setBusy(false)
    }
  }

  return <form className="career-form" onSubmit={submit}>
    <div className="career-form-grid">
      <label>Full name<input name="name" autoComplete="name" required /></label>
      <label>Email address<input name="email" type="email" autoComplete="email" required /></label>
      <label>Highest qualification<input name="highestQualification" required placeholder="e.g. Bachelor's degree" /></label>
      <label>Notice period<input name="noticePeriod" required placeholder="Enter 0 if immediately available" /></label>
      <label>Experience<input name="experience" required placeholder="Enter 0 if you are a fresher" /></label>
      <label>Current location<input name="location" autoComplete="address-level2" required /></label>
      <label className="career-file-field">Resume <span>(required · PDF, DOC or DOCX · up to 8 MB)</span><input name="resume" type="file" required accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={(event) => setResumeName(event.currentTarget.files?.[0]?.name || '')} /><small><UploadCloud size={15} /><span className="career-file-name">{resumeName || 'Choose a resume file'}</span></small></label>
      <label className="career-wide">Cover letter <span>(optional)</span><textarea name="coverLetter" rows={5} placeholder="Tell us a little about yourself" /></label>
    </div>
    <button className="button button-mars-quote" disabled={busy} type="submit">{busy ? 'Sending application…' : 'Submit application'} <ArrowUpRight size={16} /></button>
    {message && <p className="career-form-message" role="status">{message}</p>}
  </form>
}
