import { Headphones, RefreshCw } from 'lucide-react';
import { voiceKey } from '../hooks/speechVoices';

export default function VoiceSettings({ speech }) {
  const greeting = { id: 'system-1', chinese: '你好，小迪' };
  const selected = speech.preferredVoiceKey === 'system' || speech.mandarinVoices.some(v => voiceKey(v) === speech.preferredVoiceKey) ? speech.preferredVoiceKey : '';
  return <div className="voice-settings">
    <p>Si ya descargaste la voz, este aviso no significa que falte instalarla. El navegador puede mostrar una lista incompleta o identificarla con otro código.</p>
    <div className="voice-summary" role="status">
      <strong>{!speech.supported ? 'Síntesis de voz no disponible' : speech.checkingVoices ? 'Buscando voces del teléfono…' : speech.hasChineseVoice ? 'Voz de mandarín detectada' : 'El navegador no informa una voz de mandarín'}</strong>
      <span>{speech.detectedVoices.length} voces informadas · {speech.mandarinVoices.length} compatibles</span>
    </div>
    {speech.supported && <>
      <label className="voice-selector" htmlFor="voice-choice">Voz para los comandos
        <select id="voice-choice" value={selected} onChange={e => { speech.stop(); speech.setPreferredVoiceKey(e.target.value); }}>
          <option value="">Selección automática</option>
          <option value="system">Dejar que el teléfono elija (mandarín)</option>
          {speech.mandarinVoices.map((voice, i) => <option key={`${voiceKey(voice)}-${i}`} value={voiceKey(voice)}>{voice.name} · {voice.lang}</option>)}
        </select>
      </label>
      <p className="voice-selection-note">{speech.voiceName ? `Voz seleccionada: ${speech.voiceName}` : 'Se solicitará mandarín (zh-CN) directamente al motor del teléfono.'}</p>
      <div className="voice-actions">
        <button onClick={speech.refreshVoices}><RefreshCw size={16}/>Volver a detectar</button>
        <button onClick={() => speech.speak(greeting)}><Headphones size={16}/>{speech.speakingId === greeting.id ? 'Detener prueba' : 'Probar voz'}</button>
      </div>
      <p className="voice-test-phrase">La prueba dice <span lang="zh-CN">你好，小迪</span> · Nǐ hǎo, Xiǎo Dí.</p>
    </>}
    {speech.error && <p role="alert" className="voice-error">{speech.error}</p>}
    {speech.playbackResult && <p role="status" className="voice-result">{speech.playbackResult}</p>}
    <details className="detected-voices"><summary>Ver voces que informa el navegador ({speech.detectedVoices.length})</summary>
      {speech.detectedVoices.length ? <ul>{speech.detectedVoices.map((voice, i) => <li key={`${voiceKey(voice)}-${i}`}><strong>{voice.name}</strong><span>{voice.lang} · {voice.localService ? 'El navegador la indica como local' : 'Puede requerir conexión'}</span></li>)}</ul> : <p>La lista está vacía. Aun así puedes probar la voz: el teléfono intentará elegir mandarín.</p>}
    </details>
    <ol className="help-steps">
      <li><strong>En tu Tecno / Android</strong><p>Busca “Texto a voz” en Ajustes. Confirma que el motor preferido sea el mismo donde descargaste chino (China), por ejemplo el de Google. Prueba también el botón Reproducir de esos ajustes.</p></li>
      <li><strong>Abre el enlace directamente en Chrome</strong><p>Si lo abriste dentro de WhatsApp u otra app, copia la dirección en Chrome. Después vuelve aquí y toca Volver a detectar.</p></li>
      <li><strong>Si sigues sin escuchar audio</strong><p>Prueba “Dejar que el teléfono elija”, comprueba el volumen multimedia y la salida Bluetooth. Comparte una captura de la lista de voces y del error, si aparece.</p></li>
    </ol>
    <p className="fine-print">La lista del navegador no confirma qué paquetes están descargados. La prueba tampoco puede comprobar que el sonido haya salido por el altavoz. Para iPhone: Ajustes → Accesibilidad → Contenido leído / Lectura y voz → Voces. Diagnóstico de voz v1.1.</p>
  </div>;
}
