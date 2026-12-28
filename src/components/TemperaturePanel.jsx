import { Equalizer } from './Icons';
import { GraduationCap, Minus, Play, Plus, Square, Star } from 'lucide-react';
import { createTemperatureCommand, MAX_TEMPERATURE, MIN_TEMPERATURE } from '../data/temperature';

export default function TemperaturePanel({ library, speech, onPractice }) {
  const command = createTemperatureCommand(library.temperature);
  const active = speech.speakingId === command.id;
  const favorite = library.saved.includes(command.id);
  const change = value => { speech.stop(); library.setTemperature(value); };
  return <div className="temperature-panel">
    <p>Elige los grados y toca reproducir. Puedes guardar esta temperatura como un favorito.</p>
    <div className="temperature-stepper"><button aria-label="Bajar un grado" disabled={library.temperature === MIN_TEMPERATURE} onClick={() => change(library.temperature - 1)}><Minus size={25}/></button><output aria-live="polite">{library.temperature}<span>°C</span></output><button aria-label="Subir un grado" disabled={library.temperature === MAX_TEMPERATURE} onClick={() => change(library.temperature + 1)}><Plus size={25}/></button></div>
    <label className="temperature-range">Temperatura del aire<input aria-label="Temperatura del aire" type="range" min={MIN_TEMPERATURE} max={MAX_TEMPERATURE} step="1" value={library.temperature} onChange={e => change(Number(e.target.value))}/><span><small>{MIN_TEMPERATURE} °C</small><small>{MAX_TEMPERATURE} °C</small></span></label>
    <button className="temperature-play" onClick={() => speech.speak(command)}>{active ? <Equalizer/> : <Play size={22} fill="currentColor"/>}{active ? 'Detener temperatura' : `Reproducir ${library.temperature} grados`}{active && <Square size={17}/>}</button>
    <button className={`secondary-action temperature-save ${favorite ? 'saved' : ''}`} onClick={() => library.toggleFavorite(command.id)} aria-pressed={favorite}><Star size={18} fill={favorite ? 'currentColor' : 'none'}/>{favorite ? 'Quitar temperatura de favoritos' : 'Guardar temperatura en favoritos'}</button>
    <details className="temperature-pronunciation"><summary>Ver cómo se dice en mandarín</summary><p className="chinese" lang="zh-CN">{command.chinese}</p><p className="pinyin">{command.pinyin}</p><p className="phonetic">[{command.phonetic}]</p><button className="secondary-action" onClick={() => onPractice(command)}><GraduationCap size={17}/>Practicar esta frase</button></details>
    <p className="fine-print">El rango de esta guía es de 16 a 30 °C. Verifica los límites que admite tu vehículo. Elegir una temperatura aquí no cambia el auto hasta que DiLink reciba y acepte el comando.</p>
  </div>;
}
