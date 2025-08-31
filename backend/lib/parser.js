const ACTIONS = { add:['add','buy','need','want','put','जोड़ो','डालो','खरीद','चाहिए'], remove:['remove','delete','हटाओ','निकालो'] }
const STOPWORDS = new Set(['to','into','in','on','my','the','shopping','list','cart','bag','basket','please','kindly','for','me','some','a','an','of'])
// --- number-word normalization ---
const NUM_WORDS = {
  zero:0, one:1, two:2, three:3, four:4, five:5, six:6, seven:7, eight:8, nine:9, ten:10,
  eleven:11, twelve:12
};
// Hindi (basic)
const HI_NUM_WORDS = { 'एक':1, 'दो':2, 'तीन':3, 'चार':4, 'पांच':5, 'छह':6, 'सात':7, 'आठ':8, 'नौ':9, 'दस':10 };

function normalizeNumbers(s) {
  let t = s;

  // half/a/one dozen  -> 6 / 12
  t = t.replace(/\bhalf\s+dozen\b/gi, '6');
  t = t.replace(/\b(a|one)\s+dozen\b/gi, '12');

  // two dozen -> 24, three dozen -> 36, ...
  const enKeys = Object.keys(NUM_WORDS).join('|');
  t = t.replace(new RegExp(`\\b(${enKeys})\\s+dozen\\b`, 'gi'),
    (_, w) => String((NUM_WORDS[w.toLowerCase()] || 0) * 12));

  // leading english number word -> digit (e.g., "two chips")
  t = t.replace(new RegExp(`^\\s*(${enKeys})\\b`, 'i'),
    (_, w) => String(NUM_WORDS[w.toLowerCase()]));

  // leading hindi number word -> digit
  const hiKeys = Object.keys(HI_NUM_WORDS).join('|');
  if (hiKeys) {
    t = t.replace(new RegExp(`^\\s*(${hiKeys})\\b`, 'i'),
      (_, w) => String(HI_NUM_WORDS[w]));
  }

  return t;
}


function stripTailPhrases(t){ return t.replace(/\b(?:to|into|in|on)\s+(?:my|the)?\s*(?:shopping\s*)?(?:list|cart|bag|basket)\b.*$/i,'').trim() }
function stripPoliteLead(t){ return t.replace(/^(?:please|kindly)\s+/i,'').replace(/^(?:could you|can you|would you)\s+(?:please\s+)?/i,'').replace(/^(?:i\s+(?:want|would like|need)\s+to\s+)/i,'') }
function cleanTokens(words){ return words.filter(w => w && !STOPWORDS.has(w)) }

function parseOne(segment, intentFallback='add'){
  let s = (segment||'').toLowerCase().trim();

  // NEW: turn number-words into digits so regex can catch them
  s = normalizeNumbers(s);

  let qty = 1, unit = '';
  const qtyUnitRe = /(\d+(?:\.\d+)?)\s*(kg|kilo|kilos|kilogram|kilograms|g|gram|grams|l|liter|litre|liters|litres|ml|bottle|bottles|pack|packs|dozen|piece|pieces)?/;
  const m = s.match(qtyUnitRe);
  if (m) { qty = parseFloat(m[1]); unit = (m[2]||'').toLowerCase(); }

  s = s.replace(qtyUnitRe,'').replace(/^of\s+/,'').replace(/[,.;!?]+$/,'').trim();

  let tokens = s.split(/\s+/).filter(Boolean);
  // (optional) drop simple stopwords if you kept that helper
  // tokens = cleanTokens(tokens);

  let item = tokens.join(' ').trim();
  if (tokens.length >= 3) item = tokens.slice(-2).join(' ');
  if (tokens.length === 1) item = tokens[0] || '';
  return { intent:intentFallback, item, qty:isNaN(qty)?1:qty, unit };
}


export function parse(text, locale='en-IN'){
  let t=(text||'').toLowerCase().trim()
  if(!t) return {}
  t=stripPoliteLead(t); t=stripTailPhrases(t)
  let intent=null
  if(ACTIONS.add.some(w=>t.includes(w))) intent='add'
  if(ACTIONS.remove.some(w=>t.includes(w))) intent='remove'
  if(!intent) intent='add'
  t=t.replace(/^(add|buy|need|want|put|remove|delete|जोड़ो|डालो|खरीद|चाहिए|हटाओ|निकालो)\b/i,'').trim()
  const segments=t.split(/\s*(?:,|and|और)\s*/i).filter(Boolean)

  let priceMax=null; const pm=(text||'').toLowerCase().match(/under\s*(\d+(?:\.\d+)?)/) || (text||'').match(/कम\s*के\s*नीचे\s*(\d+(?:\.\d+)?)/); if(pm) priceMax=parseFloat(pm[1])
  let brand=''; const b=(text||'').toLowerCase().match(/brand\s+([\w-]+)/); if(b) brand=b[1]

  if(segments.length<=1){
    const one=parseOne(t,intent); const isRemove=intent==='remove'
    return { intent, item:one.item, qty:isRemove?undefined:one.qty, unit:isRemove?undefined:one.unit, brand, priceMax }
  }
  const actions=segments.map(seg=>{ const one=parseOne(seg,intent); return { intent, item:one.item, qty:one.qty, unit:one.unit, brand, priceMax } })
  return { actions }
}
