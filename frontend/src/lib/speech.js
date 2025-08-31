export function getRecognizer(locale='en-IN', onResult) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition
  if (!SR) { return { start(){}, stop(){} } }
  const rec = new SR()
  rec.lang = locale
  rec.interimResults = true
  rec.continuous = false
  rec.onresult = (e) => {
    let text = '', isFinal = false
    for (let i = e.resultIndex; i < e.results.length; i++) {
      text = e.results[i][0].transcript.trim()
      isFinal = e.results[i].isFinal
    }
    onResult && onResult(text, isFinal)
  }
  rec.onerror = () => {}
  return rec
}
