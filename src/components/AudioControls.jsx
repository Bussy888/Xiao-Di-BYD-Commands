import { Gauge, Square, Volume2 } from 'lucide-react';
export default function AudioControls({ speech }) {
  return <div className="audio-controls">
    <div className="audio-heading"><Volume2 size={16}/><span>Audio en mandarín</span><span className="audio-dot"/></div>
    <label className="activation-toggle"><span>Anteponer activación<small>«Nǐ hǎo, Xiǎo Dí» + pausa</small></span><input type="checkbox" checked={speech.prependActivation} onChange={e => { speech.stop(); speech.setPrependActivation(e.target.checked); }}/><span className="switch" aria-hidden="true"/></label>
    <div className="speed-control"><Gauge size={17}/><span>Velocidad</span><div className="speed-options">{[[1,'Normal'],[0.75,'Lento']].map(([value,label]) => <button key={value} aria-pressed={speech.rate === value} onClick={() => { speech.stop(); speech.setRate(value); }} className={speech.rate === value ? 'selected' : ''}>{label}<small>{value.toFixed(2).replace('1.00','1.0')}×</small></button>)}</div></div>
    <button className="stop-button" onClick={speech.stop} disabled={!speech.speakingId}><Square size={14} fill="currentColor"/>Detener audio</button>
  </div>;
}
