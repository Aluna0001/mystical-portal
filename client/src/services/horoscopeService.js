import { request } from '../utils/fetch.js'

export const getDailyHoroscope = (sign) => request('GET', `/horoscope/${sign}`)
