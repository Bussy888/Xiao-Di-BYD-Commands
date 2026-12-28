import { commands, models } from '../data/commands';
import { commandList, defaultPractice, getCommand, isHome, isRecord, moveFavorite, validPractice } from '../data/library';
import { validTemperature } from '../data/temperature';
import { useStoredState } from './useStoredState';

export function useLibrary() {
  const [modelId, setModelId] = useStoredState('xiaodi-model', 'yuan-up', v => models.some(m => m.id === v));
  const [favorites, setFavorites] = useStoredState('xiaodi-favorites', {}, isRecord);
  const [equipmentByModel, setEquipment] = useStoredState('xiaodi-equipment', {}, isRecord);
  const [reviews, setReviews] = useStoredState('xiaodi-reviews', {}, isRecord);
  const [temperatures, setTemperatures] = useStoredState('xiaodi-temperatures', {}, isRecord);
  const [home, setHome] = useStoredState('xiaodi-home', 'all', isHome);
  const [quick, setQuick] = useStoredState('xiaodi-quick-view', false, v => typeof v === 'boolean');
  const [buttonSide, setButtonSide] = useStoredState('xiaodi-button-side', 'right', v => ['left', 'right'].includes(v));
  const [practiceOptions, setPracticeOptions] = useStoredState('xiaodi-practice', defaultPractice, validPractice);
  const savedCommands = commandList(favorites[modelId]);
  const saved = savedCommands.map(command => command.id);
  const catalog = [...commands, ...savedCommands.filter(command => command.id.startsWith('temperature-'))];
  const selectedEquipment = Array.isArray(equipmentByModel[modelId]) ? equipmentByModel[modelId] : [];
  const currentReviews = isRecord(reviews[modelId]) ? reviews[modelId] : {};
  const temperature = validTemperature(temperatures[modelId]) ? temperatures[modelId] : 22;

  const toggleFavorite = id => {
    if (!getCommand(id)) return;
    setFavorites(prev => {
      const existing = commandList(prev[modelId]).map(command => command.id);
      return { ...prev, [modelId]: existing.includes(id) ? existing.filter(item => item !== id) : [...existing, id] };
    });
  };
  const reorderFavorite = (id, direction) => setFavorites(prev => ({ ...prev, [modelId]: moveFavorite(commandList(prev[modelId]).map(command => command.id), id, direction) }));
  const setTemperature = value => { if (validTemperature(value)) setTemperatures(prev => ({ ...prev, [modelId]: value })); };
  const saveReview = (id, status, note) => setReviews(prev => {
    const entries = { ...(isRecord(prev[modelId]) ? prev[modelId] : {}) };
    if (status === 'untested') delete entries[id];
    else entries[id] = { status, note: note.trim().slice(0, 240), testedAt: new Date().toISOString() };
    return { ...prev, [modelId]: entries };
  });
  const restore = backup => {
    setModelId(backup.modelId); setFavorites(backup.favorites); setEquipment(backup.equipment);
    setReviews(backup.reviews); setTemperatures(backup.settings.temperatures);
    setHome(backup.settings.home); setQuick(backup.settings.quick); setButtonSide(backup.settings.buttonSide);
    setPracticeOptions(backup.settings.practice);
  };
  return {
    modelId, setModelId, model: models.find(model => model.id === modelId), favorites, equipmentByModel, setEquipment,
    reviews, temperatures, home, setHome, quick, setQuick, buttonSide, setButtonSide,
    practiceOptions, setPracticeOptions, saved, savedCommands, catalog, selectedEquipment, currentReviews, temperature,
    toggleFavorite, reorderFavorite, setTemperature, saveReview, restore,
  };
}
