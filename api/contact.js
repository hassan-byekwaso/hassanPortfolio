import 'dotenv/config'
import mongoose from 'mongoose'
import { isValidIdempotencyKey, saveAndNotifyContact } from '../server/services/contactSubmission.js'
import { consumeContactRateLimit } from '../server/services/contactRateLimit.js'
import ContactMessage from '../server/models/ContactMessage.js'
import ContactRateLimit from '../server/models/ContactRateLimit.js'

let connectionPromise

async function connectDatabase() {
  if (!process.env.MONGODB_URI) throw new Error('MongoDB is not configured')
  if (mongoose.connection.readyState !== 1 && !connectionPromise) {
    connectionPromise = mongoose.connect(process.env.MONGODB_URI).then(async () => {
      await Promise.all([ContactMessage.init(), ContactRateLimit.init()])
    }).catch((error) => {
      connectionPromise = undefined
      throw error
    })
  }
  if (connectionPromise) await connectionPromise
  await Promise.all([ContactMessage.init(), ContactRateLimit.init()])
}

const cleanText = (value) => typeof value === 'string' ? value.replace(/[<>]/g, '').trim() : ''

export default async function handler(request, response) {
  const allowedOrigins = new Set([
    'http://localhost:5173',
    'https://hassan-portfolio-liart.vercel.app',
    'https://pixforge-technologies.vercel.app',
    ...(process.env.SITE_URL ? process.env.SITE_URL.split(',').map((origin) => origin.trim()).filter(Boolean) : []),
    ...(process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',').map((origin) => origin.trim()).filter(Boolean) : []),
  ])
  const origin = request.headers?.origin

  if (origin && allowedOrigins.has(origin)) {
    response.setHeader('Access-Control-Allow-Origin', origin)
    response.setHeader('Vary', 'Origin')
  }
  response.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  response.setHeader('Access-Control-Allow-Headers', 'Content-Type, Idempotency-Key')

  if (request.method === 'OPTIONS') {
    return origin && !allowedOrigins.has(origin)
      ? response.status(403).json({ message: 'Origin not allowed by CORS.' })
      : response.status(204).end()
  }

  if (origin && !allowedOrigins.has(origin)) {
    return response.status(403).json({ message: 'Origin not allowed by CORS.' })
  }

  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST')
    return response.status(405).json({ message: 'Method not allowed.' })
  }

  try {
    await connectDatabase()
    const rateLimit = await consumeContactRateLimit(request, { trustForwardedFor: true })
    if (!rateLimit.allowed) {
      const retryAfter = Math.max(1, Math.ceil((rateLimit.resetAt.getTime() - Date.now()) / 1000))
      response.setHeader('Retry-After', String(retryAfter))
      return response.status(429).json({ message: 'Too many submissions. Please try again later.' })
    }
  } catch {
    return response.status(503).json({ message: 'The contact service is temporarily unavailable.' })
  }

  const body = request.body || {}
  const name = cleanText(body.name)
  const email = cleanText(body.email).toLowerCase()
  const subject = cleanText(body.subject)
  const service = cleanText(body.service)
  const organization = cleanText(body.organization)
  const phone = cleanText(body.phone)
  const budget = cleanText(body.budget)
  const contactMethod = cleanText(body.contactMethod)
  const lang = body.lang === 'fr' ? 'fr' : 'en'
  const message = cleanText(body.message)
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

  const idempotencyKey = request.headers?.['idempotency-key']
  if (idempotencyKey && !isValidIdempotencyKey(idempotencyKey)) {
    return response.status(400).json({ message: 'Invalid submission key.' })
  }

  try {
    const result = await saveAndNotifyContact({ name, email, subject, service, organization, phone, budget, contactMethod, lang, message }, idempotencyKey)
    return response.status(result.status).json(result.body)
  } catch {
    return response.status(503).json({ message: 'The contact service is temporarily unavailable.' })
  }
}
