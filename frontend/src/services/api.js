const BASE = import.meta.env.VITE_API_BASE
async function json(method, path, body){
  if(!BASE) throw new Error('No API base configured')
  const res = await fetch(`${BASE}${path}`, { method, headers:{'Content-Type':'application/json'}, body: body?JSON.stringify(body):undefined })
  if(!res.ok) throw new Error('API error')
  return res.json()
}
export const api = {
  async getList(){ try { return await json('GET','/api/list') } catch { return { items: JSON.parse(localStorage.getItem('list_v1')||'[]') } } },
  async addItem(item){ try { return await json('POST','/api/list/add',{ item }) } catch {
    const cur=JSON.parse(localStorage.getItem('list_v1')||'[]'); const next=[...cur,item]; localStorage.setItem('list_v1',JSON.stringify(next)); return { items: next } } },
  async addMany(items){ try { return await json('POST','/api/list/addMany',{ items }) } catch {
    const cur=JSON.parse(localStorage.getItem('list_v1')||'[]'); const next=[...cur,...items]; localStorage.setItem('list_v1',JSON.stringify(next)); return { items: next } } },
  async removeItem({name}){ try { return await json('POST','/api/list/remove',{ name }) } catch {
    const cur=JSON.parse(localStorage.getItem('list_v1')||'[]'); const next=cur.filter(x=>x.name!==name); localStorage.setItem('list_v1',JSON.stringify(next)); return { items: next } } },
  async parse(text, locale){ return await json('POST','/api/parse',{ text, locale }) },
  async getSuggest(){ try { return await json('GET','/api/suggest') } catch { return [] } },
  async search(q, brand, max, min) {
  try {
    const params = new URLSearchParams({
      q: q||'',
      brand: brand||'',
      max: (max??'').toString(),
      min: (min??'').toString()
    });
    return await json('GET', `/api/search?${params.toString()}`);
  } catch { return []; }
}
}
