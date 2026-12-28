import { useCallback, useEffect, useRef, useState } from 'react';
import { useStoredState } from './useStoredState';
import { chooseMandarinVoice, mandarinScore } from './speechVoices';

const speechErrors = {
  'language-unavailable': 'El motor no pudo usar mandarín. Revisa que la voz china esté descargada en el motor de texto a voz seleccionado.',
  'voice-unavailable': 'La voz seleccionada ya no está disponible. Prueba Selección automática o Dejar que el teléfono elija.',
  'not-allowed': 'El navegador bloqueó el audio. Abre la página directamente en Chrome y toca de nuevo Reproducir.',
  network: 'El motor de voz necesita conexión. Conéctate a internet o usa una voz descargada para uso sin conexión.',
  'audio-busy': 'La salida de audio está ocupada. Cierra otras reproducciones y vuelve a probar.',
};

export function useSpeech() {
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  const [voices, setVoices] = useState([]);
  const [checkingVoices, setCheckingVoices] = useState(supported);
  const [preferredVoiceKey, setPreferredVoiceKey] = useStoredState('xiaodi-voice', '', v => typeof v === 'string');
  const [speakingId, setSpeakingId] = useState(null);
  const [phase, setPhase] = useState('idle');
  const [rate, setRate] = useStoredState('xiaodi-rate', 1, value => [1, .75].includes(value));
  const [prependActivation, setPrependActivation] = useStoredState('xiaodi-activation', false, value => typeof value === 'boolean');
  const [error, setError] = useState('');
  const [playbackResult, setPlaybackResult] = useState('');
  const [practiceProgress, setPracticeProgress] = useState(null);
  const [practiceFinished, setPracticeFinished] = useState(false);
  const timer = useRef(null);
  const voiceTimers = useRef([]);
  const generation = useRef(0);
  const utteranceRef = useRef(null);
  const mandarinVoices = voices.filter(v => mandarinScore(v) > 0);
  const voice = chooseMandarinVoice(voices, preferredVoiceKey);

  const readVoices = useCallback(() => {
    if (!supported) return [];
    const available = Array.from(window.speechSynthesis.getVoices());
    setVoices(available);
    if (available.some(v => mandarinScore(v) > 0)) setCheckingVoices(false);
    return available;
  }, [supported]);

  const refreshVoices = useCallback(() => {
    voiceTimers.current.forEach(clearTimeout);
    if (!supported) return;
    setCheckingVoices(true);
    readVoices();
    // Some engines populate the list late without dispatching voiceschanged.
    voiceTimers.current = [250, 1000, 2500, 5000].map(delay => setTimeout(() => {
      readVoices();
      if (delay === 5000) setCheckingVoices(false);
    }, delay));
  }, [supported, readVoices]);

  const stop = useCallback(() => {
    generation.current += 1;
    clearTimeout(timer.current);
    timer.current = null;
    if (supported) window.speechSynthesis.cancel();
    utteranceRef.current = null;
    setSpeakingId(null);
    setPhase('idle');
    setPracticeProgress(null);
    setPracticeFinished(false);
  }, [supported]);

  useEffect(() => {
    if (!supported) return;
    const synth = window.speechSynthesis;
    refreshVoices();
    synth.addEventListener('voiceschanged', readVoices);
    const onVisibility = () => { if (document.hidden) stop(); else refreshVoices(); };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('focus', refreshVoices);
    return () => {
      voiceTimers.current.forEach(clearTimeout);
      synth.removeEventListener('voiceschanged', readVoices);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('focus', refreshVoices);
      generation.current += 1;
      clearTimeout(timer.current);
      synth.cancel();
    };
  }, [supported, stop, readVoices, refreshVoices]);

  const speak = useCallback((command, options = {}) => {
    const wasActive = speakingId === command.id;
    stop();
    setError('');
    setPlaybackResult('');
    if (wasActive && !options.restart) return;
    if (!supported) { setError('Este navegador no admite síntesis de voz. Prueba Chrome o Safari.'); return; }
    // Re-read during the tap instead of relying on a possibly stale list.
    const selectedVoice = chooseMandarinVoice(readVoices(), preferredVoiceKey);
    const token = generation.current;
    setSpeakingId(command.id);
    const say = (text, stage, onEnd) => {
      if (generation.current !== token) return;
      setPhase(stage);
      const utterance = new window.SpeechSynthesisUtterance(text);
      utterance.lang = 'zh-CN';
      // An empty browser list does not prove the requested voice is absent.
      // Leaving voice unset asks the system to select one for utterance.lang.
      if (selectedVoice) utterance.voice = selectedVoice;
      utterance.rate = options.practice ? (options.rate === 1 ? 1 : .75) : rate;
      utteranceRef.current = utterance;
      utterance.onend = () => { if (generation.current === token) onEnd(); };
      utterance.onerror = (event) => {
        if (generation.current !== token) return;
        if (event.error !== 'canceled' && event.error !== 'interrupted') {
          setError(speechErrors[event.error] || `El motor no pudo reproducir el audio (${event.error || 'sin detalle'}). Revisa el volumen multimedia y la configuración de texto a voz.`);
        }
        stop();
      };
      window.speechSynthesis.speak(utterance);
    };
    const finish = () => {
      setSpeakingId(null);
      setPhase('idle');
      utteranceRef.current = null;
      setPlaybackResult('El motor terminó la reproducción. Comprueba que escuchaste mandarín; si no oíste audio, revisa el volumen multimedia y la salida Bluetooth.');
      if (options.practice) setPracticeFinished(true);
    };
    const commandSpeech = () => say(command.chinese, 'command', finish);
    if (options.practice) {
      // Practice deliberately omits the wake phrase and gives the learner a turn
      // after every repetition, including the last one. stop() cancels the pause.
      const total = [1, 2, 3].includes(options.repetitions) ? options.repetitions : 2;
      const pause = [3, 5, 8].includes(options.pauseSeconds) ? options.pauseSeconds : 5;
      const repeat = current => {
        if (generation.current !== token) return;
        setPracticeProgress({ current, total });
        say(command.chinese, 'practice-speaking', () => {
          setPhase('practice-waiting');
          timer.current = setTimeout(() => {
            if (generation.current !== token) return;
            if (current < total) repeat(current + 1); else finish();
          }, pause * 1000);
        });
      };
      repeat(1);
    } else if (prependActivation && command.id !== 'system-1') {
      say('你好，小迪', 'activation', () => {
        setPhase('waiting');
        timer.current = setTimeout(commandSpeech, 1200);
      });
    } else commandSpeech();
  }, [speakingId, stop, supported, readVoices, preferredVoiceKey, rate, prependActivation]);

  return {
    speak, stop, speakingId, phase, rate, setRate, prependActivation, setPrependActivation,
    supported, hasChineseVoice: mandarinVoices.length > 0, voiceName: voice?.name,
    localVoice: voice?.localService, error, playbackResult, checkingVoices, refreshVoices,
    detectedVoices: voices, mandarinVoices, preferredVoiceKey, setPreferredVoiceKey,
    practiceProgress, practiceFinished,
  };
}
