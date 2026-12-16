import ContactMessage from '../models/ContactMessage.js'
import { getSmtpDiagnosticCode, sendContactNotification } from './emailService.js'

const acceptedMessage = 'Your enquiry was received and the email notification was accepted.'
const notificationFailureMessage = 'Your enquiry was saved, but notification acceptance could not be confirmed. Please do not resubmit; contact us directly if you need a follow-up.'
const retryableNotificationMessage = 'Your enquiry was saved, but its email notification could not be accepted. You can retry with the same form values without creating a duplicate contact.'
const notificationProcessingMessage = 'Your enquiry was saved and its email notification is still processing. Please do not resubmit.'

export function isValidIdempotencyKey(key) {
  return typeof key === 'string' && /^[A-Za-z0-9._:-]{8,128}$/.test(key)
}

function acceptedResult(record, status = 200) {
  return { status, body: { message: acceptedMessage, id: record.id } }
}

function failedResult(record, retryable = record.emailNotificationRetryable === true) {
  return {
    status: 503,
    body: {
      message: retryable ? retryableNotificationMessage : notificationFailureMessage,
      id: record.id,
      saved: true,
      notification: 'unconfirmed',
      retryable,
    },
  }
}

function existingResult(record) {
  if (record.emailNotificationStatus === 'accepted') return acceptedResult(record)
  if (record.emailNotificationStatus === 'failed') return failedResult(record)
  return {
    status: 202,
    body: {
      message: notificationProcessingMessage,
      id: record.id,
      saved: true,
      notification: 'processing',
    },
  }
}

function matchesSubmission(record, fields) {
  return ['name', 'email', 'subject', 'service', 'organization', 'phone', 'budget', 'contactMethod', 'lang', 'message']
    .every((field) => record[field] === fields[field])
}

export async function saveAndNotifyContact(fields, idempotencyKey, notifyContact = sendContactNotification) {
  let record
  let isRetry = false

  try {
    record = await ContactMessage.create({
      ...fields,
      ...(idempotencyKey ? { idempotencyKey } : {}),
    })
  } catch (error) {
    if (!idempotencyKey || error?.code !== 11000) {
      return { status: 500, body: { message: 'Unable to save the message.' } }
    }

    try {
      record = await ContactMessage.findOne({ idempotencyKey })
    } catch {
      return { status: 500, body: { message: 'Unable to save the message.' } }
    }

    if (!record) return { status: 500, body: { message: 'Unable to save the message.' } }
    if (!matchesSubmission(record, fields)) {
      return { status: 409, body: { message: 'This submission key was already used for a different enquiry.' } }
    }
    isRetry = true
  }

  const retryableFailure = isRetry
    && record.emailNotificationStatus === 'failed'
    && record.emailNotificationRetryable === true
  if (isRetry && record.emailNotificationStatus !== 'pending' && !retryableFailure) {
    return existingResult(record)
  }

  let claimedRecord
  try {
    claimedRecord = await ContactMessage.findOneAndUpdate(
      {
        _id: record._id,
        $or: [
          { emailNotificationStatus: 'pending' },
          { emailNotificationStatus: 'failed', emailNotificationRetryable: true },
        ],
      },
      { $set: { emailNotificationStatus: 'sending', emailNotificationRetryable: false, emailNotificationAttemptedAt: new Date() } },
      { returnDocument: 'after' },
    )
  } catch {
    console.error('[contact] Enquiry saved, but email notification delivery could not be claimed.')
    return failedResult(record)
  }

  if (!claimedRecord) {
    const currentRecord = await ContactMessage.findById(record._id).catch(() => null)
    return currentRecord ? existingResult(currentRecord) : failedResult(record)
  }

  try {
    await notifyContact(claimedRecord)
  } catch (error) {
    console.error(`[contact] Email notification acceptance was not confirmed (${getSmtpDiagnosticCode(error)}).`)
    await ContactMessage.updateOne(
      { _id: record._id, emailNotificationStatus: 'sending' },
      { $set: { emailNotificationStatus: 'failed', emailNotificationRetryable: error?.safeToRetry === true } },
    ).catch(() => {})
    return failedResult(record, error?.safeToRetry === true)
  }

  await ContactMessage.updateOne(
    { _id: record._id, emailNotificationStatus: 'sending' },
    { $set: { emailNotificationStatus: 'accepted', emailNotificationAcceptedAt: new Date() } },
  ).catch(() => {
    console.error('[contact] Email notification was accepted, but its status could not be recorded.')
  })

  return acceptedResult(record, isRetry ? 200 : 201)
}