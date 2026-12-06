export async function submitContactMessage(payload, idempotencyKey) {
  const configuredBaseUrl = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, '')
  const response = await fetch(`${configuredBaseUrl || ''}/api/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Idempotency-Key': idempotencyKey },
    body: JSON.stringify(payload),
  })

  let result
  try {
    result = await response.json()
  } catch {
    result = {}
  }

  if (!response.ok) {
    const error = new Error(result.message || 'Unable to send your enquiry. Please try again.')
    error.saved = result.saved === true
    error.notification = result.notification
    error.retryable = result.retryable === true
    throw error
  }

  return result
}
