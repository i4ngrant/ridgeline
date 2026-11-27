import type { GorillaStage } from '../data/types'
import { AdultArt } from './AdultArt'
import { BabyArt } from './BabyArt'
import { GrowingArt } from './GrowingArt'
import { ItemLayer } from './Items'
import './gorilla.css'

const STAGE_LABEL: Record<GorillaStage, string> = {
  0: 'Your gorilla, a skinny baby',
  1: 'Your gorilla, growing',
  2: 'Your gorilla, a strong adult',
}

// Every stage is drawn on the same 200x220 grid with feet on one line, so swapping
// stages in place shows real growth rather than a re-scaled picture.
const ART: Record<GorillaStage, () => React.JSX.Element> = { 0: BabyArt, 1: GrowingArt, 2: AdultArt }

// True size relative to the adult, scaled about the feet (x 100, y 209) so the baseline never moves.
const SIZE: Record<GorillaStage, number> = { 0: 0.8, 1: 0.9, 2: 1 }

/** Crops for shop thumbnails, so a small item fills the frame where it is worn. */
const FOCUS = { whole: [0, 0, 200, 220], head: [45, 0, 110, 100], waist: [40, 110, 120, 70], wrists: [15, 150, 170, 60] } as const

/** Scales a crop about the feet the same way the body is scaled, so it lands on the right spot at every stage. */
function viewBoxFor(focus: keyof typeof FOCUS, stage: GorillaStage): string {
  if (focus === 'whole') return FOCUS.whole.join(' ')
  const [x, y, w, h] = FOCUS[focus]
  const k = SIZE[stage]
  return [100 + k * (x - 100), 209 + k * (y - 209), k * w, k * h].join(' ')
}

type Props = { stage: GorillaStage; equipped?: readonly string[]; focus?: keyof typeof FOCUS; className?: string }

export function Gorilla({ stage, equipped = [], focus = 'whole', className }: Props) {
  const Art = ART[stage]
  return (
    <svg viewBox={viewBoxFor(focus, stage)} role="img" aria-label={STAGE_LABEL[stage]} className={`gorilla ${className ?? ''}`}>
      <g transform={`translate(100 209) scale(${SIZE[stage]}) translate(-100 -209)`}>
        <Art />
        <ItemLayer stage={stage} equipped={equipped} />
      </g>
    </svg>
  )
}
