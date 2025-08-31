import React, { useEffect, useMemo, useState } from 'react'
import MicButton from './components/MicButton'
import List from './components/List'
import Suggestions from './components/Suggestions'
import SearchPanel from './components/SearchPanel'
import { parseClient } from './lib/parser'
import { api } from './services/api'

export default function App() {
  const [items, setItems] = useState([])
  const [transcript, setTranscript] = useState('')
  const [locale, setLocale] = useState('en-IN')
  const [suggestions, setSuggestions] = useState([])
  const [voiceResults, setVoiceResults] = useState([])

  const apiReady = useMemo(() => !!import.meta.env.VITE_API_BASE, [])

  useEffect(() => {
    (async () => {
      try { const data = await api.getList(); setItems(data.items || []) }
      catch { const cached = JSON.parse(localStorage.getItem('list_v1') || '[]'); setItems(cached) }
      try { const s = await api.getSuggest(); setSuggestions(s || []) } catch {}
    })()
  }, [])

  useEffect(() => {
    localStorage.setItem('list_v1', JSON.stringify(items))
  }, [items])

  async function handleUtterance(text) {
    setTranscript(text)
    let parsed
    try { parsed = await api.parse(text, locale) } catch { parsed = parseClient(text, locale) }
    if (!parsed || (!parsed.intent && !parsed.actions)) return

    // SEARCH mode
    if (parsed.intent === 'search') {
      const q = parsed.q || ''
      const brand = parsed.brand || ''
      const max = parsed.priceMax ?? ''
      const min = parsed.priceMin ?? ''
      const res = await api.search(q, brand, max, min)
      setVoiceResults(res || [])
      return
    } else {
      setVoiceResults([]) // clear search results on other commands
    }

    // ADD/REMOVE mode (supports multi-item)
    const acts = parsed.actions || [parsed]
    const adds = acts.filter(a => a.intent === 'add' && a.item)
    const removes = acts.filter(a => a.intent === 'remove' && a.item)

    if (adds.length > 1) {
      const payload = adds.map(a => ({ name: a.item, qty: a.qty || 1, unit: a.unit || '', brand: a.brand || '', category: a.category || '', addedAt: Date.now() }))
      try { const data = await api.addMany(payload); setItems(data.items) }
      catch { setItems(prev => [...prev, ...payload]) }
      return
    }

    if (adds.length === 1) {
      const a = adds[0]
      const newItem = { name: a.item, qty: a.qty || 1, unit: a.unit || '', brand: a.brand || '', category: a.category || '', addedAt: Date.now() }
      try { const data = await api.addItem(newItem); setItems(data.items) }
      catch { setItems(prev => [...prev, newItem]) }
      return
    }

    for (const r of removes) {
      try { const data = await api.removeItem({ name: r.item }); setItems(data.items) }
      catch { setItems(prev => prev.filter(x => x.name.toLowerCase() !== r.item.toLowerCase())) }
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-indigo-50/30">
      <div className="max-w-xl mx-auto px-4 py-8">
        {/* Header */}
        <header className="flex items-center justify-between gap-3">
          <h1 className="text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">
            🛒 Voice Shopping
          </h1>

          {/* Segmented language toggle */}
          <div className="inline-flex p-1 bg-gray-100 rounded-full shadow-inner">
            <button
              className={`px-3 py-1 text-sm rounded-full transition ${locale==='en-IN' ? 'bg-white shadow text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
              onClick={() => setLocale('en-IN')}
              aria-label="Switch to English"
            >EN</button>
            <button
              className={`px-3 py-1 text-sm rounded-full transition ${locale==='hi-IN' ? 'bg-white shadow text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
              onClick={() => setLocale('hi-IN')}
              aria-label="हिंदी में बदलें"
            >हिं</button>
          </div>
        </header>

        {/* Mic + text box */}
        <div className="mt-5 flex items-center gap-2">
          <MicButton locale={locale} onFinal={handleUtterance} onPartial={setTranscript} />
          <div className="flex-1 relative">
            <input
              className="w-full border rounded-full px-4 py-2 text-sm bg-white/90 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
              placeholder="Or type a command… (e.g., add 2 kg potatoes • find colgate toothpaste under 150)"
              value={transcript}
              onChange={e => setTranscript(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') handleUtterance(transcript) }}
            />
            <button
              className="absolute right-1 top-1/2 -translate-y-1/2 px-3 py-1.5 text-sm rounded-full bg-indigo-600 text-white shadow hover:bg-indigo-700"
              onClick={() => handleUtterance(transcript)}
            >Go</button>
          </div>
        </div>

        {/* Heard chip */}
        <p className="inline-flex items-center gap-2 text-xs text-gray-600 bg-white/80 border rounded-full px-3 py-1 mt-2 shadow-sm">
          <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
          Heard: <span className="font-mono">{transcript || '—'}</span>
        </p>

        {/* Voice search results */}
        {voiceResults.length > 0 && (
          <section className="mt-6">
            <h2 className="text-lg font-semibold text-gray-800 mb-2">Results for “{transcript}”</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {voiceResults.map((r, idx) => (
                <div key={idx} className="border rounded-xl p-3 bg-white shadow-sm hover:shadow transition flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium text-gray-900">{r.name}</div>
                    <div className="text-xs text-gray-500">
                      {r.category}{r.brand ? ` • ${r.brand}` : ''}{r.price ? ` • ₹${r.price}` : ''}
                    </div>
                  </div>
                  <button
                    className="border rounded-full px-3 py-1 text-sm bg-indigo-600 text-white hover:bg-indigo-700"
                    onClick={async () => {
                      const data = await api.addItem({ name:r.name, qty:1, unit:'', brand:r.brand||'', category:r.category||'' })
                      setItems(data.items)
                    }}
                  >Add</button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Suggestions */}
        <section className="mt-8">
          <h2 className="text-sm font-semibold text-gray-700 mb-2">You may need</h2>
          <Suggestions items={suggestions} onAdd={async (it) => {
            try {
              const data = await api.addItem({ name: it.name, qty: 1, unit: '', brand: it.brand || '', category: it.category || '' })
              setItems(data.items)
            } catch {
              setItems(prev => [...prev, { name: it.name, qty: 1, unit: '', brand: it.brand || '', category: it.category || '', addedAt: Date.now() }])
            }
          }} />
        </section>

        {/* Search Panel */}
        <section className="mt-8">
          <SearchPanel onAdd={async (it) => {
            try {
              const data = await api.addItem({ name: it.name, qty: 1, unit: '', brand: it.brand || '', category: it.category || '' })
              setItems(data.items)
            } catch {
              setItems(prev => [...prev, { name: it.name, qty: 1, unit: '', brand: it.brand || '', category: it.category || '', addedAt: Date.now() }])
            }
          }} />
        </section>

        {/* List */}
        <section className="mt-8">
          <h2 className="text-sm font-semibold text-gray-700 mb-2">Your list</h2>
          <List
            items={items}
            onRemove={async (name) => {
              try { const data = await api.removeItem({ name }); setItems(data.items) }
              catch { setItems(prev => prev.filter(x => x.name !== name)) }
            }}
            onStep={async (name, delta) => {
              setItems(prev => prev.map(x => x.name === name ? { ...x, qty: Math.max(1, (x.qty||1)+delta) } : x))
            }}
          />
        </section>

        <footer className="text-xs text-gray-400 mt-10">
          Try: “add 2 chips and 3 biscuits”, “add bananas to my list”, “find toothpaste under ₹150”.
        </footer>
      </div>
    </div>
  )
}
