import { ArrowDown, ArrowUp, Check } from 'lucide-react';
import CommandIcon from './CommandIcon';

export default function FavoriteOrganizer({ commands, onMove, onDone }) {
  return <section className="favorite-organizer" aria-label="Ordenar favoritos">
    <div className="organizer-heading"><div><h3>Los más usados, primero</h3><p>Toca las flechas. El orden se guarda para este vehículo.</p></div><button className="secondary-action" onClick={onDone}><Check size={16}/>Listo</button></div>
    <ol>{commands.map((command, index) => <li key={command.id}><span className="favorite-position">{index + 1}</span><CommandIcon command={command}/><span className="favorite-action">{command.action}</span><div className="favorite-arrows"><button aria-label={`Subir favorito: ${command.action}`} disabled={index === 0} onClick={() => onMove(command.id, -1)}><ArrowUp size={20}/></button><button aria-label={`Bajar favorito: ${command.action}`} disabled={index === commands.length - 1} onClick={() => onMove(command.id, 1)}><ArrowDown size={20}/></button></div></li>)}</ol>
  </section>;
}
