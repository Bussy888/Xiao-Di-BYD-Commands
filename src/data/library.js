import { commands, models, equipment } from './commands';
import { createTemperatureCommand, validTemperature } from './temperature';

export const homeOptions = [
  { id: 'all', label: 'Todos los comandos' }, { id: 'favorites', label: 'Mis favoritos' },
  { id: 'quick', label: 'Vista rápida' }, { id: 'driving', label: 'Accesos grandes' },
];
export const defaultPractice = { repetitions: 2, pauseSeconds: 5, rate: .75 };
export const validPractice = value => value && [1, 2, 3].includes(value.repetitions) && [3, 5, 8].includes(value.pauseSeconds) && [.75, 1].includes(value.rate);
export const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);
export const isHome = value => homeOptions.some(option => option.id === value);
export function getCommand(id) {
  const existing = commands.find(command => command.id === id);
  if (existing) return existing;
  const match = typeof id === 'string' && /^temperature-(\d{2})$/.exec(id);
  return match && validTemperature(Number(match[1])) ? createTemperatureCommand(Number(match[1])) : null;
}
export const commandList = ids => [...new Set(Array.isArray(ids) ? ids : [])].map(getCommand).filter(Boolean);
export function moveFavorite(ids, id, direction) {
  const next = [...ids];
  const index = next.indexOf(id);
  const destination = index + direction;
  if (index < 0 || destination < 0 || destination >= next.length) return next;
  [next[index], next[destination]] = [next[destination], next[index]];
  return next;
}

function checked(condition) {
  if (!condition) throw new Error('El archivo no es un respaldo válido de Xiao Di o contiene datos incompatibles.');
}

// Rebuild every field from an allowlist: never spread arbitrary imported objects.
export function validateBackup(input) {
  checked(isRecord(input) && input.format === 'xiaodi-backup' && input.version === 1);
  checked(isRecord(input.favorites) && isRecord(input.equipment) && isRecord(input.reviews) && isRecord(input.settings));
  const settings = input.settings;
  checked(models.some(model => model.id === input.modelId));
  checked(isHome(settings.home) && typeof settings.quick === 'boolean' && ['left', 'right'].includes(settings.buttonSide));
  checked(validPractice(settings.practice) && [.75, 1].includes(settings.rate) && typeof settings.activation === 'boolean');
  checked(isRecord(settings.temperatures));
  const favorites = {}, installed = {}, reviews = {}, temperatures = {};
  for (const { id } of models) {
    const saved = input.favorites[id] ?? [];
    const features = input.equipment[id] ?? [];
    const results = input.reviews[id] ?? {};
    const temperature = settings.temperatures[id] ?? 22;
    checked(Array.isArray(saved) && saved.length <= 100 && saved.every(commandId => typeof commandId === 'string' && getCommand(commandId)));
    checked(Array.isArray(features) && features.length <= equipment.length && features.every(feature => equipment.some(item => item.id === feature)));
    checked(isRecord(results) && Object.keys(results).length <= 100 && validTemperature(temperature));
    favorites[id] = [...new Set(saved)];
    installed[id] = [...new Set(features)];
    temperatures[id] = temperature;
    reviews[id] = {};
    for (const [commandId, result] of Object.entries(results)) {
      checked(getCommand(commandId) && isRecord(result) && ['works', 'fails'].includes(result.status));
      checked(typeof result.note === 'string' && result.note.length <= 240 && typeof result.testedAt === 'string' && result.testedAt.length <= 40 && Number.isFinite(Date.parse(result.testedAt)));
      reviews[id][commandId] = { status: result.status, note: result.note, testedAt: result.testedAt };
    }
  }
  return {
    format: 'xiaodi-backup', version: 1, exportedAt: typeof input.exportedAt === 'string' ? input.exportedAt.slice(0, 40) : '',
    modelId: input.modelId, favorites, equipment: installed, reviews,
    settings: { home: settings.home, quick: settings.quick, buttonSide: settings.buttonSide, practice: { repetitions: settings.practice.repetitions, pauseSeconds: settings.practice.pauseSeconds, rate: settings.practice.rate }, temperatures, rate: settings.rate, activation: settings.activation },
  };
}

export function readBackup(text) {
  if (text.length > 1024 * 1024) throw new Error('El archivo es demasiado grande. Elige un respaldo de Xiao Di de menos de 1 MB.');
  let data;
  try { data = JSON.parse(text); } catch { throw new Error('No se pudo leer el archivo. Elige el archivo JSON que descargaste desde Xiao Di.'); }
  return validateBackup(data);
}

export function createBackup(library, speech) {
  return validateBackup({
    format: 'xiaodi-backup', version: 1, exportedAt: new Date().toISOString(),
    modelId: library.modelId, favorites: library.favorites, equipment: library.equipmentByModel, reviews: library.reviews,
    settings: { home: library.home, quick: library.quick, buttonSide: library.buttonSide, practice: library.practiceOptions, temperatures: library.temperatures, rate: speech.rate, activation: speech.prependActivation },
  });
}
