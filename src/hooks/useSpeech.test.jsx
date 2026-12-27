import { act, renderHook, cleanup } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useSpeech } from './useSpeech';

let synth;
let utterances;
const command = { id: 'climate-1', chinese: '打开空调' };
const voice = { name: 'Mandarin local', lang: 'zh-CN', localService: true };
beforeEach(() => {
  vi.useFakeTimers();
  utterances = [];
  synth = { getVoices: vi.fn(() => [voice]), speak: vi.fn(u => utterances.push(u)), cancel: vi.fn(), addEventListener: vi.fn(), removeEventListener: vi.fn() };
  Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: synth });
  window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
});
afterEach(() => { cleanup(); vi.useRealTimers(); });

describe('speech lifecycle', () => {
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
  it('does not speak without a Mandarin voice and handles late voice loading', () => {
    synth.getVoices.mockReturnValue([]);
    const { result } = renderHook(useSpeech);
    act(() => result.current.speak(command));
    expect(utterances).toHaveLength(0);
    expect(result.current.error).toContain('Instala');
    synth.getVoices.mockReturnValue([voice]);
    act(() => synth.addEventListener.mock.calls.find(call => call[0] === 'voiceschanged')[1]());
    expect(result.current.hasChineseVoice).toBe(true);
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
