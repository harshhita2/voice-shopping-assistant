import fs from 'fs'
import path from 'path'
const dataPath = path.join(process.cwd(), 'data', 'data.json')

function load() {
  try { return JSON.parse(fs.readFileSync(dataPath, 'utf8')) }
  catch { return { users: {}, lists: {}, history: {} } }
}
function save(obj) {
  fs.mkdirSync(path.dirname(dataPath), { recursive: true })
  fs.writeFileSync(dataPath, JSON.stringify(obj, null, 2))
}
function ensure(obj, key, def) { if (!obj[key]) obj[key] = def; return obj[key] }

export const db = {
  async getList(userId) {
    const db = load()
    return ensure(db.lists, userId, [])
  },
  async addItem(userId, item) {
    const dbObj = load()
    const list = ensure(dbObj.lists, userId, [])
    list.push(item)
    dbObj.lists[userId] = list
    const h = ensure(dbObj.history, userId, {})
    const k = (item.name||'').toLowerCase()
    if (k) h[k] = { count: (h[k]?.count||0)+1, lastBoughtAt: Date.now() }
    dbObj.history[userId] = h
    save(dbObj)
    return list
  },
  async addMany(userId, items) {
    const dbObj = load()
    const list = ensure(dbObj.lists, userId, [])
    const h = ensure(dbObj.history, userId, {})
    for (const it of items) {
      if (!it || !it.name) continue
      list.push(it)
      const k = it.name.toLowerCase()
      h[k] = { count: (h[k]?.count||0)+1, lastBoughtAt: Date.now() }
    }
    dbObj.lists[userId] = list
    dbObj.history[userId] = h
    save(dbObj)
    return list
  },
  async removeItem(userId, name) {
    const dbObj = load()
    const list = ensure(dbObj.lists, userId, [])
    const next = list.filter(x => (x.name||'').toLowerCase() !== String(name).toLowerCase())
    dbObj.lists[userId] = next
    save(dbObj)
    return next
  },
  async getHistory(userId) {
    const dbObj = load()
    return ensure(dbObj.history, userId, {})
  }
}
