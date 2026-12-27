import { describe, expect, it } from 'vitest';
import { commands, categories, equipment, matchesSearch } from './commands';
describe('command catalog', () => {
  it('includes all 66 commands, unique ids and valid equipment references', () => {
    expect(commands).toHaveLength(66);
    expect(new Set(commands.map(c => c.id)).size).toBe(66);
    expect(categories.map(category => commands.filter(c => c.category === category.id).length)).toEqual([11, 15, 11, 5, 10, 5, 9]);
    for (const command of commands) {
      expect(command.action && command.chinese && command.pinyin && command.phonetic && command.tags.length).toBeTruthy();
      if (command.requires) expect(equipment.some(e => e.id === command.requires)).toBe(true);
    }
  });
  it('finds accent-insensitive terms, Chinese characters and synonyms', () => {
    expect(commands.filter(c => matchesSearch(c, 'cancion anterior'))).toHaveLength(1);
    expect(commands.filter(c => matchesSearch(c, 'kongtiao')).length).toBeGreaterThan(0);
    expect(commands.filter(c => matchesSearch(c, '打开空调'))).toHaveLength(1);
    expect(commands.filter(c => matchesSearch(c, 'baul'))).toHaveLength(2);
  });
});
