import fs from 'fs'
import path from 'path'
import { db } from './db.js'
const catalogPath = path.join(process.cwd(), 'data', 'catalog.json')
function loadCatalog(){ try { return JSON.parse(fs.readFileSync(catalogPath,'utf8')) } catch { return [] } }

export async function getSuggestions(userId){
  const cat = loadCatalog()
  const hist = await db.getHistory(userId)
  function recencyBoost(ts){ if(!ts) return 0; const days=(Date.now()-ts)/(1000*3600*24); if(days<3) return 1.0; if(days<7) return 0.7; if(days<30) return 0.4; return 0.1 }
  const scored = cat.map(item => {
    const k=item.name.toLowerCase(); const h=hist[k]||{count:0,lastBoughtAt:0}
    const seasonal = (item.seasons||[]).includes('all') ? 0.3 : 0
    const score = (h.count*0.7) + recencyBoost(h.lastBoughtAt) + seasonal
    return { ...item, score }
  }).sort((a,b)=>b.score-a.score)
  return scored.slice(0,10)
}
export async function searchCatalog({ q='', brand='', max='', min='' }) {
  const cat = loadCatalog();
  const qq = String(q).toLowerCase().trim();
  const bb = String(brand).toLowerCase().trim();
  const maxN = parseFloat(max); const mm = isFinite(maxN) ? maxN : Infinity;
  const minN = parseFloat(min); const mn = isFinite(minN) ? minN : 0;
  const cleanedQ = qq.replace(/\borganic\b/g, '').trim();
  return cat.filter(it => {
    const matchQ = !cleanedQ || it.name.toLowerCase().includes(cleanedQ) || it.category.toLowerCase().includes(cleanedQ);
    const matchB = !bb || (it.brands||[]).some(b => b.toLowerCase().includes(bb));
    const price = Number(it.price || 0);
    const matchP = (!price && (mn===0 && mm===Infinity)) || (price >= mn && price <= mm);
    return matchQ && matchB && matchP;
  });
}

