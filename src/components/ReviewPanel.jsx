import { useState } from 'react';
import { CheckCircle2, CircleHelp, XCircle } from 'lucide-react';
import CommandIcon from './CommandIcon';

export default function ReviewPanel({ command, model, review, onSave }) {
  const [status, setStatus] = useState(review?.status || 'untested');
  const [note, setNote] = useState(review?.note || '');
  return <div className="review-panel">
    <div className="selected-command"><CommandIcon command={command}/><strong>{command.action}</strong></div>
    <p>Registra lo que ocurrió en tu <strong>{model.name}</strong>. Es tu experiencia personal, no una certificación de compatibilidad.</p>
    <div className="review-choices">{[
      ['works', 'Sí, funcionó', CheckCircle2], ['fails', 'No funcionó', XCircle], ['untested', 'Aún no lo probé', CircleHelp],
    ].map(([value, label, Icon]) => <button key={value} className={`review-choice-${value}`} aria-pressed={status === value} onClick={() => setStatus(value)}><Icon size={21}/>{label}</button>)}</div>
    <label className="field-label">Nota opcional<textarea value={note} maxLength={240} onChange={e => setNote(e.target.value)} placeholder="Por ejemplo: funciona con el auto detenido; DiLink versión…" rows={3}/></label>
    {review?.testedAt && <p className="setting-hint">Último registro: {new Date(review.testedAt).toLocaleDateString('es')}.</p>}
    <button className="modal-primary" onClick={() => onSave(status, note)}>Guardar resultado</button>
  </div>;
}
