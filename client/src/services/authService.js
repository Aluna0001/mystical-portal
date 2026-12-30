import { request } from '../utils/fetch.js'
import { account } from '../stores/auth.js'

export async function login (username, password) {
  const result = await request('POST', '/auth/login', { username, password })
  if (!result.error) account.set(result.user)
  return result
}

export async function loginAsDemo () {
  const result = await request('POST', '/auth/demo')
  if (!result.error) account.set(result.user)
  return result
}

export async function logout () {
  const result = await request('POST', '/auth/logout')
  if (!result.error) account.set(null)
  return result
}

export async function checkAuthStatus () {
  const result = await request('GET', '/auth/status')
  account.set(result.user ?? null)
}
