import { useEffect, useState } from 'react';
import { Headphones, Play, Square } from 'lucide-react';
import { getCommand } from '../data/library';
import CommandIcon from './CommandIcon';

export default function PracticePanel({ library, speech, initialCommand }) {
  const [commandId, setCommandId] = useState(initialCommand.id);
  const command = getCommand(commandId) || initialCommand;
  const options = library.practiceOptions;
  const active = speech.speakingId === command.id && !!speech.practiceProgress;
  const progress = speech.practiceProgress;
  useEffect(() => () => speech.stop(), [speech.stop]);
  const changeOption = (key, value) => { speech.stop(); library.setPracticeOptions(prev => ({ ...prev, [key]: value })); };
  return <div className="practice-panel">
    <p>Escucha, espera tu turno y repite en voz alta. No se graba tu voz ni se antepone la activación de Xiao Di.</p>
    <label className="field-label">Frase para practicar<select aria-label="Frase para practicar" value={commandId} onChange={e => { speech.stop(); setCommandId(e.target.value); }}>
      {!!library.savedCommands.length && <optgroup label="Tus favoritos">{library.savedCommands.map(item => <option key={item.id} value={item.id}>{item.action}</option>)}</optgroup>}
      <optgroup label="Todos los comandos">{library.catalog.filter(item => !library.saved.includes(item.id)).map(item => <option key={item.id} value={item.id}>{item.action}</option>)}</optgroup>
      {!library.catalog.some(item => item.id === initialCommand.id) && <option value={initialCommand.id}>{initialCommand.action}</option>}
    </select></label>
    <div className="practice-preview"><div className="selected-command"><CommandIcon command={command}/><strong>{command.action}</strong></div><p className="chinese" lang="zh-CN">{command.chinese}</p><p className="pinyin">{command.pinyin}</p><p className="phonetic">[{command.phonetic}]</p></div>
    <div className="practice-options">
      <label className="field-label">Repeticiones<select aria-label="Repeticiones" value={options.repetitions} onChange={e => changeOption('repetitions', Number(e.target.value))}>{[1, 2, 3].map(value => <option key={value} value={value}>{value} {value === 1 ? 'vez' : 'veces'}</option>)}</select></label>
      <label className="field-label">Tu pausa<select aria-label="Tu pausa" value={options.pauseSeconds} onChange={e => changeOption('pauseSeconds', Number(e.target.value))}>{[3, 5, 8].map(value => <option key={value} value={value}>{value} segundos</option>)}</select></label>
      <label className="field-label">Velocidad<select aria-label="Velocidad de práctica" value={options.rate} onChange={e => changeOption('rate', Number(e.target.value))}><option value="0.75">Lento</option><option value="1">Normal</option></select></label>
    </div>
    <div className={`practice-status ${active ? 'practice-active' : ''}`} role="status"><Headphones size={21}/><span>{active ? speech.phase === 'practice-waiting' ? `Tu turno: repite la frase · ${options.pauseSeconds} segundos` : `Escucha · ${progress.current} de ${progress.total}` : speech.practiceFinished ? '¡Práctica terminada! Puedes repetir cuando quieras.' : 'Listo para empezar. Primero escucharás la frase.'}</span></div>
    <button className="modal-primary" onClick={() => active ? speech.stop() : speech.speak(command, { ...options, practice: true, restart: true })}>{active ? <Square size={18}/> : <Play size={18} fill="currentColor"/>}{active ? 'Detener práctica' : 'Empezar práctica'}</button>
    {speech.error && <p className="form-error" role="alert">{speech.error}</p>}
  </div>;
}
