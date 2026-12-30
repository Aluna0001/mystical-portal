import { account } from '../stores/auth.js'

// Returns the server's JSON answer, or { error } if the request failed.
export async function request (method, path, body) {
  try {
    const response = await fetch(`/api${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : {},
      body: body ? JSON.stringify(body) : undefined
    })
    // The session has expired: back to the login page
    if (response.status === 401 && path !== '/auth/login') account.set(null)

    const data = await response.json()
    return response.ok ? data : { ...data, error: data.error || 'Something went wrong' }
  } catch {
    return { error: 'Could not reach the server' }
  }
}
