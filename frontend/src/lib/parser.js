// Voice parser: add/remove/search + multi-item support + price/brand filters
const ACTIONS = {
  add: ['add','buy','need','want','put','जोड़ो','डालो','खरीद','चाहिए'],
  remove: ['remove','delete','हटाओ','निकालो'],
  search: ['find','search','show','look for','show me','find me','ढूंढो','दिखाओ']
};
const STOPWORDS = new Set(['to','into','in','on','my','the','shopping','list','cart','bag','basket','please','kindly','for','me','some','a','an','of']);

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

const USD_TO_INR = 83; // simple offline conversion

function stripTailPhrases(t){ return t.replace(/\b(?:to|into|in|on)\s+(?:my|the)?\s*(?:shopping\s*)?(?:list|cart|bag|basket)\b.*$/i,'').trim() }
function stripPoliteLead(t){ return t.replace(/^(?:please|kindly)\s+/i,'').replace(/^(?:could you|can you|would you)\s+(?:please\s+)?/i,'').replace(/^(?:i\s+(?:want|would like|need)\s+to\s+)/i,'') }
function cleanTokens(words){ return words.filter(w => w && !STOPWORDS.has(w)) }

function parsePrice(text){
  const t = text.toLowerCase();
  const dollar = /\$\s*(\d+(?:\.\d+)?)/.exec(t) || /\b(\d+(?:\.\d+)?)\s*usd\b/.exec(t);
  const rupee  = /₹\s*(\d+(?:\.\d+)?)/.exec(t) || /\b(rs|inr)\s*(\d+(?:\.\d+)?)/.exec(t);
  const under  = /\b(under|below|less than)\s*(\d+(?:\.\d+)?)/.exec(t);
  const over   = /\b(over|above|more than|at least)\s*(\d+(?:\.\d+)?)/.exec(t);
  const between= /\bbetween\s*(\d+(?:\.\d+)?)\s*(?:and|to|-)\s*(\d+(?:\.\d+)?)/.exec(t);

  let min=null, max=null;

  if (between){ min = parseFloat(between[1]); max = parseFloat(between[2]); }
  if (under){ max = parseFloat(under[2]); }
  if (over){ min = parseFloat(over[2]); }

  // currency normalization to INR
  const toINR = (n, fromDollar) => fromDollar ? n*USD_TO_INR : n;
  if (dollar){ max = toINR(parseFloat(dollar[1]), true); }
  if (rupee){ const n = parseFloat(rupee[2]||rupee[1]); max = toINR(n, false); }

  return { priceMin: isFinite(min)?min:null, priceMax: isFinite(max)?max:null };
}

function parseBrand(text){
  const m = text.toLowerCase().match(/brand\s+([\w-]+)/);
  return m ? m[1] : '';
}

// --- multi-item helpers used for add/remove; search returns one query ---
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


export function parseClient(text, locale='en-IN'){
  if(!text) return {};
  let raw=text; let t=text.toLowerCase().trim();
  t=stripPoliteLead(t); t=stripTailPhrases(t);

  let intent=null;
  if (ACTIONS.search.some(w=>t.startsWith(w))) intent='search';
  if (!intent && ACTIONS.add.some(w=>t.includes(w))) intent='add';
  if (!intent && ACTIONS.remove.some(w=>t.includes(w))) intent='remove';
  if (!intent) intent='add';

  // --- SEARCH intent: return a single query object ---
  if (intent==='search'){
    const { priceMin, priceMax } = parsePrice(raw);
    const brand = parseBrand(raw);
    // remove leading search verbs for cleaner query
    const q = t.replace(/^(find|search|show|look for|show me|find me|ढूंढो|दिखाओ)\b/i,'').trim();
    return { intent:'search', q, brand, priceMin, priceMax };
  }

  // --- ADD/REMOVE path (including multi-item) ---
  t=t.replace(/^(add|buy|need|want|put|remove|delete|जोड़ो|डालो|खरीद|चाहिए|हटाओ|निकालो)\b/i,'').trim();
  const segments=t.split(/\s*(?:,|and|और)\s*/i).filter(Boolean);

  const { priceMin, priceMax } = parsePrice(raw);
  const brand = parseBrand(raw);

  if(segments.length<=1){
    const one=parseOne(t,intent); const isRemove=intent==='remove';
    return { intent, item:one.item, qty:isRemove?undefined:one.qty, unit:isRemove?undefined:one.unit, brand, priceMin, priceMax };
  }
  const actions=segments.map(seg=>{ const one=parseOne(seg,intent); return { intent, item:one.item, qty:one.qty, unit:one.unit, brand, priceMin, priceMax } });
  return { actions };
}
