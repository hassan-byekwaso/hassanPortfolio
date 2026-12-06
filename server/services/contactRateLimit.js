import { createHash } from 'node:crypto'
import ContactRateLimit from '../models/ContactRateLimit.js'

const windowMs = 15 * 60 * 1000
const requestLimit = 5

function clientAddress(request, trustForwardedFor) {
  if (trustForwardedFor) {
    const forwardedFor = request.headers?.['x-vercel-forwarded-for']
    const addresses = Array.isArray(forwardedFor) ? forwardedFor : [forwardedFor]
    const address = addresses
      .filter((value) => typeof value === 'string')
      .flatMap((value) => value.split(','))
      .map((value) => value.trim())
      .filter(Boolean)
      .at(-1)
    if (address) return address
  }

  return request.ip || request.socket?.remoteAddress || 'unknown'
}

function createCounterUpdate(key, now, expiresAt) {
  const isExpired = {
    $lte: [
      { $ifNull: ['$expiresAt', { $literal: new Date(0) }] },
      { $literal: now },
    ],
  }

  return [{
    $set: {
      key: { $literal: key },
      count: {
        $cond: [isExpired, 1, { $add: [{ $ifNull: ['$count', 0] }, 1] }],
      },
      windowStartedAt: { $cond: [isExpired, { $literal: now }, '$windowStartedAt'] },
      expiresAt: { $cond: [isExpired, { $literal: expiresAt }, '$expiresAt'] },
    },
  }]
}

export async function consumeContactRateLimit(request, { trustForwardedFor = false } = {}) {
  const address = clientAddress(request, trustForwardedFor)
  const key = createHash('sha256').update(address).digest('hex')
  const now = new Date()
  const expiresAt = new Date(now.getTime() + windowMs)
  const update = createCounterUpdate(key, now, expiresAt)
  let counter

  try {
    counter = await ContactRateLimit.findOneAndUpdate(
      { key },
      update,
      { returnDocument: 'after', upsert: true, updatePipeline: true },
    )
  } catch (error) {
    if (error?.code !== 11000) throw error
    counter = await ContactRateLimit.findOneAndUpdate(
      { key },
      update,
      { returnDocument: 'after', updatePipeline: true },
    )
  }

  return {
    allowed: counter.count <= requestLimit,
    limit: requestLimit,
    remaining: Math.max(0, requestLimit - counter.count),
    resetAt: counter.expiresAt,
  }
}