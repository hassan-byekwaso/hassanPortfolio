import mongoose from 'mongoose'

const contactRateLimitSchema = new mongoose.Schema({
  key: { type: String, required: true },
  count: { type: Number, required: true },
  windowStartedAt: { type: Date, required: true },
  expiresAt: { type: Date, required: true },
}, { versionKey: false })

contactRateLimitSchema.index({ key: 1 }, { unique: true })
contactRateLimitSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })

export default mongoose.model('ContactRateLimit', contactRateLimitSchema)