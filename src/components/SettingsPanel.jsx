import { useRef, useState } from 'react';
import { ArrowDownToLine, ArrowUpFromLine, CarFront, Check, Headphones, House } from 'lucide-react';
import { createBackup, homeOptions, readBackup } from '../data/library';

export default function SettingsPanel({ library, speech, onHome, onVoice, onEquipment, onRestore }) {
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [pending, setPending] = useState(null);
  const [reading, setReading] = useState(false);
  const fileGeneration = useRef(0);
  const exportBackup = () => {
    setError(''); setMessage('');
    try {
      const backup = createBackup(library, speech);
      const url = URL.createObjectURL(new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' }));
      const anchor = document.createElement('a');
      anchor.href = url; anchor.download = `xiaodi-respaldo-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.append(anchor); anchor.click(); anchor.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setMessage('Tu copia está lista en Descargas. Puedes guardarla para otro celular.');
    } catch (err) { setError(err.message); }
  };
  const chooseFile = async event => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const token = ++fileGeneration.current;
    setError(''); setMessage(''); setPending(null); setReading(true);
    try {
      if (file.size > 1024 * 1024) throw new Error('Elige un respaldo de Xiao Di de menos de 1 MB.');
      const data = readBackup(await file.text());
      if (token === fileGeneration.current) setPending({ name: file.name, data });
    } catch (err) { if (token === fileGeneration.current) setError(err.message); }
    finally { if (token === fileGeneration.current) setReading(false); }
  };
  return <div className="settings-panel">
    <p>Deja los comandos a mano y guarda tus preferencias en este celular.</p>
    <section className="setting-section">
      <h3><House size={18}/>Al abrir la app</h3>
      <label className="field-label">Pantalla de inicio
        <select aria-label="Pantalla de inicio" value={library.home} onChange={e => library.setHome(e.target.value)}>{homeOptions.map(option => <option key={option.id} value={option.id}>{option.label}</option>)}</select>
      </label>
      <p className="setting-hint">Se aplicará la próxima vez que abras la app. Los accesos grandes muestran tus favoritos.</p>
      <button className="secondary-action" onClick={onHome}><House size={16}/>Ir a mi pantalla de inicio</button>
    </section>
    <section className="setting-section">
      <h3>Botón de reproducción al alcance</h3>
      <div className="choice-buttons">
        <button aria-pressed={library.buttonSide === 'left'} onClick={() => library.setButtonSide('left')}><strong>Izquierda</strong><span>Cerca del piloto</span></button>
        <button aria-pressed={library.buttonSide === 'right'} onClick={() => library.setButtonSide('right')}><strong>Derecha</strong><span>Cerca del copiloto</span></button>
      </div>
      <p className="setting-hint">Cambia el lado de los botones en la Vista rápida del celular.</p>
    </section>
    <section className="setting-section">
      <h3>Tu vehículo y tu voz</h3>
      <div className="settings-links"><button onClick={onEquipment}><CarFront size={18}/>Equipamiento de {library.model.name}</button><button onClick={onVoice}><Headphones size={18}/>Voz y diagnóstico</button></div>
    </section>
    <section className="setting-section">
      <h3>Guardar o recuperar mi configuración</h3>
      <p className="setting-hint">La copia incluye los favoritos en su orden, equipamiento, resultados de pruebas, temperaturas y preferencias de los cuatro modelos.</p>
      <div className="backup-actions"><button onClick={exportBackup}><ArrowDownToLine size={17}/>Descargar copia</button><label className="file-choice"><ArrowUpFromLine size={17}/>{reading ? 'Leyendo archivo…' : 'Elegir copia'}<input type="file" accept=".json,application/json" aria-label="Elegir archivo de respaldo" onChange={chooseFile}/></label></div>
      {pending && <div className="restore-preview"><strong>Copia lista para restaurar</strong><span>{pending.name}</span><p>{Object.values(pending.data.favorites).reduce((total, ids) => total + ids.length, 0)} favoritos y {Object.values(pending.data.reviews).reduce((total, results) => total + Object.keys(results).length, 0)} resultados guardados.</p><p>Al restaurar se reemplazarán las preferencias actuales con las del archivo.</p><div className="backup-actions"><button onClick={() => { onRestore(pending.data); setPending(null); setMessage('Configuración restaurada. Tus favoritos y su orden ya están disponibles.'); }}><Check size={17}/>Restaurar esta copia</button><button onClick={() => setPending(null)}>Cancelar</button></div></div>}
      {error && <p className="form-error" role="alert">{error}</p>}
      {message && <p className="form-success" role="status">{message}</p>}
    </section>
    <p className="fine-print">Los cambios se guardan automáticamente. La voz específica del dispositivo no se transfiere: en otro celular puedes elegirla desde Voz y diagnóstico.</p>
  </div>;
}
