import nodemailer from 'nodemailer'

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
})

export async function sendEmail({
  to,
  subject,
  html,
}: {
  to: string
  subject: string
  html: string
}) {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER) {
    console.log('Email not configured, skipping send')
    return
  }

  try {
    await transporter.sendMail({
      from: process.env.EMAIL_FROM || 'noreply@deepfocuslab.com',
      to,
      subject,
      html,
    })
    console.log(`Email sent to ${to}`)
  } catch (error) {
    console.error('Error sending email:', error)
    throw error
  }
}

export async function sendWeeklySummaryEmail(
  to: string,
  summary: string,
  stats: any
) {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h1 style="color: #3B82F6;">Your Weekly Focus Summary</h1>
      
      <div style="background-color: #F3F4F6; padding: 20px; border-radius: 8px; margin: 20px 0;">
        <h2 style="margin-top: 0;">Key Stats</h2>
        <ul style="list-style: none; padding: 0;">
          <li>⏱️ Total Focus Time: ${Math.floor(stats.totalMinutes / 60)}h ${stats.totalMinutes % 60}m</li>
          <li>✅ Sessions Completed: ${stats.sessionCount}</li>
          <li>📊 Average Session: ${Math.round(stats.totalMinutes / stats.sessionCount)}min</li>
        </ul>
      </div>

      <div style="margin: 20px 0;">
        <h2>AI Summary</h2>
        <p style="line-height: 1.6;">${summary}</p>
      </div>

      <div style="text-align: center; margin-top: 30px;">
        <a href="${process.env.NEXTAUTH_URL}/dashboard/analytics" 
           style="background-color: #3B82F6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">
          View Full Analytics
        </a>
      </div>

      <p style="color: #6B7280; font-size: 12px; margin-top: 30px;">
        You're receiving this because you enabled weekly summary emails in DeepFocus Lab.
      </p>
    </div>
  `

  await sendEmail({
    to,
    subject: '📊 Your Weekly Focus Summary',
    html,
  })
}
