// Android can expose Java locale strings such as zh_CN_#Hans rather than BCP 47.
export function mandarinScore(voice) {
  const parts = String(voice.lang || '').toLowerCase().replace(/[_#]+/g, '-').split('-').filter(Boolean);
  if (!['zh', 'cmn'].includes(parts[0])) return 0;
  if (parts.some(part => ['yue', 'hk', 'mo', 'tw', 'hant'].includes(part))) return 0;
  if (parts.includes('cn')) return 400;
  if (parts.slice(1).some(part => /^[a-z]{2}$/.test(part))) return 0;
  if (parts.includes('hans')) return 300;
  return parts[0] === 'cmn' ? 200 : 100;
}

export const voiceKey = voice => `${voice.voiceURI || voice.name}|${voice.lang}`;

export function chooseMandarinVoice(voices, preferred = '') {
  if (preferred === 'system') return null;
  const candidates = voices.filter(voice => mandarinScore(voice) > 0);
  const selected = candidates.find(voice => voiceKey(voice) === preferred);
  return selected || candidates.sort((a, b) => (
    mandarinScore(b) + (b.localService ? 10 : 0) - mandarinScore(a) - (a.localService ? 10 : 0)
  ))[0] || null;
}
