import React, { useEffect, useState } from 'react'
import { api } from '../services/api'

export default function SearchPanel({ onAdd }) {
  const [q, setQ] = useState('')
  const [brand, setBrand] = useState('')
  const [max, setMax] = useState('')
  const [results, setResults] = useState([])

  async function search() {
    const data = await api.search(q, brand, max)
    setResults(data || [])
  }
  useEffect(() => { search() }, [])

  return (
    <div className="bg-white border rounded-2xl p-4 shadow-sm">
      <div className="flex flex-wrap gap-2">
        <input className="flex-1 min-w-[160px] border rounded-full px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
               placeholder="item or category" value={q} onChange={e => setQ(e.target.value)} />
        <input className="w-40 border rounded-full px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
               placeholder="brand" value={brand} onChange={e => setBrand(e.target.value)} />
        <input className="w-40 border rounded-full px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
               placeholder="max price (₹)" value={max} onChange={e => setMax(e.target.value)} />
        <button className="px-4 py-2 text-sm rounded-full bg-indigo-600 text-white shadow hover:bg-indigo-700"
                onClick={search}>Search</button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
        {results.map((r, idx) => (
          <div key={idx} className="border rounded-xl p-3 bg-white shadow-sm hover:shadow transition flex items-center justify-between">
            <div>
              <div className="text-sm font-medium text-gray-900">{r.name}</div>
              <div className="text-xs text-gray-500">{r.category}{r.brand ? ` • ${r.brand}` : ''}{r.price ? ` • ₹${r.price}` : ''}</div>
            </div>
            <button className="border rounded-full px-3 py-1 text-sm bg-indigo-600 text-white hover:bg-indigo-700"
                    onClick={() => onAdd(r)}>Add</button>
          </div>
        ))}
      </div>
    </div>
  )
}
