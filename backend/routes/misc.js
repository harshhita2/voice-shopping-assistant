import { Router } from 'express'
import { getSuggestions, searchCatalog } from '../services/suggest.js'
export const router = Router()
router.get('/suggest', async (req, res) => {
  const userId = 'demo'
  const items = await getSuggestions(userId)
  res.json(items)
})
router.get('/search', async (req, res) => {
  const { q='', brand='', max='', min='' } = req.query;
  const items = await searchCatalog({ q, brand, max, min });
  res.json(items);
});
