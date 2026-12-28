import { act, renderHook, cleanup } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useSpeech } from './useSpeech';
import { chooseMandarinVoice, mandarinScore, voiceKey } from './speechVoices';

let synth;
let utterances;
const command = { id: 'climate-1', chinese: '打开空调' };
const voice = { name: 'Mandarin local', lang: 'zh-CN', localService: true };
beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
  utterances = [];
  synth = { getVoices: vi.fn(() => [voice]), speak: vi.fn(u => utterances.push(u)), cancel: vi.fn(), addEventListener: vi.fn(), removeEventListener: vi.fn() };
  Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: synth });
  window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
});
afterEach(() => { cleanup(); vi.useRealTimers(); });

describe('speech lifecycle', () => {
  it('practices with slow speech and a learner pause after every repetition without waking Xiao Di', () => {
    const { result } = renderHook(useSpeech);
    act(() => result.current.setPrependActivation(true));
    act(() => result.current.speak(command, { practice: true, repetitions: 2, pauseSeconds: 3 }));
    expect(utterances[0]).toMatchObject({ text: command.chinese, rate: .75 });
    expect(result.current.practiceProgress).toEqual({ current: 1, total: 2 });
    act(() => utterances[0].onend());
    expect(result.current.phase).toBe('practice-waiting');
    act(() => vi.advanceTimersByTime(2999));
    expect(utterances).toHaveLength(1);
    act(() => vi.advanceTimersByTime(1));
    expect(utterances).toHaveLength(2);
    expect(result.current.practiceProgress.current).toBe(2);
    act(() => utterances[1].onend());
    expect(result.current.practiceFinished).toBe(false);
    act(() => vi.advanceTimersByTime(3000));
    expect(result.current.practiceFinished).toBe(true);
    expect(result.current.speakingId).toBeNull();
  });
  it('cancels a practice pause when stopped and ignores its stale callback', () => {
    const { result } = renderHook(useSpeech);
    act(() => result.current.speak(command, { practice: true, repetitions: 3, pauseSeconds: 3 }));
    const stale = utterances[0];
    act(() => stale.onend());
    act(() => result.current.stop());
    act(() => vi.advanceTimersByTime(10000));
    act(() => stale.onend());
    expect(utterances).toHaveLength(1);
    expect(result.current.practiceProgress).toBeNull();
    expect(result.current.practiceFinished).toBe(false);
  });
  it('changing commands or unmounting cannot restart a pending practice repetition', () => {
    const { result, unmount } = renderHook(useSpeech);
    act(() => result.current.speak(command, { practice: true, repetitions: 3, pauseSeconds: 3 }));
    act(() => utterances[0].onend());
    act(() => result.current.speak({ id: 'other', chinese: '关闭空调' }));
    act(() => vi.advanceTimersByTime(5000));
    expect(utterances).toHaveLength(2);
    expect(result.current.speakingId).toBe('other');
    act(() => result.current.speak(command, { practice: true, repetitions: 3 }));
    act(() => utterances[2].onend());
    unmount();
    act(() => vi.advanceTimersByTime(10000));
    expect(utterances).toHaveLength(3);
  });
  it('uses zh-CN and the selected slow rate', () => {
    const { result } = renderHook(useSpeech);
    act(() => result.current.setRate(.75));
    act(() => result.current.speak(command));
    expect(utterances[0]).toMatchObject({ text: command.chinese, lang: 'zh-CN', rate: .75, voice });
    expect(result.current.speakingId).toBe(command.id);
    act(() => utterances[0].onend());
    expect(result.current.speakingId).toBeNull();
  });
  it('waits 1200ms after activation ends before speaking the command', () => {
    const { result } = renderHook(useSpeech);
    act(() => result.current.setPrependActivation(true));
    act(() => result.current.speak(command));
    expect(utterances[0].text).toBe('你好，小迪');
    act(() => vi.advanceTimersByTime(5000));
    expect(utterances).toHaveLength(1);
    act(() => utterances[0].onend());
    act(() => vi.advanceTimersByTime(1199));
    expect(utterances).toHaveLength(1);
    act(() => vi.advanceTimersByTime(1));
    expect(utterances[1].text).toBe(command.chinese);
  });
  it('cancels the pending command when stopped during the pause', () => {
    const { result } = renderHook(useSpeech);
    act(() => result.current.setPrependActivation(true));
    act(() => result.current.speak(command));
    act(() => utterances[0].onend());
    act(() => result.current.stop());
    act(() => vi.advanceTimersByTime(2000));
    expect(utterances).toHaveLength(1);
    expect(result.current.speakingId).toBeNull();
  });
  it('ignores late callbacks from an interrupted command', () => {
    const { result } = renderHook(useSpeech);
    act(() => result.current.setPrependActivation(true));
    act(() => result.current.speak(command));
    const stale = utterances[0];
    act(() => result.current.speak({ id: 'other', chinese: '关闭空调' }));
    act(() => stale.onend());
    act(() => vi.advanceTimersByTime(2000));
    expect(utterances).toHaveLength(2);
    expect(result.current.speakingId).toBe('other');
  });
  it('requests zh-CN from the system when the browser reports no voices', () => {
    synth.getVoices.mockReturnValue([]);
    const { result } = renderHook(useSpeech);
    act(() => result.current.speak(command));
    expect(utterances).toHaveLength(1);
    expect(utterances[0].lang).toBe('zh-CN');
    expect(utterances[0].voice).toBeUndefined();
    expect(result.current.error).toBe('');
    expect(result.current.hasChineseVoice).toBe(false);
    synth.getVoices.mockReturnValue([voice]);
    act(() => synth.addEventListener.mock.calls.find(call => call[0] === 'voiceschanged')[1]());
    expect(result.current.hasChineseVoice).toBe(true);
  });
  it.each(['zh-CN', 'zh_CN', 'zh_CN_#Hans', 'zh-Hans-CN', 'cmn-CN', 'cmn-Hans-CN', 'zh-Hans', 'cmn', 'zh'])('recognizes Mandarin locale %s', lang => {
    const androidVoice = { ...voice, lang };
    synth.getVoices.mockReturnValue([androidVoice]);
    const { result } = renderHook(useSpeech);
    expect(result.current.hasChineseVoice).toBe(true);
    act(() => result.current.speak(command));
    expect(utterances[0].voice).toEqual(androidVoice);
    expect(utterances[0].lang).toBe('zh-CN');
  });
  it('does not substitute Cantonese or other regional voices for mainland Mandarin', () => {
    for (const lang of ['yue-HK', 'zh-HK', 'zh-Hant-HK', 'zh-yue', 'zh-TW', 'es-ES', 'en-US']) {
      expect(mandarinScore({ lang })).toBe(0);
    }
    expect(chooseMandarinVoice([{ lang: 'zh-HK' }])).toBeNull();
  });
  it('prefers a mainland voice over a generic Chinese voice and local over remote for the same locale', () => {
    const generic = { name: 'Generic', lang: 'zh', localService: true };
    const remote = { name: 'Network', lang: 'zh-CN', localService: false };
    expect(chooseMandarinVoice([generic, remote, voice])).toBe(voice);
    expect(chooseMandarinVoice([generic, remote])).toBe(remote);
  });
  it('finds a late-loaded voice even if voiceschanged never fires', () => {
    synth.getVoices.mockReturnValue([]);
    const { result } = renderHook(useSpeech);
    act(() => vi.advanceTimersByTime(1200));
    synth.getVoices.mockReturnValue([{ ...voice, lang: 'zh_CN_#Hans' }]);
    act(() => vi.advanceTimersByTime(1300));
    expect(result.current.hasChineseVoice).toBe(true);
    expect(result.current.checkingVoices).toBe(false);
  });
  it('refreshes when returning from Android settings and supports a manual refresh', () => {
    synth.getVoices.mockReturnValue([]);
    const { result } = renderHook(useSpeech);
    synth.getVoices.mockReturnValue([voice]);
    act(() => window.dispatchEvent(new Event('focus')));
    expect(result.current.hasChineseVoice).toBe(true);
    synth.getVoices.mockReturnValue([]);
    act(() => result.current.refreshVoices());
    act(() => vi.advanceTimersByTime(5000));
    expect(result.current.hasChineseVoice).toBe(false);
    expect(result.current.checkingVoices).toBe(false);
  });
  it('uses the latest list during a tap even without a voice change event', () => {
    synth.getVoices.mockReturnValue([]);
    const { result } = renderHook(useSpeech);
    synth.getVoices.mockReturnValue([voice]);
    act(() => result.current.speak(command));
    expect(utterances[0].voice).toBe(voice);
  });
  it('supports a persisted voice preference and explicit system selection', () => {
    const second = { ...voice, name: 'Second', voiceURI: 'second', localService: false };
    synth.getVoices.mockReturnValue([voice, second]);
    const { result, unmount } = renderHook(useSpeech);
    act(() => result.current.setPreferredVoiceKey(voiceKey(second)));
    act(() => result.current.speak(command));
    expect(utterances[0].voice).toBe(second);
    unmount();
    const next = renderHook(useSpeech);
    expect(next.result.current.voiceName).toBe('Second');
    act(() => next.result.current.setPreferredVoiceKey('system'));
    act(() => next.result.current.speak(command));
    expect(utterances[1].voice).toBeUndefined();
    expect(utterances[1].lang).toBe('zh-CN');
  });
  it('reports an actual language error instead of inferring installation from getVoices', () => {
    synth.getVoices.mockReturnValue([]);
    const { result } = renderHook(useSpeech);
    act(() => result.current.speak(command));
    act(() => utterances[0].onerror({ error: 'language-unavailable' }));
    expect(result.current.error).toContain('El motor no pudo usar mandarín');
    expect(result.current.speakingId).toBeNull();
    expect(result.current.playbackResult).toBe('');
  });
  it('cancels delayed speech on unmount', () => {
    const { result, unmount } = renderHook(useSpeech);
    act(() => result.current.setPrependActivation(true));
    act(() => result.current.speak(command));
    act(() => utterances[0].onend());
    unmount();
    act(() => vi.advanceTimersByTime(3000));
    expect(utterances).toHaveLength(1);
  });
  it('does not duplicate the wake phrase when playing the greeting itself', () => {
    const { result } = renderHook(useSpeech);
    act(() => result.current.setPrependActivation(true));
    act(() => result.current.speak({ id: 'system-1', chinese: '你好，小迪' }));
    act(() => utterances[0].onend());
    act(() => vi.advanceTimersByTime(2000));
    expect(utterances).toHaveLength(1);
    expect(result.current.speakingId).toBeNull();
  });
});
