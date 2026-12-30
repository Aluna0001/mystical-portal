import { request } from '../utils/fetch.js'

export const checkDailyLimit = () => request('GET', '/tarot/limit')
export const drawTarotCard = (question) => request('POST', '/tarot/draw', { question })
