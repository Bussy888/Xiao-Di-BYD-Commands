import { useCallback, useEffect, useRef, useState } from 'react';

export function useSpeech() {
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  const [voices, setVoices] = useState([]);
  const [speakingId, setSpeakingId] = useState(null);
  const [phase, setPhase] = useState('idle');
  const [rate, setRate] = useState(1);
  const [prependActivation, setPrependActivation] = useState(false);
  const [error, setError] = useState('');
  const timer = useRef(null);
  const generation = useRef(0);
  const utteranceRef = useRef(null);
  const chineseVoices = voices.filter(v => /^zh[-_]CN$/i.test(v.lang));
  const voice = chineseVoices.find(v => v.localService) || chineseVoices[0];

  const stop = useCallback(() => {
    generation.current += 1;
    clearTimeout(timer.current);
    timer.current = null;
    if (supported) window.speechSynthesis.cancel();
    utteranceRef.current = null;
    setSpeakingId(null);
    setPhase('idle');
  }, [supported]);

  useEffect(() => {
    if (!supported) return;
    const synth = window.speechSynthesis;
    const update = () => setVoices(synth.getVoices());
    update();
    synth.addEventListener('voiceschanged', update);
    const retry = setTimeout(update, 1500);
    const onVisibility = () => { if (document.hidden) stop(); };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      clearTimeout(retry);
      synth.removeEventListener('voiceschanged', update);
      document.removeEventListener('visibilitychange', onVisibility);
      generation.current += 1;
      clearTimeout(timer.current);
      synth.cancel();
    };
  }, [supported, stop]);

  const speak = useCallback((command) => {
    const wasActive = speakingId === command.id;
    stop();
    setError('');
    if (wasActive) return;
    if (!supported) { setError('Este navegador no admite síntesis de voz. Prueba Chrome o Safari.'); return; }
    if (!voice) { setError('Instala una voz de chino mandarín (China continental) para escuchar los comandos.'); return; }
    const token = generation.current;
    setSpeakingId(command.id);
    const say = (text, stage, onEnd) => {
      if (generation.current !== token) return;
      setPhase(stage);
      const utterance = new window.SpeechSynthesisUtterance(text);
      utterance.lang = 'zh-CN';
      utterance.voice = voice;
      utterance.rate = rate;
      utteranceRef.current = utterance;
      utterance.onend = () => { if (generation.current === token) onEnd(); };
      utterance.onerror = (event) => {
        if (generation.current !== token) return;
        if (event.error !== 'canceled' && event.error !== 'interrupted') setError('No se pudo reproducir la voz. Comprueba el paquete de voz y vuelve a intentarlo.');
        stop();
      };
      window.speechSynthesis.speak(utterance);
    };
    const commandSpeech = () => say(command.chinese, 'command', () => { setSpeakingId(null); setPhase('idle'); utteranceRef.current = null; });
    if (prependActivation && command.id !== 'system-1') {
      say('你好，小迪', 'activation', () => {
        setPhase('waiting');
        timer.current = setTimeout(commandSpeech, 1200);
      });
    } else commandSpeech();
  }, [speakingId, stop, supported, voice, rate, prependActivation]);

  return { speak, stop, speakingId, phase, rate, setRate, prependActivation, setPrependActivation, supported, hasChineseVoice: !!voice, voiceName: voice?.name, localVoice: voice?.localService, error };
}
