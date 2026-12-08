import express from 'express'
import { isValidIdempotencyKey, saveAndNotifyContact } from '../services/contactSubmission.js'
import { consumeContactRateLimit } from '../services/contactRateLimit.js'

const router = express.Router()

async function contactLimiter(request, response, next) {
  try {
    const rateLimit = await consumeContactRateLimit(request)
    if (!rateLimit.allowed) {
      const retryAfter = Math.max(1, Math.ceil((rateLimit.resetAt.getTime() - Date.now()) / 1000))
      response.set('Retry-After', String(retryAfter))
      return response.status(429).json({ message: 'Too many submissions. Please try again later.' })
    }
    next()
  } catch {
    console.error('[contact] Shared request limiter is unavailable.')
    response.status(503).json({ message: 'The contact service is temporarily unavailable.' })
  }
}

const cleanText = (value) => typeof value === 'string' ? value.replace(/[<>]/g, '').trim() : ''

router.post('/', contactLimiter, async (request, response) => {
  if (!request.body || typeof request.body !== 'object') {
    return response.status(400).json({ message: 'Invalid request body.' })
  }

  const name = cleanText(request.body.name)
  const email = cleanText(request.body.email).toLowerCase()
  const subject = cleanText(request.body.subject)
  const service = cleanText(request.body.service)
  const organization = cleanText(request.body.organization)
  const phone = cleanText(request.body.phone)
  const budget = cleanText(request.body.budget)
  const contactMethod = cleanText(request.body.contactMethod)
  const lang = request.body.lang === 'fr' ? 'fr' : 'en'
  const message = cleanText(request.body.message)
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

  if (!name || !emailValid || !phone || !subject || !message) {
    return response.status(400).json({ message: 'Name, a valid email, phone or WhatsApp number, subject, and message are required.' })
  }
  if (contactMethod && !['email', 'whatsapp', 'phone'].includes(contactMethod)) {
    return response.status(400).json({ message: 'Invalid preferred contact method.' })
  }
  if (name.length > 100 || email.length > 254 || subject.length > 150 || service.length > 100 || organization.length > 150 || phone.length > 50 || budget.length > 100 || message.length > 5000) {
    return response.status(400).json({ message: 'One or more fields exceed the allowed length.' })
  }

  const idempotencyKey = request.get('Idempotency-Key')
  if (idempotencyKey && !isValidIdempotencyKey(idempotencyKey)) {
    return response.status(400).json({ message: 'Invalid submission key.' })
  }

  try {
    const result = await saveAndNotifyContact({ name, email, subject, service, organization, phone, budget, contactMethod, lang, message }, idempotencyKey)
    response.status(result.status).json(result.body)
  } catch {
    response.status(500).json({ message: 'Unable to save the message.' })
  }
})

export default router
