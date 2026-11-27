export type ItemKind = 'gear' | 'accessory' | 'background'
export type Slot = 'head' | 'waist' | 'wrists' | 'background'

export type ShopItem = {
  id: string
  name: string
  kind: ItemKind
  slot: Slot
  /** 0 means free and owned from the start. */
  price: number
}

export const CATALOG: ShopItem[] = [
  { id: 'headband', name: 'Headband', kind: 'gear', slot: 'head', price: 30 },
  { id: 'belt', name: 'Lifting belt', kind: 'gear', slot: 'waist', price: 80 },
  { id: 'wraps', name: 'Wrist wraps', kind: 'accessory', slot: 'wrists', price: 40 },
  { id: 'cap', name: 'Cap', kind: 'accessory', slot: 'head', price: 50 },
  { id: 'bg-dawn', name: 'Dawn ridge', kind: 'background', slot: 'background', price: 0 },
  { id: 'bg-bamboo', name: 'Misty bamboo', kind: 'background', slot: 'background', price: 100 },
  { id: 'bg-night', name: 'Night ridge', kind: 'background', slot: 'background', price: 120 },
]

export const itemById = (id: string) => CATALOG.find((item) => item.id === id)
