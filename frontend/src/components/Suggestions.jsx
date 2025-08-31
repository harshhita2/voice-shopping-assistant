import React from 'react'

export default function Suggestions({ items=[], onAdd }) {
  if (!items.length) return null
  return (
    <div className="flex gap-3 overflow-x-auto pb-1">
      {items.map((it, i) => (
        <button
          key={i}
          onClick={() => onAdd(it)}
          className="min-w-[160px] text-left bg-white border rounded-xl p-3 shadow-sm hover:shadow transition hover:-translate-y-0.5"
        >
          <div className="text-sm font-medium text-gray-900">{it.name}</div>
          <div className="text-xs text-gray-500">{it.category}{it.brand ? ` • ${it.brand}` : ''}</div>
        </button>
      ))}
    </div>
  )
}
