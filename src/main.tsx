import { Component, type ReactNode, StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'
import { makeWood } from './wood'
import { cleanOldGames } from './db'

makeWood()
void cleanOldGames()

// Den screame-Startbildschirm kurz stehen lassen, dann die App zeigen.
const started = performance.now()
const root = document.getElementById('root')!
class Fehlergrenze extends Component<{ children: ReactNode }, { err: string }> {
  state = { err: '' }
  static getDerivedStateFromError(e: unknown) { return { err: String((e as Error)?.message || e) } }
  componentDidCatch(e: unknown) { (window as unknown as { __zeigeFehler?: (m: string) => void }).__zeigeFehler?.('App: ' + String((e as Error)?.message || e)) }
  render() {
    if (!this.state.err) return this.props.children
    return (
      <div className="tisch fixed inset-0 flex flex-col items-center justify-center gap-5 p-6 text-center">
        <div className="h2">Da hat etwas nicht geklappt.</div>
        <p className="text-[19px] text-ink2">Dein Spielstand ist gespeichert.</p>
        <button className="btn btn-primary" onClick={() => location.reload()}>Neu laden</button>
      </div>
    )
  }
}
const show = () => createRoot(root).render(<StrictMode><Fehlergrenze><App /></Fehlergrenze></StrictMode>)
setTimeout(show, Math.max(0, 900 - (performance.now() - started)))

// Kein Zoomen der ganzen Seite per Doppeltipp oder Geste, das stört beim Puzzeln.
document.addEventListener('gesturestart', (e) => e.preventDefault())
document.addEventListener('contextmenu', (e) => e.preventDefault())
document.addEventListener('dblclick', (e) => e.preventDefault())
// Zoomen mit zwei Fingern nur im Puzzle selbst, nicht für die ganze Seite
document.addEventListener('touchmove', (e) => { if (e.touches.length > 1 && e.cancelable) e.preventDefault() }, { passive: false })

// Nur beim Entwickeln: ?vorschauBauen rendert alle 3D-Vorschaubilder neu und legt sie in public/modelle ab.
if (import.meta.env.DEV && location.search.includes('vorschauBauen')) {
  void (async () => {
    const [{ MODELS }, { renderPreview }] = await Promise.all([import('./three/models'), import('./three/stage')])
    for (const m of MODELS) {
      const blob = await renderPreview(m.id)
      if (blob) await fetch(`/__vorschau/${m.id}`, { method: 'POST', body: blob })
    }
    document.title = 'Vorschau fertig'
  })()
}

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  // Neue Versionen kommen still im Hintergrund und sind beim nächsten Öffnen da.
  // Kein automatisches Neuladen mehr: das hat mitten im Puzzeln oder beim ersten Start gestört.
  window.addEventListener('load', () => { void navigator.serviceWorker.register('sw.js').then((r) => r.update()).catch(() => {}) })
}
