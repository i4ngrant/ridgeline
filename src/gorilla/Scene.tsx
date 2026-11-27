import type { ReactNode } from 'react'

// Backgrounds are scenery behind the gorilla: a sky and a ridge it stands on.
// `progress` (0..1) warms the dawn sky; it is how the Today screen shows a session filling up.
type SceneId = 'bg-dawn' | 'bg-bamboo' | 'bg-night'

const RIDGE = 'M0 150 C50 140 90 128 140 128 C170 128 180 120 200 120 C220 120 236 126 270 130 C310 134 340 128 400 134 L400 200 L0 200Z'

const SKY: Record<SceneId, string> = {
  'bg-dawn': 'linear-gradient(180deg,#1A2230 0%,#2C3340 45%,#7A5A3A 82%,#F0A63A 100%)',
  'bg-bamboo': 'linear-gradient(180deg,#1C2A22 0%,#2E4434 55%,#6F8A63 100%)',
  'bg-night': 'linear-gradient(180deg,#070B16 0%,#121B33 60%,#25304F 100%)',
}

function Scenery({ id }: { id: SceneId }) {
  if (id === 'bg-bamboo') {
    return (
      <g>
        {[30, 62, 318, 352, 378].map((x, i) => (
          <g key={x} opacity={i % 2 ? 0.55 : 0.8}>
            <path d={`M${x} 0 L${x + 7} 0 L${x + 8} 150 L${x - 1} 150 Z`} fill="#1E2E22" />
            {[30, 70, 110].map((y) => (
              <path key={y} d={`M${x - 1} ${y + i * 6} L${x + 8} ${y + i * 6}`} stroke="#3B553F" strokeWidth="1.4" />
            ))}
            <path d={`M${x + 7} ${40 + i * 8} C${x + 20} ${34 + i * 8} ${x + 30} ${38 + i * 8} ${x + 36} ${46 + i * 8} C${x + 26} ${44 + i * 8} ${x + 16} ${44 + i * 8} ${x + 7} ${44 + i * 8} Z`} fill="#2E4434" />
          </g>
        ))}
        <path d="M0 108 C90 96 170 112 250 102 C320 94 370 104 400 100 L400 140 L0 140 Z" fill="#C9D3C2" opacity=".12" />
      </g>
    )
  }
  if (id === 'bg-night') {
    const stars = [[40, 22, 1.2], [92, 48, 0.9], [150, 18, 1.1], [236, 36, 0.8], [282, 14, 1.3], [330, 54, 0.9], [372, 26, 1], [60, 80, 0.7], [310, 92, 0.8]]
    return (
      <g>
        {stars.map(([x, y, r]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="#E8EDF7" opacity=".85" />
        ))}
        <path d="M330 30 C320 32 314 42 318 52 C322 60 332 63 340 59 C332 57 326 50 326 42 C326 37 328 33 330 30 Z" fill="#E8E2C8" />
      </g>
    )
  }
  return null
}

export function Scene({ id, progress = 1, children, className }: { id: string; progress?: number; children: ReactNode; className?: string }) {
  const scene: SceneId = id in SKY ? (id as SceneId) : 'bg-dawn'
  // Dawn brightens from pre-dawn (0.25) to full first light (1) as progress rises.
  const light = scene === 'bg-dawn' ? 0.25 + 0.75 * Math.min(Math.max(progress, 0), 1) : 1
  return (
    <div className={`relative overflow-hidden rounded-2xl ${className ?? ''}`} style={{ background: SKY[scene] }}>
      {scene === 'bg-dawn' && (
        <div className="absolute inset-0 bg-[#121611] transition-opacity duration-700" style={{ opacity: 1 - light }} aria-hidden="true" />
      )}
      <svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <Scenery id={scene} />
        <path d={RIDGE} fill="#0E120D" />
      </svg>
      {children}
    </div>
  )
}
