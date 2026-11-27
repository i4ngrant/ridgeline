import { MotionConfig } from 'framer-motion'
import { useState } from 'react'
import { StoreProvider } from './data/StoreContext'
import { History } from './screens/History'
import { Splits } from './screens/Splits'
import { Today } from './screens/Today'
import { Week } from './screens/Week'

type Tab = 'today' | 'split' | 'history' | 'week'
const TABS: { id: Tab; label: string }[] = [
  { id: 'today', label: 'Today' },
  { id: 'split', label: 'Split' },
  { id: 'history', label: 'History' },
  { id: 'week', label: 'Week' },
]

export default function App() {
  const [tab, setTab] = useState<Tab>('today')
  return (
    <StoreProvider>
      {/* "user" honours prefers-reduced-motion for every Framer animation in the app. */}
      <MotionConfig reducedMotion="user">
        <main className="min-h-dvh">
          {tab === 'today' ? (
            <Today />
          ) : tab === 'split' ? (
            <Splits />
          ) : tab === 'history' ? (
            <History onStart={() => setTab('today')} />
          ) : (
            <Week onStart={() => setTab('today')} />
          )}
        </main>
        <nav aria-label="Main" className="fixed inset-x-0 bottom-0 border-t border-[#222a20] bg-basalt-deep/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
          <ul className="mx-auto grid h-16 max-w-[560px] grid-cols-4">
            {TABS.map((t) => (
              <li key={t.id}>
                <button
                  type="button"
                  onClick={() => setTab(t.id)}
                  aria-current={tab === t.id ? 'page' : undefined}
                  className={`h-full w-full text-[13px] font-medium transition-colors ${tab === t.id ? 'text-mist-bright' : 'text-mist-dim hover:text-mist'}`}
                >
                  {t.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </MotionConfig>
    </StoreProvider>
  )
}
