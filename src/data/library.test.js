import { describe, expect, it } from 'vitest';
import { createTemperatureCommand } from './temperature';
import { commands } from './commands';
import { createBackup, getCommand, moveFavorite, readBackup, validateBackup } from './library';

const fixture = () => createBackup({
  modelId: 'yuan-up', home: 'favorites', quick: true, buttonSide: 'left',
  favorites: { 'yuan-up': ['media-1', 'climate-1', 'temperature-27'] },
  equipmentByModel: { 'yuan-up': ['sunroof'] },
  reviews: { 'yuan-up': { 'climate-1': { status: 'works', note: 'Probado en mi auto', testedAt: '2026-12-27T12:00:00Z' } } },
  temperatures: { 'yuan-up': 27 }, practiceOptions: { repetitions: 3, pauseSeconds: 8, rate: .75 },
}, { rate: 1, prependActivation: true });

describe('temperature commands', () => {
  it.each([[16, 'shíliù', 'shi-liu'], [21, 'èrshíyī', 'er-shi-i'], [27, 'èrshíqī', 'er-shi-chi'], [30, 'sānshí', 'san-shi']])('generates %i degrees with pronunciation', (value, pinyin, phonetic) => {
    const command = createTemperatureCommand(value);
    expect(command.chinese).toBe(`空调调到${value}度`);
    expect(command.pinyin).toContain(pinyin);
    expect(command.phonetic).toContain(phonetic);
    expect(getCommand(command.id)).toEqual(command);
  });
  it('reuses the original 20 and 22 degree commands so favorites do not duplicate them', () => {
    expect(createTemperatureCommand(20)).toBe(commands.find(c => c.id === 'climate-5'));
    expect(createTemperatureCommand(22)).toBe(commands.find(c => c.id === 'climate-6'));
  });
  it.each([15, 31, 22.5, NaN, '22'])('rejects invalid temperature %s', value => {
    expect(() => createTemperatureCommand(value)).toThrow();
  });
});

describe('ordered favorites and backup', () => {
  it('moves a favorite without mutating the previous list or moving past either end', () => {
    const ids = ['media-1', 'climate-1', 'temperature-27'];
    expect(moveFavorite(ids, 'temperature-27', -1)).toEqual(['media-1', 'temperature-27', 'climate-1']);
    expect(moveFavorite(ids, 'media-1', -1)).toEqual(ids);
    expect(moveFavorite(ids, 'temperature-27', 1)).toEqual(ids);
    expect(ids).toEqual(['media-1', 'climate-1', 'temperature-27']);
  });
  it('round-trips all four models, ordered custom commands, reviews and settings', () => {
    const backup = fixture();
    expect(readBackup(JSON.stringify(backup))).toEqual(backup);
    expect(backup.favorites['yuan-up']).toEqual(['media-1', 'climate-1', 'temperature-27']);
    expect(backup.equipment['dolphin-mini']).toEqual([]);
    expect(backup.settings.temperatures['dolphin-mini']).toBe(22);
    expect(backup.settings.practice).toEqual({ repetitions: 3, pauseSeconds: 8, rate: .75 });
  });
  it('rejects malformed JSON, unknown formats, invalid command ids and invalid preferences', () => {
    expect(() => readBackup('{bad')).toThrow('No se pudo leer');
    for (const alter of [
      data => { data.version = 999; }, data => { data.format = 'another-app'; },
      data => { data.favorites['yuan-up'].push('unknown-command'); },
      data => { data.settings.temperatures['yuan-up'] = 35; },
      data => { data.settings.practice.pauseSeconds = 0; },
      data => { data.settings.home = 'unknown'; },
      data => { data.equipment['yuan-up'] = ['unknown']; },
      data => { data.reviews['yuan-up']['climate-1'].status = 'certified'; },
      data => { data.reviews['yuan-up']['climate-1'].note = 'a'.repeat(241); },
    ]) {
      const data = fixture(); alter(data);
      expect(() => validateBackup(data)).toThrow('respaldo válido');
    }
  });
  it('drops arbitrary imported properties and refuses oversized files', () => {
    const backup = fixture();
    const data = JSON.parse(JSON.stringify(backup).replace('"favorites":{', '"favorites":{"__proto__":{"polluted":true},'));
    data.settings.unknown = '<script>alert(1)</script>';
    const restored = validateBackup(data);
    expect(Object.hasOwn(restored.favorites, '__proto__')).toBe(false);
    expect(restored.settings.unknown).toBeUndefined();
    expect({}.polluted).toBeUndefined();
    expect(() => readBackup('x'.repeat(1024 * 1024 + 1))).toThrow('demasiado grande');
  });
});
