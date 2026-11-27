import type { GorillaStage } from '../data/types'

// Wearables are drawn in each stage's own (unscaled) coordinates and rendered inside the
// same scaled group as the body, so they follow the stage's true size automatically.
// Only what differs per stage lives here: crown height, waist width, wrist positions.
const FIT: Record<GorillaStage, { crown: number; waist: [number, number]; wristL: [number, number]; wristR: [number, number] }> = {
  0: { crown: 21, waist: [73, 127], wristL: [41, 55], wristR: [145, 159] },
  1: { crown: 21, waist: [67, 133], wristL: [36, 57], wristR: [143, 164] },
  2: { crown: 8, waist: [59, 141], wristL: [28, 57], wristR: [143, 172] },
}

function Headband() {
  return (
    <g>
      <path d="M61 41 C80 33 120 33 139 41 L140 48 C120 41 80 41 60 48 Z" fill="#B4553A" />
      <path d="M62 43 C80 36 120 36 138 43" stroke="#D9785A" strokeWidth="1" fill="none" opacity=".8" />
      {/* knot tails trailing off the right side */}
      <path d="M138 43 C146 44 151 49 153 56 C148 53 144 50 139 48 Z" fill="#9A4630" />
      <path d="M139 46 C147 50 149 57 147 64 C144 58 141 53 138 49 Z" fill="#B4553A" />
    </g>
  )
}

function Cap({ crown }: { crown: number }) {
  const top = crown - 8
  return (
    <g>
      <path d={`M63 46 C62 ${top + 14} 80 ${top} 100 ${top} C120 ${top} 138 ${top + 14} 137 46 C120 40 80 40 63 46 Z`} fill="#3E5A3A" />
      <path d={`M100 ${top} L100 44`} stroke="#2C4229" strokeWidth="1.1" />
      <path d={`M78 ${top + 8} C76 ${top + 20} 76 34 77 43 M122 ${top + 8} C124 ${top + 20} 124 34 123 43`} stroke="#2C4229" strokeWidth="1" fill="none" opacity=".8" />
      <path d={`M98 ${top - 0.5} C98 ${top - 3} 102 ${top - 3} 102 ${top - 0.5} Z`} fill="#9FB58A" />
      {/* brim, seen from the front */}
      <path d="M60 45 C78 40 122 40 140 45 C132 53 68 53 60 45 Z" fill="#2F472C" />
      <path d="M64 46 C80 42 120 42 136 46" stroke="#9FB58A" strokeWidth=".9" fill="none" opacity=".6" />
    </g>
  )
}

function Belt({ waist: [l, r] }: { waist: [number, number] }) {
  return (
    <g>
      <path d={`M${l} 148 C${l + 18} 152 ${r - 18} 152 ${r} 148 L${r} 160 C${r - 18} 164 ${l + 18} 164 ${l} 160 Z`} fill="#6B4A2E" />
      <path d={`M${l + 2} 151 C${l + 18} 155 ${r - 18} 155 ${r - 2} 151`} stroke="#8C6844" strokeWidth=".9" fill="none" />
      <path d="M92 149.5 L108 149.5 L108 162.5 L92 162.5 Z" fill="none" stroke="#C9A24A" strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M100 151 L100 161" stroke="#C9A24A" strokeWidth="1.6" strokeLinecap="round" />
    </g>
  )
}

function Wrap({ x: [l, r] }: { x: [number, number] }) {
  return (
    <g>
      <path d={`M${l - 1} 180 L${r + 1} 181 L${r + 1} 190 L${l - 1} 189 Z`} fill="#D9DED3" />
      <path d={`M${l - 1} 183.5 L${r + 1} 184.5 M${l - 1} 186.5 L${r + 1} 187.5`} stroke="#F0A63A" strokeWidth="1.1" />
    </g>
  )
}

export function ItemLayer({ stage, equipped }: { stage: GorillaStage; equipped: readonly string[] }) {
  const fit = FIT[stage]
  const has = (id: string) => equipped.includes(id)
  return (
    <g className="items">
      {has('belt') && <Belt waist={fit.waist} />}
      {has('wraps') && (
        <>
          <Wrap x={fit.wristL} />
          <Wrap x={fit.wristR} />
        </>
      )}
      {has('headband') && <Headband />}
      {has('cap') && <Cap crown={fit.crown} />}
    </g>
  )
}
