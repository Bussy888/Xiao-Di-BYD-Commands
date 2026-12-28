import { CheckCircle2, CircleHelp, GraduationCap, Play, Square, Star, XCircle } from 'lucide-react';
import { categories } from '../data/commands';
import { CategoryIcon, Equalizer } from './Icons';
import CommandIcon from './CommandIcon';

export default function CommandCard({ command, favorite, onFavorite, speech, driving, quick, onPractice, onReview, review }) {
  const category = categories.find(item => item.id === command.category);
  const active = speech.speakingId === command.id;
  const ResultIcon = review?.status === 'works' ? CheckCircle2 : review?.status === 'fails' ? XCircle : CircleHelp;
  return <article className={`command-card ${active ? 'is-playing' : ''} ${driving ? 'driving-card' : ''} ${quick ? 'quick-card' : ''}`}>
    {!quick && <div className="card-top"><span className={`category-label category-${command.category}`}><CategoryIcon name={category.icon} size={14}/>{category.short}</span>
      <button className={`star-button ${favorite ? 'is-favorite' : ''}`} onClick={() => onFavorite(command.id)} aria-label={`${favorite ? 'Quitar de' : 'Añadir a'} favoritos: ${command.action}`} aria-pressed={favorite}><Star size={20} fill={favorite ? 'currentColor' : 'none'}/></button>
    </div>}
    <div className="command-heading"><CommandIcon command={command}/><h3>{command.action}</h3></div>
    {!quick && <><p className="chinese" lang="zh-CN">{command.chinese}</p>
    <p className="pinyin" lang="zh-Latn-pinyin">{command.pinyin}</p>
    <p className="phonetic">[{command.phonetic}]</p>
    {command.requires && <span className="optional-label">Según equipamiento</span>}</>}
    <button className={`play-button ${active ? 'active' : ''}`} onClick={() => speech.speak(command)} aria-label={`${active ? 'Detener' : 'Escuchar'}: ${command.action}`}>
      {active ? <Equalizer/> : <Play size={17} fill="currentColor"/>}
      <span>{active ? (speech.phase === 'activation' ? 'Activando Xiao Di…' : speech.phase === 'waiting' ? 'Esperando respuesta…' : 'Reproduciendo…') : quick ? 'Reproducir' : 'Escuchar comando'}</span>
      {active ? <Square size={14}/> : !quick && <span className="play-language">中文</span>}
    </button>
    {!quick && <div className="card-tools"><button onClick={() => onPractice(command)} aria-label={`Practicar: ${command.action}`}><GraduationCap size={16}/>Aprender</button><button className={`result-${review?.status || 'untested'}`} onClick={() => onReview(command)} aria-label={`Resultado en mi auto: ${command.action}`}><ResultIcon size={16}/>{review?.status === 'works' ? 'Me funciona' : review?.status === 'fails' ? 'No me funcionó' : 'Sin probar'}</button></div>}
  </article>;
}
