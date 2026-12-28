import { readFile } from 'node:fs/promises';
import { test, expect } from '@playwright/test';

async function addFavorite(page, action) {
  await page.getByRole('searchbox').fill(action);
  await page.getByRole('button', { name: `Añadir a favoritos: ${action}`, exact: true }).click();
}
async function mockVoice(page) {
  await page.addInitScript(() => {
    window.__utterances = [];
    window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
      getVoices: () => [{ name: 'Mandarin', lang: 'zh-CN', localService: true }],
      addEventListener() {}, removeEventListener() {}, cancel() {},
      speak(utterance) { window.__utterances.push(utterance); },
    } });
  });
}

test('favorites can be reordered with touch buttons, persist and keep their order in large accesses', async ({ page }) => {
  await mockVoice(page);
  await page.goto('/');
  await addFavorite(page, 'Encender aire acondicionado');
  await addFavorite(page, 'Subir volumen');
  await page.getByRole('button', { name: 'Ver mis favoritos', exact: true }).click();
  await expect(page.locator('.command-card h3')).toHaveText(['Encender aire acondicionado', 'Subir volumen']);
  await page.getByRole('button', { name: 'Ordenar', exact: true }).click();
  await page.getByRole('button', { name: 'Subir favorito: Subir volumen', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Subir favorito: Subir volumen', exact: true })).toBeDisabled();
  await page.getByRole('button', { name: 'Listo', exact: true }).click();
  await expect(page.locator('.command-card h3')).toHaveText(['Subir volumen', 'Encender aire acondicionado']);
  await page.reload();
  await page.getByRole('button', { name: 'Ver mis favoritos', exact: true }).click();
  await expect(page.locator('.command-card h3')).toHaveText(['Subir volumen', 'Encender aire acondicionado']);
  await page.getByRole('button', { name: 'Modo conducción', exact: true }).click();
  await expect(page.locator('.driving-card.quick-card h3')).toHaveText(['Subir volumen', 'Encender aire acondicionado']);
  await page.screenshot({ path: 'test-results/large-accesses-mobile.png' });
});

test('home preference and reachable playback side persist without losing the full catalog', async ({ page }) => {
  await mockVoice(page);
  await page.goto('/');
  await addFavorite(page, 'Hola Xiao Di');
  await page.getByRole('button', { name: 'Abrir ajustes', exact: true }).click();
  const settingsBounds = await page.getByRole('dialog').boundingBox();
  expect(settingsBounds.y).toBeGreaterThanOrEqual(0);
  expect(settingsBounds.y + settingsBounds.height).toBeLessThanOrEqual(844);
  await page.getByRole('combobox', { name: 'Pantalla de inicio', exact: true }).selectOption('favorites');
  await page.getByRole('button', { name: /Izquierda/ }).click();
  await page.getByRole('button', { name: 'Listo', exact: true }).click();
  await page.reload();
  await expect(page.getByRole('tab', { name: /Favoritos/ })).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('.command-card')).toHaveCount(1);
  await page.getByRole('button', { name: 'Vista rápida', exact: true }).click();
  const left = await page.locator('.quick-card').evaluate(card => card.querySelector('.play-button').getBoundingClientRect().left < card.querySelector('.command-heading').getBoundingClientRect().left);
  expect(left).toBe(true);
  await page.getByRole('button', { name: 'Abrir ajustes', exact: true }).click();
  await page.getByRole('combobox', { name: 'Pantalla de inicio', exact: true }).selectOption('driving');
  await page.getByRole('button', { name: 'Listo', exact: true }).click();
  await page.reload();
  await expect(page.locator('.driving-card.quick-card')).toHaveCount(1);
  await page.getByRole('button', { name: 'Ver todos los comandos', exact: true }).click();
  await expect(page.locator('.quick-card')).toHaveCount(66);
  await page.getByRole('button', { name: 'Abrir ajustes', exact: true }).click();
  await page.getByRole('combobox', { name: 'Pantalla de inicio', exact: true }).selectOption('quick');
  await page.getByRole('button', { name: /Derecha/ }).click();
  await page.getByRole('button', { name: 'Listo', exact: true }).click();
  await page.reload();
  await expect(page.locator('.quick-card')).toHaveCount(66);
  expect(await page.locator('.quick-card').first().evaluate(card => card.querySelector('.play-button').getBoundingClientRect().left > card.querySelector('.command-heading').getBoundingClientRect().left)).toBe(true);
});

test('custom temperature speaks the selected degrees and saves a reusable model-specific favorite', async ({ page }) => {
  await mockVoice(page);
  await page.goto('/');
  await page.getByRole('button', { name: /Temperatura.*22/ }).click();
  for (let step = 0; step < 5; step++) await page.getByRole('button', { name: 'Subir un grado', exact: true }).click();
  await page.getByRole('button', { name: 'Reproducir 27 grados', exact: true }).click();
  expect(await page.evaluate(() => window.__utterances.at(-1).text)).toBe('空调调到27度');
  await page.getByRole('button', { name: 'Guardar temperatura en favoritos', exact: true }).click();
  await page.getByRole('button', { name: 'Cerrar', exact: true }).click();
  await page.getByRole('button', { name: 'Ver mis favoritos', exact: true }).click();
  await expect(page.locator('.command-card h3')).toHaveText(['Poner aire a 27 grados']);
  await page.getByRole('button', { name: 'Escuchar: Poner aire a 27 grados', exact: true }).click();
  expect(await page.evaluate(() => window.__utterances.at(-1).text)).toBe('空调调到27度');
  await page.getByLabel('Tu vehículo', { exact: true }).selectOption('dolphin-mini');
  await expect(page.locator('.command-card')).toHaveCount(0);
  await expect(page.getByRole('button', { name: /Temperatura.*22/ })).toBeVisible();
  await page.getByLabel('Tu vehículo', { exact: true }).selectOption('yuan-up');
  await expect(page.getByRole('button', { name: /Temperatura.*27/ })).toBeVisible();
  await page.reload();
  await page.getByRole('button', { name: 'Ver mis favoritos', exact: true }).click();
  await expect(page.locator('.command-card h3')).toHaveText(['Poner aire a 27 grados']);
});

test('personal test results and notes stay separate by vehicle and can filter commands', async ({ page }) => {
  await mockVoice(page);
  await page.goto('/');
  await page.getByRole('searchbox').fill('Encender aire acondicionado');
  await page.getByRole('button', { name: 'Resultado en mi auto: Encender aire acondicionado', exact: true }).click();
  await page.getByRole('button', { name: 'Sí, funcionó', exact: true }).click();
  await page.getByLabel('Nota opcional').fill('Probado con DiLink de mi vehículo');
  await page.getByRole('button', { name: 'Guardar resultado', exact: true }).click();
  await expect(page.getByText('Me funciona', { exact: true })).toBeVisible();
  await page.getByLabel('Filtrar por mis pruebas').selectOption('works');
  await expect(page.locator('.command-card')).toHaveCount(1);
  await page.getByLabel('Tu vehículo', { exact: true }).selectOption('dolphin-mini');
  await expect(page.locator('.command-card')).toHaveCount(0);
  await page.getByLabel('Filtrar por mis pruebas').selectOption('all');
  await expect(page.locator('.card-tools .result-untested')).toBeVisible();
  await page.getByLabel('Tu vehículo', { exact: true }).selectOption('yuan-up');
  await page.reload();
  await page.getByRole('searchbox').fill('Encender aire acondicionado');
  await page.getByRole('button', { name: 'Resultado en mi auto: Encender aire acondicionado', exact: true }).click();
  await expect(page.getByLabel('Nota opcional')).toHaveValue('Probado con DiLink de mi vehículo');
  await expect(page.getByRole('button', { name: 'Sí, funcionó', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Aún no lo probé', exact: true }).click();
  await page.getByRole('button', { name: 'Guardar resultado', exact: true }).click();
  await expect(page.locator('.card-tools .result-untested')).toBeVisible();
});

test('backup download and confirmed restoration preserve ordered favorites, model data and preferences', async ({ page }) => {
  await mockVoice(page);
  await page.addInitScript(() => {
    if (localStorage.getItem('daily-seeded')) return;
    localStorage.setItem('daily-seeded', 'yes');
    localStorage.setItem('xiaodi-favorites', JSON.stringify({ 'yuan-up': ['media-1', 'climate-1', 'temperature-27'] }));
    localStorage.setItem('xiaodi-equipment', JSON.stringify({ 'yuan-up': ['sunroof'] }));
    localStorage.setItem('xiaodi-temperatures', JSON.stringify({ 'yuan-up': 27 }));
    localStorage.setItem('xiaodi-reviews', JSON.stringify({ 'yuan-up': { 'climate-1': { status: 'works', note: 'Mi prueba', testedAt: '2026-12-27T12:00:00Z' } } }));
  });
  await page.goto('/');
  await page.getByRole('button', { name: 'Abrir ajustes', exact: true }).click();
  await page.getByRole('combobox', { name: 'Pantalla de inicio', exact: true }).selectOption('favorites');
  const downloading = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Descargar copia', exact: true }).click();
  const download = await downloading;
  const contents = await readFile(await download.path(), 'utf8');
  const backup = JSON.parse(contents);
  expect(backup.favorites['yuan-up']).toEqual(['media-1', 'climate-1', 'temperature-27']);
  expect(backup.reviews['yuan-up']['climate-1'].note).toBe('Mi prueba');
  await page.getByRole('button', { name: 'Listo', exact: true }).click();
  await page.getByRole('button', { name: 'Ver mis favoritos', exact: true }).click();
  await page.getByRole('button', { name: 'Quitar de favoritos: Subir volumen', exact: true }).click();
  await expect(page.locator('.command-card')).toHaveCount(2);
  await page.getByRole('button', { name: 'Abrir ajustes', exact: true }).click();
  await page.getByLabel('Elegir archivo de respaldo').setInputFiles({ name: 'malformado.json', mimeType: 'application/json', buffer: Buffer.from('{bad') });
  await expect(page.locator('.form-error')).toContainText('No se pudo leer');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('xiaodi-favorites'))['yuan-up'].length)).toBe(2);
  await page.getByLabel('Elegir archivo de respaldo').setInputFiles({ name: 'xiaodi-respaldo.json', mimeType: 'application/json', buffer: Buffer.from(contents) });
  await expect(page.getByText('Copia lista para restaurar', { exact: true })).toBeVisible();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('xiaodi-favorites'))['yuan-up'].length)).toBe(2);
  await page.getByRole('button', { name: 'Restaurar esta copia', exact: true }).click();
  await expect(page.locator('.form-success')).toContainText('Configuración restaurada');
  await page.getByRole('button', { name: 'Listo', exact: true }).click();
  await expect(page.locator('.command-card h3')).toHaveText(['Subir volumen', 'Encender aire acondicionado', 'Poner aire a 27 grados']);
  await page.reload();
  await expect(page.locator('.command-card h3')).toHaveText(['Subir volumen', 'Encender aire acondicionado', 'Poner aire a 27 grados']);
});

