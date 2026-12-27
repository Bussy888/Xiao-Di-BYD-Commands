import { useId } from 'react';
import { Monitor, Snowflake, PanelsTopLeft, Armchair, CarFront, Lightbulb, Music2, LayoutGrid } from 'lucide-react';
const icons = { Monitor, Snowflake, PanelsTopLeft, Armchair, CarFront, Lightbulb, Music2 };
export function CategoryIcon({ name, ...props }) { const Icon = icons[name] || LayoutGrid; return <Icon {...props} />; }
export function Equalizer() { return <span className="equalizer" aria-hidden="true">{[0, 1, 2, 3].map(i => <i key={i} />)}</span>; }
export function CarIllustration({ color = '#67e8f9', compact = false }) {
  const gradientId = useId();
  return <svg viewBox="0 0 420 180" fill="none" aria-hidden="true" className="car-art" style={{ color }}>
    <defs><linearGradient id={gradientId} x1="190" y1="50" x2="220" y2="150" gradientUnits="userSpaceOnUse"><stop stopColor="#66818e"/><stop offset=".45" stopColor="#283d4c"/><stop offset="1" stopColor="#111d2e"/></linearGradient></defs>
    <ellipse cx="218" cy="150" rx="165" ry="10" fill="currentColor" opacity=".08"/>
    <path d={compact ? 'M44 119L57 94L108 86L149 51Q156 45 174 45H258Q276 46 291 69L309 91L359 106L374 123L369 141H48Z' : 'M37 118L55 96L110 85L151 45Q161 39 177 39H261Q280 40 296 62L321 89L370 104L383 121L378 142H43Z'} fill={`url(#${gradientId})`} stroke="#7896a6" strokeWidth="1.2"/>
    <path d="M123 85L158 51H204V85H123ZM213 51H257Q270 52 281 68L297 86H213V51Z" fill="#071421" stroke="#7595a7" strokeWidth="1"/>
    <path d="M44 113L100 108M329 102L368 113" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/>
    <path d="M113 97H307M207 91V133M122 92L112 130M303 94L313 131M141 139H289" stroke="#7998ab" opacity=".35"/>
    <path d="M179 99H192M270 100H283" stroke="#a0b5c3" strokeWidth="2" strokeLinecap="round"/>
    {[102, 321].map(x => <g key={x}><circle cx={x} cy="138" r="25" fill="#070d17" stroke="#344556" strokeWidth="4"/><circle cx={x} cy="138" r="15" fill="#344657" stroke="#8295a4" strokeWidth="2"/>{[0,60,120].map(a => <path key={a} d={`M${x-13} 138H${x+13}`} stroke="#9cabb5" strokeWidth="2" transform={`rotate(${a} ${x} 138)`}/>) }<circle cx={x} cy="138" r="4" fill="#0b1723"/></g>)}
  </svg>;
}
