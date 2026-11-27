import { useId } from 'react'

// Stage 1: growing. Same face and 200x220 grid as stage 0; fuller torso and limbs, ribs gone. Drawn on a 200x220 grid shared by every stage, feet on y≈209,
// so stages can be swapped in place and compared at one scale.
export function GrowingArt() {
  const p = useId().replace(/:/g, '')
  return (
    <>
<defs>
  <g id={`${p}sil`}>
    {/* arms behind legs */}
    <path d="M68 93 C54 94 46 106 44 122 C42 134 40 144 40 154 C38 168 38 178 38 188 L37 197 L56 199 C56 187 57 175 59 163 C60 153 62 145 64 137 C67 124 72 114 80 106 Z"/>
    <path d="M 132 93 C 146 94 154 106 156 122 C 158 134 160 144 160 154 C 162 168 162 178 162 188 L 163 197 L 144 199 C 144 187 143 175 141 163 C 140 153 138 145 136 137 C 133 124 128 114 120 106 Z"/>
    {/* elbow tufts */}
    <path d="M49 136 C45 137 43 140 44 143 C46 141 48 141 49 142 C47 144 47 146 48 148 C49 145 50 143 51 142 Z"/>
    <path d="M151 136 C155 137 157 140 156 143 C154 141 152 141 151 142 C153 144 153 146 152 148 C151 145 150 143 149 142 Z"/>
    {/* torso */}
    <path d="M66 91 C60 106 61 126 64 140 C66 156 72 170 82 178 C92 185 108 185 118 178 C128 170 134 156 136 140 C139 126 140 106 134 91 C122 84 78 84 66 91 Z"/>
    {/* legs */}
    <path d="M84 156 C68 156 57 166 56 179 C55 192 63 202 76 205 L95 206 C97 197 95 190 89 186 C93 178 93 165 84 156 Z"/>
    <path d="M 116 156 C 132 156 143 166 144 179 C 145 192 137 202 124 205 L 105 206 C 103 197 105 190 111 186 C 107 178 107 165 116 156 Z"/>
    {/* head with crown tuft and cheek tufts */}
    <path d="M100 21 C122 21 140 35 142 56 C144 74 136 91 120 97 C112 100 88 100 80 97 C64 91 56 74 58 56 C60 35 78 21 100 21 Z"/>
    <path d="M95 23 C93 18 96 13.5 101.5 13 C98.5 15 97.5 18.5 99 23 Z"/><path d="M100.5 23 C101 18.5 104.5 16 109 17.5 C105.5 18.5 104 20.5 104.5 23.5 Z"/><path d="M91 25 C88.5 22 89 18.5 92.5 17 C91 19.5 91.5 22 94 24.5 Z"/>
    <path d="M60 72 C56 73 54 76 55 79 C57 77 59 77 60 78 C58 80 58 82 59 84 C61 81 62 79 64 78 Z"/>
    <path d="M140 72 C144 73 146 76 145 79 C143 77 141 77 140 78 C142 80 142 82 141 84 C139 81 138 79 136 78 Z"/>
  </g>
  <linearGradient id={`${p}fur`} x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stopColor="#4B443D"/><stop offset=".55" stopColor="#2F2A25"/><stop offset="1" stopColor="#1E1A17"/>
  </linearGradient>
  <radialGradient id={`${p}furHi`} cx=".62" cy=".18" r=".45">
    <stop offset="0" stopColor="#6B6055" stopOpacity=".55"/><stop offset="1" stopColor="#6B6055" stopOpacity="0"/>
  </radialGradient>
  <linearGradient id={`${p}rim`} x1="1" y1="0" x2="0" y2="1">
    <stop offset="0" stopColor="#FFD08A"/><stop offset=".6" stopColor="#F0A63A"/><stop offset="1" stopColor="#F0A63A" stopOpacity="0"/>
  </linearGradient>
  <mask id={`${p}rimMask`} maskUnits="userSpaceOnUse" x="0" y="0" width="200" height="220">
    <use href={`#${p}sil`} fill="#fff"/>
    <use href={`#${p}sil`} fill="#000" transform="translate(-1.5 1.3)"/>
  </mask>
  <linearGradient id={`${p}skin`} x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stopColor="#3B3430"/><stop offset=".6" stopColor="#4A403A"/><stop offset="1" stopColor="#3A322D"/>
  </linearGradient>
  <radialGradient id={`${p}muzzle`} cx=".5" cy=".35" r=".6">
    <stop offset="0" stopColor="#6A5D54"/><stop offset="1" stopColor="#463C36"/>
  </radialGradient>
  <filter id={`${p}soft`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2"/></filter>
</defs>

{/* contact shadow */}
<path d="M34 207 C60 201 140 201 166 207 C140 213 60 213 34 207 Z" fill="#000" opacity=".45" filter={`url(#${p}soft)`}/>

<g className="body">
  <use href={`#${p}sil`} fill={`url(#${p}fur)`}/>
  <use href={`#${p}sil`} fill={`url(#${p}furHi)`}/>
  {/* head shadow on chest, belly shading, skinny ribs */}
  <path d="M76 98 C86 106 114 106 124 98 C122 110 78 110 76 98 Z" fill="#000" opacity=".35" filter={`url(#${p}soft)`}/>
  <path d="M86 140 C88 160 112 160 114 140 C114 156 108 170 100 170 C92 170 86 156 86 140 Z" fill="#5A5047" opacity=".35"/>
  {/* leg/arm separation shading */}
  <path d="M86 162 C91 169 92 179 90 187" stroke="#15120F" strokeWidth="1.4" fill="none" opacity=".6"/>
  <path d="M114 162 C109 169 108 179 110 187" stroke="#15120F" strokeWidth="1.4" fill="none" opacity=".6"/>
  {/* rim light from the dawn */}
  <rect width="200" height="220" fill={`url(#${p}rim)`} mask={`url(#${p}rimMask)`} opacity=".75"/>

  {/* hands */}
  <path d="M38 196 C37 190 44 187.5 50 188.5 C55 189.5 58 193 57.5 198 C57.5 201 56.5 203.5 55 205 C54 202.5 51.5 202.5 51 205.5 C50 202.5 47 202.5 46.5 205.5 C45.5 202.5 42.5 202.5 42 205.5 C41 203 38.5 203 38 205 C36.8 202.5 37 199 38 196 Z" fill={`url(#${p}skin)`} transform="translate(-2 0)"/>
  <path d="M42.2 199.5 C42.6 201 42.6 202.4 42.2 203.6 M46.7 199 C47.1 200.6 47.1 202.2 46.7 203.6 M51.2 199 C51.6 200.6 51.6 202.2 51.2 203.6" stroke="#1E1916" strokeWidth=".8" fill="none" strokeLinecap="round" opacity=".8" transform="translate(-2 0)"/><path d="M41 191 C45 189.5 50 189.5 54 191.5" stroke="#6E6157" strokeWidth=".8" fill="none" strokeLinecap="round" opacity=".7" transform="translate(-2 0)"/>
  <path d="M162 196 C163 190 156 187.5 150 188.5 C145 189.5 142 193 142.5 198 C142.5 201 143.5 203.5 145 205 C146 202.5 148.5 202.5 149 205.5 C150 202.5 153 202.5 153.5 205.5 C154.5 202.5 157.5 202.5 158 205.5 C159 203 161.5 203 162 205 C163.2 202.5 163 199 162 196 Z" fill={`url(#${p}skin)`} transform="translate(2 0)"/>
  <path d="M157.8 199.5 C157.4 201 157.4 202.4 157.8 203.6 M153.3 199 C152.9 200.6 152.9 202.2 153.3 203.6 M148.8 199 C148.4 200.6 148.4 202.2 148.8 203.6" stroke="#1E1916" strokeWidth=".8" fill="none" strokeLinecap="round" opacity=".8" transform="translate(2 0)"/><path d="M159 191 C155 189.5 150 189.5 146 191.5" stroke="#6E6157" strokeWidth=".8" fill="none" strokeLinecap="round" opacity=".7" transform="translate(2 0)"/>
  {/* feet */}
  <path d="M71 202 C71 196.5 80 195 88 196.5 C91 197 92.5 199 92 201.5 C95 200 99 201 99.5 204 C100 207 97.5 209 94.5 209 L76.5 209 C74.5 209 74 207.5 73 207.5 C71.5 207 70.8 204.5 71 202 Z" fill={`url(#${p}skin)`}/>
  <path d="M76.5 205 C76.8 206.6 76.8 207.8 76.5 208.6 M80.5 204.6 C80.8 206.3 80.8 207.6 80.5 208.6 M84.5 204.6 C84.8 206.3 84.8 207.6 84.5 208.6 M91.5 202 C92.5 204.5 92.5 206.8 91.8 208.6" stroke="#1E1916" strokeWidth=".8" fill="none" strokeLinecap="round" opacity=".8"/>
  <path d="M129 202 C129 196.5 120 195 112 196.5 C109 197 107.5 199 108 201.5 C105 200 101 201 100.5 204 C100 207 102.5 209 105.5 209 L123.5 209 C125.5 209 126 207.5 127 207.5 C128.5 207 129.2 204.5 129 202 Z" fill={`url(#${p}skin)`}/>
  <path d="M123.5 205 C123.2 206.6 123.2 207.8 123.5 208.6 M119.5 204.6 C119.2 206.3 119.2 207.6 119.5 208.6 M115.5 204.6 C115.2 206.3 115.2 207.6 115.5 208.6 M108.5 202 C107.5 204.5 107.5 206.8 108.2 208.6" stroke="#1E1916" strokeWidth=".8" fill="none" strokeLinecap="round" opacity=".8"/>

  {/* ears */}
  <path d="M61 57 C53 54 50 67 58 72 C60 68 61 62 61 57 Z" fill={`url(#${p}skin)`}/>
  <path d="M139 57 C147 54 150 67 142 72 C140 68 139 62 139 57 Z" fill={`url(#${p}skin)`}/>

  {/* face */}
  <path d="M73 47 C82 40 118 40 127 47 C133 54 131 64 126 70 C133 78 131 92 118 96 C110 99 90 99 82 96 C69 92 67 78 74 70 C69 64 67 54 73 47 Z" fill={`url(#${p}skin)`}/>
  <path d="M78 73 C80 66 120 66 122 73 C127 82 124 93 115 95 C108 97 92 97 85 95 C76 93 73 82 78 73 Z" fill={`url(#${p}muzzle)`}/>
  {/* brow ridge */}
  <path d="M75 52 C84 45 116 45 125 52 C121 55 111 54 100 55 C89 54 79 55 75 52 Z" fill="#544941"/>
  <path d="M76 50 C86 45 114 45 124 50" stroke="#7A6C61" strokeWidth="1" fill="none" strokeLinecap="round" opacity=".8"/>
  <path d="M79 60 C82 55.5 93 55.5 96 60 M121 60 C118 55.5 107 55.5 104 60" stroke="#1C1714" strokeWidth="1.3" fill="none" strokeLinecap="round" opacity=".55"/>


  <path d="M73 47 C80 41 88 39 94 41 C92 43 92 45 94 46 C97 42 103 42 106 46 C108 45 108 43 106 41 C112 39 120 41 127 47 C120 44 112 45 106 48 C102 46 98 46 94 48 C88 45 80 44 73 47 Z" fill={`url(#${p}fur)`}/>
  <g stroke="#5D544B" strokeWidth=".8" strokeLinecap="round" fill="none" opacity=".55">
    <path d="M86 30 C88 33 89 35 89 38 M96 27 C97 30 97 33 96 36 M107 28 C106 31 106 34 107 37 M116 32 C115 35 115 37 116 40"/>
    <path d="M66 104 C65 110 64 116 64 121 M134 104 C135 110 136 116 136 121 M56 152 C55 158 54 164 54 170 M144 152 C145 158 146 164 146 170"/>
    <path d="M72 168 C70 174 70 180 72 186 M128 168 C130 174 130 180 128 186"/>
  </g>
  {/* eyes */}
  <g className="eye">
    <path d="M79.5 62.5 C81 57 94 57 95.5 62.5 C93.5 67.5 81.5 67.5 79.5 62.5 Z" fill="#1A120D"/>
    <circle cx="87.5" cy="62.4" r="3.9" fill="#7A4620"/><circle cx="87.5" cy="62.4" r="2.1" fill="#0B0705"/>
    <circle cx="89.2" cy="60.6" r="1.3" fill="#FFF3DE"/><circle cx="86" cy="64.3" r=".6" fill="#FFF3DE" opacity=".6"/>
  </g>
  <g className="eye">
    <path d="M120.5 62.5 C119 57 106 57 104.5 62.5 C106.5 67.5 118.5 67.5 120.5 62.5 Z" fill="#1A120D"/>
    <circle cx="112.5" cy="62.4" r="3.9" fill="#7A4620"/><circle cx="112.5" cy="62.4" r="2.1" fill="#0B0705"/>
    <circle cx="114.2" cy="60.6" r="1.3" fill="#FFF3DE"/><circle cx="111" cy="64.3" r=".6" fill="#FFF3DE" opacity=".6"/>
  </g>

  {/* nose */}
  <path d="M92 67 C95 63.5 105 63.5 108 67 C112 71 112 77.5 106 78.5 C103 79.5 97 79.5 94 78.5 C88 77.5 88 71 92 67 Z" fill="#2C2622"/>
  <path d="M94 67 C97 65 103 65 106 67" stroke="#5E534B" strokeWidth="1" fill="none" strokeLinecap="round"/>
  <path d="M92.5 75.5 C93.5 72.5 97.5 72.5 98.5 76 C97 77.8 94 77.8 92.5 75.5 Z" fill="#0F0C0A"/>
  <path d="M107.5 75.5 C106.5 72.5 102.5 72.5 101.5 76 C103 77.8 106 77.8 107.5 75.5 Z" fill="#0F0C0A"/>
  {/* mouth */}
  <path d="M90 87 C94 90.8 106 90.8 110 87" stroke="#191310" strokeWidth="1.7" fill="none" strokeLinecap="round"/><path d="M89.2 86.2 C89.6 86.9 90 87.2 90.4 87.3 M110.8 86.2 C110.4 86.9 110 87.2 109.6 87.3" stroke="#191310" strokeWidth="1.2" strokeLinecap="round"/>
  <path d="M92 91.5 C96 93 104 93 108 91.5" stroke="#7A6B60" strokeWidth=".9" fill="none" strokeLinecap="round" opacity=".7"/>
</g>
</>
  )
}
