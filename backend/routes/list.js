import { Router } from 'express'
import { db } from '../services/db.js'

export const router = Router()

router.get('/list', async (req, res) => {
  const userId = 'demo'
  const items = await db.getList(userId)
  res.json({ items })
})

router.post('/list/add', async (req, res) => {
  const userId = 'demo'
  const { item } = req.body || {}
  if (!item || !item.name) return res.status(400).json({ error: 'item required' })
  const items = await db.addItem(userId, item)
  res.json({ items })
})

router.post('/list/addMany', async (req, res) => {
  const userId = 'demo'
  const { items } = req.body || {}
  if (!Array.isArray(items) || !items.length) return res.status(400).json({ error: 'items[] required' })
  const next = await db.addMany(userId, items)
  res.json({ items: next })
})

router.post('/list/remove', async (req, res) => {
  const userId = 'demo'
  const { name } = req.body || {}
  if (!name) return res.status(400).json({ error: 'name required' })
  const items = await db.removeItem(userId, name)
  res.json({ items })
})
