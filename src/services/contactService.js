export async function submitContactMessage(payload, idempotencyKey) {
  const configuredEndpoint = import.meta.env.VITE_CONTACT_ENDPOINT?.trim()
  const configuredBaseUrl = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, '')
  const endpoint = configuredEndpoint || `${configuredBaseUrl || ''}/api/contact`
  let response
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': idempotencyKey },
      body: JSON.stringify(payload),
    })
  } catch {
    throw new Error('Network error. Please check your connection and try again.')
  }

  let result = {}
  if (response.status !== 204) {
    try {
      const contentType = response.headers.get('content-type') || ''
      result = contentType.includes('application/json') ? await response.json() : {}
    } catch {
      result = {}
    }
  }

  if (!response.ok) {
    const error = new Error(result.message || result.error || 'Unable to send your enquiry. Please try again.')
    error.saved = result.saved === true
    error.notification = result.notification
    error.retryable = result.retryable === true
    throw error
  }

  return result
}
