import dotenv from 'dotenv'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'
import helmet from 'helmet'
import ContactMessage from './models/ContactMessage.js'
import ContactRateLimit from './models/ContactRateLimit.js'
import contactRouter from './routes/contact.js'
import { getSmtpDiagnosticCode, verifySmtpConnection } from './services/emailService.js'

dotenv.config({ path: resolve(dirname(fileURLToPath(import.meta.url)), '../.env') })

const app = express()
const port = process.env.PORT || 5000

app.disable('x-powered-by')
app.use(helmet())

const allowedOrigins = new Set([
  'http://localhost:5173',
  'https://hassan-portfolio-liart.vercel.app',
  'https://pixforge-technologies.vercel.app',
  ...(process.env.SITE_URL ? process.env.SITE_URL.split(',').map((origin) => origin.trim()).filter(Boolean) : []),
  ...(process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',').map((origin) => origin.trim()).filter(Boolean) : []),
])

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin)) {
      callback(null, true)
    } else {
      callback(new Error('Origin not allowed by CORS'))
    }
  },
  methods: ['POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Idempotency-Key'],
  optionsSuccessStatus: 204,
}))
app.use(express.json({ limit: '20kb' }))
app.use('/api/contact', contactRouter)

app.get('/api/health', (request, response) => {
  response.json({ status: 'ok', database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' })
})

async function start() {
  if (!process.env.MONGODB_URI) {
    console.warn('MONGODB_URI is not configured. Contact API storage is unavailable.')
  } else {
    await mongoose.connect(process.env.MONGODB_URI)
    await Promise.all([ContactMessage.init(), ContactRateLimit.init()])
  }

  if (process.env.TRUST_PROXY === '1') app.set('trust proxy', 1)

  if (!process.env.BREVO_API_KEY?.trim()) {
    try {
      await verifySmtpConnection()
      console.log('SMTP connection verified.')
    } catch (error) {
      const code = getSmtpDiagnosticCode(error)
      if (code === 'SMTP_NOT_CONFIGURED' || code === 'CONTACT_EMAIL_NOT_CONFIGURED' || code === 'SMTP_ADDRESS_INVALID') {
        console.warn(`SMTP notifications unavailable (${code}).`)
      } else {
        console.warn(`SMTP connection verification failed (${code}).`)
      }
    }
  }

  app.listen(port, () => console.log(`Portfolio API listening on port ${port}`))
}

start().catch(() => {
  console.error('Unable to start Portfolio API.')
  process.exit(1)
})
