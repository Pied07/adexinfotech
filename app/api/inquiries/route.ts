
import { NextResponse } from 'next/server'
import { getCMS } from '@/lib/cms'

export async function POST(request: Request) {
  const form = await request.formData()

  const name = String(form.get('name') || '').trim()
  const email = String(form.get('email') || '').trim()
  const message = String(form.get('message') || '').trim()
  const phone = String(form.get('phone') || '').trim()
  const service = String(form.get('service') || '').trim()

  if (!name || !email || !message) {
    return NextResponse.json(
      { error: 'Please complete the required fields.' },
      { status: 400 }
    )
  }

  const payload = await getCMS()

  if (!payload) {
    return NextResponse.json(
      { error: 'The enquiry service is not configured yet.' },
      { status: 503 }
    )
  }

  try {
    await payload.create({
      collection: 'inquiries',
      data: {
        name,
        email,
        message,
        phone,
        service,
        source: 'website',
      },
    })

    // Send Discord notification
    const webhook = process.env.DISCORD_WEBHOOK_URL

    if (webhook) {
      try {
        const discordResponse = await fetch(webhook, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            username: 'MarsMent Website',
            embeds: [
              {
                title: '🚀 New Website Inquiry',
                color: 5814783,
                fields: [
                  { name: 'Name', value: name, inline: true },
                  { name: 'Email', value: email, inline: true },
                  { name: 'Phone', value: phone || 'Not provided', inline: true },
                  { name: 'Service', value: service || 'Not specified', inline: false },
                  { name: 'Project Brief', value: message.slice(0, 1024), inline: false },
                ],
                footer: { text: 'MarsMent • Website Inquiry' },
                timestamp: new Date().toISOString(),
              },
            ],
          }),
        })

        if (!discordResponse.ok) {
          console.error('Discord notification failed:', await discordResponse.text())
        }
      } catch (error) {
        console.error('Discord notification error:', error)
      }
    }

    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json(
      { error: 'Could not save enquiry.' },
      { status: 500 }
    )
  }
}
