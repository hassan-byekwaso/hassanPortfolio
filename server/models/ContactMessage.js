import mongoose from 'mongoose'

const contactMessageSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 1, maxlength: 100 },
  email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254, match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
  subject: { type: String, required: true, trim: true, minlength: 1, maxlength: 150 },
  service: { type: String, trim: true, maxlength: 100, default: '' },
  organization: { type: String, trim: true, maxlength: 150, default: '' },
  phone: { type: String, trim: true, maxlength: 50, default: '' },
  budget: { type: String, trim: true, maxlength: 100, default: '' },
  contactMethod: { type: String, trim: true, enum: ['', 'email', 'whatsapp', 'phone'], default: '' },
  lang: { type: String, trim: true, enum: ['en', 'fr'], default: 'en' },
  message: { type: String, required: true, trim: true, minlength: 1, maxlength: 5000 },
  idempotencyKey: { type: String, select: false },
  emailNotificationStatus: { type: String, enum: ['pending', 'sending', 'accepted', 'failed'], default: 'pending' },
  emailNotificationRetryable: { type: Boolean, default: false },
  emailNotificationAttemptedAt: Date,
  emailNotificationAcceptedAt: Date,
}, { timestamps: true })

contactMessageSchema.index({ idempotencyKey: 1 }, { unique: true, sparse: true })

export default mongoose.model('ContactMessage', contactMessageSchema)
