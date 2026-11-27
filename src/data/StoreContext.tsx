import { createContext, useContext, useState, type ReactNode } from 'react'
import { createStore, type GymStore } from './store'

const StoreContext = createContext<GymStore | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [store] = useState(createStore)
  // Dev only: lets visual checks put the app into states (bananas, owned items) without clicking through.
  if (import.meta.env.DEV) Object.assign(window, { __gymStore: store })
  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>
}

export function useStore(): GymStore {
  const store = useContext(StoreContext)
  if (!store) throw new Error('useStore needs a StoreProvider above it')
  return store
}
