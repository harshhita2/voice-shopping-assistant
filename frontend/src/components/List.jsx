import React from 'react'

export default function List({ items, onRemove, onStep }) {
  const grouped = items.reduce((acc, it) => {
    const k = (it.category || 'misc').toLowerCase()
    acc[k] = acc[k] || []
    acc[k].push(it)
    return acc
  }, {})
  const cats = Object.keys(grouped).sort()

  return (
    <div className="space-y-5">
      {cats.map(cat => (
        <div key={cat}>
          <h3 className="text-xs uppercase tracking-wider text-gray-500 mb-2">{cat}</h3>
          <div className="space-y-2">
            {grouped[cat].map(it => (
              <div key={it.name}
                   className="bg-white border rounded-xl p-3 shadow-sm hover:shadow transition flex items-center justify-between">
                <div className="min-w-0">
                  <div className="font-medium text-gray-900 truncate">{it.name}</div>
                  <div className="text-xs text-gray-500">
                    {it.brand || ''} {it.unit ? `• ${it.qty||1} ${it.unit}` : `• ${it.qty||1}`}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    className="h-8 w-8 rounded-full border bg-white hover:bg-gray-50"
                    onClick={() => onStep(it.name, -1)}
                    aria-label="Decrease quantity"
                  >−</button>
                  <span className="text-sm font-semibold w-6 text-center">{it.qty || 1}</span>
                  <button
                    className="h-8 w-8 rounded-full border bg-white hover:bg-gray-50"
                    onClick={() => onStep(it.name, +1)}
                    aria-label="Increase quantity"
                  >+</button>
                  <button
                    className="h-8 w-8 rounded-full border text-gray-600 hover:text-red-600 hover:border-red-300"
                    onClick={() => onRemove(it.name)}
                    aria-label={`Remove ${it.name}`}
                  >🗑️</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
      {items.length === 0 && (
        <p className="text-sm text-gray-500 bg-white/70 border rounded-xl p-4 text-center">
          Your list is empty. Try adding something by voice.
        </p>
      )}
    </div>
  )
}
