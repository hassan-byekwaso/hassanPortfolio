import nodemailer from 'nodemailer'

let transporter
let verificationPromise

function safeError(error, safeToRetry = false) {
  const code = typeof error?.code === 'string' && /^[A-Z0-9_-]{1,32}$/.test(error.code)
    ? error.code
    : 'SMTP_ERROR'
  return Object.assign(new Error('SMTP operation failed'), { code, safeToRetry })
}

function getEmailConfiguration() {
  const config = {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
    from: process.env.CONTACT_FROM_EMAIL,
    to: process.env.CONTACT_TO_EMAIL,
  }

  if (!config.user || !config.pass || !config.from || !config.to) {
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

export async function sendContactNotification(contact) {
  let config
  try {
    config = getEmailConfiguration()
    await verifySmtpConnection()
  } catch (error) {
    throw safeError(error, true)
  }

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
  const info = await getTransport(config).sendMail({
    from: config.from,
    to: config.to,
    subject: 'New portfolio contact enquiry',
    text: [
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
    html: `<h2>New PixForge project enquiry</h2><dl><dt>Name</dt><dd>${safeFields.name}</dd><dt>Email</dt><dd>${safeFields.email}</dd><dt>Organization</dt><dd>${safeFields.organization}</dd><dt>Phone / WhatsApp</dt><dd>${safeFields.phone}</dd><dt>Subject</dt><dd>${safeFields.subject}</dd><dt>Requested service</dt><dd>${safeFields.service}</dd><dt>Budget</dt><dd>${safeFields.budget}</dd><dt>Preferred contact</dt><dd>${safeFields.contactMethod}</dd><dt>Inquiry language</dt><dd>${safeFields.lang}</dd></dl><h3>Message</h3><pre style="white-space:pre-wrap;font:inherit">${safeFields.message}</pre>`,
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