import React, { useEffect, useRef, useState } from 'react'
import { getRecognizer } from '../lib/speech'

export default function MicButton({ locale='en-IN', onFinal, onPartial }) {
  const [listening, setListening] = useState(false)
  const recRef = useRef(null)

  useEffect(() => {
    recRef.current = getRecognizer(locale, (txt, isFinal) => {
      if (isFinal) onFinal && onFinal(txt)
      else onPartial && onPartial(txt)
    })
    return () => { recRef.current && recRef.current.stop && recRef.current.stop() }
  }, [locale])

  function toggle() {
    if (!recRef.current) return
    if (listening) { recRef.current.stop(); setListening(false) }
    else { recRef.current.start(); setListening(true) }
  }

  return (
    <button
      onClick={toggle}
      className={`relative select-none rounded-full px-4 py-2 text-sm font-medium shadow-sm transition
        ${listening
          ? 'bg-red-600 text-white ring-4 ring-red-100 animate-pulse'
          : 'bg-indigo-600 text-white hover:bg-indigo-700 ring-4 ring-indigo-100'
        }`}
      aria-pressed={listening}
      aria-label={listening ? 'Stop listening' : 'Start listening'}
      title={listening ? 'Stop' : 'Speak'}
    >
      {listening ? '⏹ Listening…' : '🎙️ Speak'}
    </button>
  )
}