test('practice gives a learner turn, can finish and cancels pending repetition when closed', async ({ page }) => {
  await mockVoice(page);
  await page.goto('/');
  await page.clock.install({ time: new Date('2026-12-27T12:00:00Z') });
  await page.clock.pauseAt(new Date('2026-12-27T12:00:01Z'));
  await page.getByRole('checkbox', { name: /Anteponer activación/ }).check();
  await page.getByRole('searchbox').fill('Encender aire acondicionado');
  await page.getByRole('button', { name: 'Practicar: Encender aire acondicionado', exact: true }).click();
  await page.getByLabel('Tu pausa', { exact: true }).selectOption('3');
  await page.getByRole('button', { name: 'Empezar práctica', exact: true }).click();
  expect(await page.evaluate(() => window.__utterances[0].text)).toBe('打开空调');
  expect(await page.evaluate(() => window.__utterances[0].rate)).toBe(.75);
  await page.evaluate(() => window.__utterances[0].onend());
  await expect(page.locator('.practice-status')).toContainText('Tu turno');
  await page.clock.runFor(2999);
  expect(await page.evaluate(() => window.__utterances.length)).toBe(1);
  await page.clock.runFor(1);
  expect(await page.evaluate(() => window.__utterances.length)).toBe(2);
  await page.evaluate(() => window.__utterances[1].onend());
  await page.getByRole('button', { name: 'Cerrar', exact: true }).click();
  await page.clock.runFor(10000);
  expect(await page.evaluate(() => window.__utterances.length)).toBe(2);
  await page.getByRole('button', { name: 'Practicar: Encender aire acondicionado', exact: true }).click();
  await page.getByLabel('Repeticiones', { exact: true }).selectOption('1');
  await page.getByRole('button', { name: 'Empezar práctica', exact: true }).click();
  await page.evaluate(() => window.__utterances[2].onend());
  await page.clock.runFor(3000);
  await expect(page.locator('.practice-status')).toContainText('Práctica terminada');
  const closeBounds = await page.getByRole('button', { name: 'Cerrar', exact: true }).boundingBox();
  expect(closeBounds.y).toBeGreaterThanOrEqual(0);
  expect(closeBounds.y + closeBounds.height).toBeLessThanOrEqual(844);
  await page.screenshot({ path: 'test-results/practice-mobile.png' });
});
