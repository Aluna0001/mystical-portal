import { writable } from 'svelte/store'

// The logged-in user ({ username, role }), or null
export const account = writable(null)
