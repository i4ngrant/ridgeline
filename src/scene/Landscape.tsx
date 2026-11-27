import { useId, type ReactNode } from 'react'
import type { SceneId } from '../data/types'
import { layersShown } from './reveal'
import { SCENE_DEFS } from './scenes'
import { H, W } from './terrain'
import './scene.css'

// Stars are fixed so the night sky is the same every visit.
const STARS: [number, number, number][] = [[34, 18, 0.9], [78, 40, 0.6], [126, 14, 0.8], [168, 52, 0.5], [212, 24, 0.7], [254, 46, 0.5], [318, 16, 0.9], [356, 38, 0.6], [384, 64, 0.5], [52, 70, 0.5]]

/**
 * A layered landscape. `light` (0.25..1) moves it from pre-dawn to first light;
 * `reveal` (0..1) draws layers in back to front, leaving the rest as faint outlines.
 */
export function Landscape({ scene, light, reveal = 1, frame, className, children, label }: {
  scene: SceneId
  /** Crop of the 400×200 scene to show, as a viewBox; the icon uses this to centre a peak. */
  frame?: [number, number, number, number]
  light: number
  reveal?: number
  className?: string
  children?: ReactNode
  /** Accessible description; omit when the scene is decoration next to text that says the same. */
  label?: string
}) {
  const def = SCENE_DEFS[scene]
  const uid = useId().replace(/:/g, '')
  const shown = layersShown(reveal, def.layers.length)
  const dark = 1 - light
  // The sun climbs from below the far range to clear of it over the session.
  const sunY = 150 - 92 * ((light - 0.25) / 0.75)
  const [zenith, mid, low, horizon] = def.sky

  return (
    <div className={`relative overflow-hidden rounded-2xl ${className ?? ''}`} role={label ? 'img' : undefined} aria-label={label}>
      <svg viewBox={frame ? frame.join(' ') : `0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={zenith} />
            <stop offset=".32" stopColor={mid} />
            <stop offset=".52" stopColor={low} />
            <stop offset=".66" stopColor={horizon} />
          </linearGradient>
          <radialGradient id={`${uid}-sun`}>
            <stop offset="0" stopColor={def.sun.color} stopOpacity=".95" />
            <stop offset=".18" stopColor={def.sun.color} stopOpacity=".7" />
            <stop offset=".22" stopColor={def.sun.color} stopOpacity=".28" />
            <stop offset="1" stopColor={def.sun.color} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${uid}-mist`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#d9ded3" stopOpacity="0" />
            <stop offset=".5" stopColor="#d9ded3" stopOpacity="1" />
            <stop offset="1" stopColor="#d9ded3" stopOpacity="0" />
          </linearGradient>
          <filter id={`${uid}-soft`} x="-10%" y="-100%" width="120%" height="300%">
            <feGaussianBlur stdDeviation="2.5" />
          </filter>
          {def.sea && (
            <linearGradient id={`${uid}-sea`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={def.sea.top} />
              <stop offset="1" stopColor={def.sea.bottom} />
            </linearGradient>
          )}
          {def.layers.map((l, i) => l.detail && (
            <clipPath key={i} id={`${uid}-clip${i}`}>
              <path d={l.d} />
            </clipPath>
          ))}
        </defs>

        <rect width={W} height={H} fill={`url(#${uid}-sky)`} />
        <rect width={W} height={H} fill="#0b0f0b" className="scene-ease" style={{ opacity: dark * 0.92 }} />
        <g className="scene-ease" style={{ opacity: Math.max(0, dark * 1.4 - 0.25) }}>
          {STARS.map(([x, y, r]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="#e8edf2" />)}
        </g>
        <g className="scene-ease" style={{ transform: `translateY(${sunY}px)`, opacity: 0.35 + 0.65 * light }}>
          <circle cx={def.sun.x} cy={0} r={46} fill={`url(#${uid}-sun)`} />
        </g>

        {def.sea && (
          <g>
            <rect y={def.sea.y} width={W} height={H - def.sea.y} fill={`url(#${uid}-sea)`} />
            {/* Broken glints under the sun, thinning toward the shore. */}
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <rect key={i} x={def.sun.x - 14 + ((i * 7) % 11) - i * 1.5} y={def.sea!.y + 3 + i * 5.5} width={28 - i * 2.4 + ((i * 5) % 7)} height={1.1} rx={0.5} fill={def.sun.color} className="scene-ease" style={{ opacity: (0.5 - i * 0.06) * light }} />
            ))}
            <rect y={def.sea.y} width={W} height={H - def.sea.y} fill="#0b0f0b" className="scene-ease" style={{ opacity: dark * 0.7 }} />
          </g>
        )}

        {def.layers.map((l, i) => {
          const on = i < shown
          return (
            <g key={i}>
              <path
                d={l.d}
                fill={l.fill}
                stroke="#d9ded3"
                strokeWidth={0.6}
                vectorEffect="non-scaling-stroke"
                className="scene-ease"
                style={{ fillOpacity: on ? 1 : 0, strokeOpacity: on ? 0 : 0.16 }}
              />
              {l.detail?.map((dt, k) => (
                <path key={k} d={dt.d} fill={dt.fill} clipPath={`url(#${uid}-clip${i})`} className="scene-ease" style={{ opacity: on ? dt.opacity * (0.45 + 0.55 * light) : 0 }} />
              ))}
              {def.mist.filter((m) => m.after === i).map((m) => (
                <rect key={m.y} className="scene-mist" x={-30} y={m.y - m.h / 2} width={W + 60} height={m.h} rx={m.h / 2} fill={`url(#${uid}-mist)`} filter={`url(#${uid}-soft)`} style={{ opacity: on ? m.opacity * (0.3 + 0.7 * light) : 0 }} />
              ))}
            </g>
          )
        })}
        {/* Night falls on the land too, a little less than on the sky so the silhouettes still read. */}
        <rect width={W} height={H} fill="#0b0f0b" className="scene-ease" style={{ opacity: dark * 0.45 }} pointerEvents="none" />
      </svg>
      {children}
    </div>
  )
}
