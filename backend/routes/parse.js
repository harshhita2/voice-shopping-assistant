import { Router } from 'express'
import { parse } from '../lib/parser.js'
export const router = Router()
router.post('/parse', (req, res) => {
  const { text='', locale='en-IN' } = req.body || {}
  const result = parse(text, locale)
  res.json(result)
})
