import { commands } from './commands';

export const MIN_TEMPERATURE = 16;
export const MAX_TEMPERATURE = 30;
export const validTemperature = value => Number.isInteger(value) && value >= MIN_TEMPERATURE && value <= MAX_TEMPERATURE;

const units = [null, ['yī', 'i'], ['èr', 'er'], ['sān', 'san'], ['sì', 'si'], ['wǔ', 'u'], ['liù', 'liu'], ['qī', 'chi'], ['bā', 'ba'], ['jiǔ', 'yiu']];
export function createTemperatureCommand(value) {
  if (!validTemperature(value)) throw new Error('Elige una temperatura entera entre 16 y 30 °C.');
  if (value === 20 || value === 22) return commands.find(command => command.id === (value === 20 ? 'climate-5' : 'climate-6'));
  const tens = Math.floor(value / 10);
  const unit = value % 10;
  const pinyinNumber = `${tens === 1 ? '' : units[tens][0]}shí${unit ? `${unit === 2 ? "'" : ''}${units[unit][0]}` : ''}`;
  const phoneticNumber = [tens === 1 ? '' : units[tens][1], 'shi', unit ? units[unit][1] : ''].filter(Boolean).join('-');
  return {
    id: `temperature-${value}`, category: 'climate', action: `Poner aire a ${value} grados`,
    chinese: `空调调到${value}度`, pinyin: `Kōngtiáo tiáodào ${pinyinNumber} dù`,
    phonetic: `Kong-tiao tiao-dao ${phoneticNumber} du`, tags: ['temperatura', 'aire', 'grados', String(value)],
    requires: null, icon: 'Thermometer', indicator: `${value}°`,
  };
}
