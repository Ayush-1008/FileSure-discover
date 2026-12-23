import type { SceneState } from '../state/ui'

/** Light drawing of the same scene, for phones, older devices and reduced motion. */
export function HeroArt({ state }: { state: SceneState }) {
  const card = (x: number, y: number, r: number, i: number, on = false) => (
    <g transform={`translate(${x} ${y}) rotate(${r})`}>
      <g className="art-float" style={{ animationDelay: `${-i * 1.7}s` }}>
        <rect width="104" height="134" rx="14" fill="url(#ha-card)" stroke={on ? '#27408b' : '#fff'} strokeWidth={on ? 2.5 : 1.5} style={{ transition: 'stroke 300ms' }} />
        <rect x="14" y="16" width="26" height="26" rx="8" fill="#abc4ff" />
        <path d="M20 34v-9h6v9m2 0v-13h6v13" stroke="#27408b" strokeWidth="1.8" fill="none" strokeLinejoin="round" />
        <rect x="14" y="54" width="72" height="8" rx="4" fill="#27408b" opacity=".75" />
        <rect x="14" y="69" width="52" height="6" rx="3" fill="#7f9fe8" opacity=".7" />
        <rect x="14" y="92" width="34" height="14" rx="6" fill="#c1d3fe" />
        <rect x="14" y="114" width="60" height="5" rx="2.5" fill="#b6ccfe" />
      </g>
    </g>
  )
  const tower = (x: number, h: number, w = 44) => (
    <g transform={`translate(${x} ${352 - h})`}>
      <path d={`M0 0h${w}v${h}H0z`} fill="url(#ha-tower)" stroke="#fff" />
      <path d={`M${w} 0l13-9v${h}l-13 9z`} fill="#abc4ff" opacity=".85" />
      <path d={`M0 0l13-9h${w}l-13 9z`} fill="#fff" opacity=".9" />
      {Array.from({ length: Math.floor((h - 14) / 17) }, (_, i) => <path key={i} d={`M8 ${13 + i * 17}h${w - 16}`} stroke="#7f9fe8" strokeWidth="3.5" strokeLinecap="round" opacity=".55" />)}
    </g>
  )
  return (
    <svg viewBox="0 0 520 420" className={`art art-${state}`} width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id="ha-card" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff" stopOpacity=".97" /><stop offset="1" stopColor="#d7e3fc" stopOpacity=".88" /></linearGradient>
        <linearGradient id="ha-tower" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#edf2fb" /><stop offset="1" stopColor="#b6ccfe" /></linearGradient>
        <radialGradient id="ha-lens" cx=".35" cy=".28" r=".85"><stop stopColor="#fff" stopOpacity=".75" /><stop offset=".55" stopColor="#d7e3fc" stopOpacity=".18" /><stop offset="1" stopColor="#abc4ff" stopOpacity=".5" /></radialGradient>
        <radialGradient id="ha-ball" cx=".33" cy=".28" r=".8"><stop stopColor="#fff" /><stop offset="1" stopColor="#abc4ff" /></radialGradient>
      </defs>
      <ellipse cx="260" cy="354" rx="214" ry="40" fill="#fff" opacity=".45" />
      <ellipse cx="260" cy="354" rx="214" ry="40" fill="none" stroke="#abc4ff" />
      <ellipse className="art-ring" cx="262" cy="222" rx="232" ry="74" fill="none" stroke="#7f9fe8" strokeWidth="1.6" transform="rotate(-14 262 222)" strokeDasharray="340 60" />
      <g>{tower(104, 118)}{tower(160, 176, 50)}{tower(330, 148, 48)}{tower(388, 92, 42)}</g>
      {card(60, 98, -13, 1)}
      {card(366, 74, 12, 2)}
      {card(200, 92, -2, 3, state === 'found')}
      <circle className="art-float" cx="458" cy="262" r="15" fill="url(#ha-ball)" />
      <circle className="art-float" cx="50" cy="278" r="10" fill="url(#ha-ball)" style={{ animationDelay: '-3s' }} />
      <circle className="art-float" cx="334" cy="52" r="8" fill="url(#ha-ball)" style={{ animationDelay: '-2s' }} />
      <g className="art-glass">
        <path d="m319 283 60 63" stroke="#27408b" strokeWidth="21" strokeLinecap="round" /><path d="m322 284 54 57" stroke="#7f9fe8" strokeWidth="7" strokeLinecap="round" />
        <circle cx="270" cy="230" r="66" fill="url(#ha-lens)" stroke="#fff" strokeWidth="13" /><circle cx="270" cy="230" r="72" fill="none" stroke="#7f9fe8" strokeWidth="2" />
        <path d="M228 208a46 46 0 0 1 28-24" stroke="#fff" strokeWidth="6" strokeLinecap="round" fill="none" />
      </g>
    </svg>
  )
}
