import nodemailer from 'nodemailer'

let transporter
let verificationPromise

function safeError(error, safeToRetry = false) {
  const code = typeof error?.code === 'string' && /^[A-Z0-9_-]{1,32}$/.test(error.code)
    ? error.code
    : 'EMAIL_ERROR'
  return Object.assign(new Error('Email operation failed'), { code, safeToRetry })
}

function getEmailConfiguration() {
  const config = {
    apiKey: process.env.BREVO_API_KEY?.trim(),
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
    from: process.env.CONTACT_FROM_EMAIL,
    to: process.env.CONTACT_TO_EMAIL,
  }

  if (!config.from || !config.to) {
    throw Object.assign(new Error('Contact email addresses are not configured'), { code: 'CONTACT_EMAIL_NOT_CONFIGURED' })
  }
  if (!config.apiKey && (!config.user || !config.pass)) {
    throw Object.assign(new Error('SMTP is not configured'), { code: 'SMTP_NOT_CONFIGURED' })
  }

  const validAddress = (address) => typeof address === 'string'
    && address.length <= 254
    && !/[\r\n,<>]/.test(address)
    && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)

  if (!validAddress(config.from) || !validAddress(config.to)) {
    throw Object.assign(new Error('SMTP email addresses are invalid'), { code: 'SMTP_ADDRESS_INVALID' })
  }

  return config
}

function getTransport(config) {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: 'smtp-relay.brevo.com',
      port: 587,
      secure: false,
      requireTLS: true,
      auth: { user: config.user, pass: config.pass },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 20000,
      tls: { minVersion: 'TLSv1.2' },
    })
  }

  return transporter
}

export function getSmtpDiagnosticCode(error) {
  return safeError(error).code
}

export async function verifySmtpConnection() {
  if (process.env.BREVO_API_KEY?.trim()) return

  const config = getEmailConfiguration()

  if (!verificationPromise) {
    verificationPromise = getTransport(config).verify().catch((error) => {
      verificationPromise = undefined
      throw safeError(error)
    })
  }

  try {
    await verificationPromise
  } catch (error) {
    throw safeError(error)
  }
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character])
}

function buildContactEmail(contact) {
  const safeFields = {
    name: escapeHtml(contact.name),
    email: escapeHtml(contact.email),
    subject: escapeHtml(contact.subject),
    service: escapeHtml(contact.service || 'Not specified'),
    organization: escapeHtml(contact.organization || 'Not specified'),
    phone: escapeHtml(contact.phone || 'Not specified'),
    budget: escapeHtml(contact.budget || 'Flexible / Need Guidance'),
    contactMethod: escapeHtml(contact.contactMethod || 'Email'),
    lang: escapeHtml(contact.lang || 'en'),
    message: escapeHtml(contact.message),
  }
  return {
    subject: 'New portfolio contact enquiry',
    textContent: [
      `Name: ${contact.name}`,
      `Email: ${contact.email}`,
      `Subject: ${contact.subject}`,
      `Requested service: ${contact.service || 'Not specified'}`,
      `Organization: ${contact.organization || 'Not specified'}`,
      `Phone / WhatsApp: ${contact.phone || 'Not specified'}`,
      `Budget: ${contact.budget || 'Flexible / Need Guidance'}`,
      `Preferred contact: ${contact.contactMethod || 'Email'}`,
      `Inquiry language: ${contact.lang || 'en'}`,
      '',
      'Message:',
      contact.message,
    ].join('\n'),
    htmlContent: `<h2>New PixForge project enquiry</h2><dl><dt>Name</dt><dd>${safeFields.name}</dd><dt>Email</dt><dd>${safeFields.email}</dd><dt>Organization</dt><dd>${safeFields.organization}</dd><dt>Phone / WhatsApp</dt><dd>${safeFields.phone}</dd><dt>Subject</dt><dd>${safeFields.subject}</dd><dt>Requested service</dt><dd>${safeFields.service}</dd><dt>Budget</dt><dd>${safeFields.budget}</dd><dt>Preferred contact</dt><dd>${safeFields.contactMethod}</dd><dt>Inquiry language</dt><dd>${safeFields.lang}</dd></dl><h3>Message</h3><pre style="white-space:pre-wrap;font:inherit">${safeFields.message}</pre>`,
  }
}

function getBrevoErrorMessage(body) {
  let message = body.trim()
  try {
    const responseBody = JSON.parse(body)
    message = responseBody.message || responseBody.error || message
    if (typeof message !== 'string') message = JSON.stringify(message)
  } catch {
    // Keep the response text when Brevo does not return JSON.
  }
  return (message || 'No error details returned').replace(/\s+/g, ' ').slice(0, 1000)
}

async function sendBrevoNotification(contact, config, email) {
  let response
  try {
    response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': config.apiKey,
        'content-type': 'application/json',
        accept: 'application/json',
      },
      body: JSON.stringify({
        sender: { name: 'PixForge Technologies', email: config.from },
        to: [{ email: config.to }],
        replyTo: { email: contact.email, name: contact.name },
        subject: email.subject,
        htmlContent: email.htmlContent,
        textContent: email.textContent,
      }),
    })
  } catch (error) {
    throw safeError(Object.assign(new Error('Brevo API request failed'), {
      code: error?.cause?.code || error?.code || 'BREVO_NETWORK_ERROR',
    }), true)
  }

  const responseBody = await response.text().catch(() => '')
  let result = {}
  try {
    result = JSON.parse(responseBody)
  } catch {
    // A successful Brevo response is expected to contain a messageId.
  }

  if (!response.ok || typeof result.messageId !== 'string' || !result.messageId) {
    const errorMessage = response.ok
      ? 'Successful response did not include a messageId'
      : getBrevoErrorMessage(responseBody)
    console.error(`[contact] Brevo API notification failed (${response.status}): ${errorMessage}`)
    throw Object.assign(new Error('Brevo API notification was not accepted'), {
      code: `BREVO_HTTP_${response.status}`,
      safeToRetry: true,
    })
  }
}

async function sendSmtpNotification(config, email) {
  try {
    await verifySmtpConnection()
  } catch (error) {
    throw safeError(error, true)
  }

  const info = await getTransport(config).sendMail({
    from: config.from,
    to: config.to,
    subject: email.subject,
    text: email.textContent,
    html: email.htmlContent,
  }).catch((error) => {
    const responseCode = Number(error?.responseCode)
    const recipientRejected = responseCode >= 400 && responseCode < 600
    throw safeError(error, recipientRejected)
  })

  const accepted = Array.isArray(info.accepted)
    && info.accepted.some((address) => String(address).toLowerCase() === config.to.toLowerCase())
  if (!accepted) {
    throw Object.assign(new Error('SMTP recipient acceptance was not confirmed'), {
      code: 'SMTP_NOT_ACCEPTED',
      safeToRetry: Array.isArray(info.rejected) && info.rejected.length > 0,
    })
  }
}

export async function sendContactNotification(contact) {
  let config
  try {
    config = getEmailConfiguration()
  } catch (error) {
    throw safeError(error, true)
  }

  const email = buildContactEmail(contact)
  if (config.apiKey) return sendBrevoNotification(contact, config, email)
  return sendSmtpNotification(config, email)
}