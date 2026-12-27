import { test, expect } from '@playwright/test';

test('search, category filters, model favorites, persistence and driving mode', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await expect(page.locator('.command-card')).toHaveCount(66);
  await page.getByRole('searchbox').fill('baul');
  await expect(page.locator('.command-card')).toHaveCount(2);
  await page.getByRole('button', { name: 'Añadir a favoritos: Abrir maletero / cajuela', exact: true }).click();
  await page.getByRole('tab', { name: /Favoritos/ }).click();
  await expect(page.locator('.command-card')).toHaveCount(1);
  await page.getByLabel('Tu vehículo', { exact: true }).selectOption('dolphin-mini');
  await expect(page.locator('.command-card')).toHaveCount(0);
  await page.getByLabel('Tu vehículo', { exact: true }).selectOption('yuan-up');
  await expect(page.locator('.command-card')).toHaveCount(1);
  await page.reload();
  await page.getByRole('tab', { name: /Favoritos/ }).click();
  await expect(page.locator('.command-card')).toHaveCount(1);
  await page.getByRole('button', { name: 'Modo conducción' }).click();
  await expect(page.locator('.driving-card')).toHaveCount(1);
  expect(await page.locator('.play-button').evaluate(el => el.getBoundingClientRect().height)).toBeGreaterThanOrEqual(78);
  await page.getByRole('button', { name: 'Salir de conducción' }).click();
  await page.getByRole('tab', { name: /Explorar/ }).click();
  await page.getByRole('button', { name: 'Climatización', exact: true }).click();
  await expect(page.locator('.command-card')).toHaveCount(15);
  expect(errors).toEqual([]);
});

test('equipment is configurable per model and never assumed', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Configurar equipamiento' }).click();
  await page.getByLabel('Mostrar solo comandos de mi equipamiento').check();
  await page.getByLabel('Techo corredizo', { exact: true }).check();
  await page.getByRole('button', { name: 'Guardar equipamiento' }).click();
  await page.getByRole('searchbox').fill('techo');
  await expect(page.locator('.command-card')).toHaveCount(2);
  await page.getByLabel('Tu vehículo', { exact: true }).selectOption('dolphin-mini');
  await expect(page.locator('.command-card')).toHaveCount(0);
});

test('speech controls work with a device voice', async ({ page }) => {
  await page.addInitScript(() => {
    window.__utterances = [];
    window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
      getVoices: () => [{ name: 'Test Mandarin', lang: 'zh-CN', localService: true }],
      addEventListener() {}, removeEventListener() {}, cancel() {},
      speak(utterance) { window.__utterances.push(utterance); },
    } });
  });
  await page.goto('/');
  await page.getByRole('checkbox', { name: /Anteponer activación/ }).check();
  await page.getByRole('button', { name: /Lento/ }).click();
  await page.getByRole('button', { name: 'Vista rápida', exact: true }).click();
  await page.getByRole('searchbox').fill('encender aire acondicionado');
  await page.getByRole('button', { name: 'Escuchar: Encender aire acondicionado', exact: true }).click();
  expect(await page.evaluate(() => window.__utterances[0].text)).toBe('你好，小迪');
  await page.evaluate(() => window.__utterances[0].onend());
  await expect.poll(() => page.evaluate(() => window.__utterances.length)).toBe(2);
  expect(await page.evaluate(() => window.__utterances[1].rate)).toBe(.75);
  await expect(page.locator('.is-playing')).toHaveCount(1);
  await page.getByRole('button', { name: 'Detener audio', exact: true }).click();
  await expect(page.locator('.is-playing')).toHaveCount(0);
});

test('quick view keeps icons and Spanish actions, persists and works with favorites and driving', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.command-icon')).toHaveCount(66);
  await page.getByRole('button', { name: 'Añadir a favoritos: Encender aire acondicionado', exact: true }).click();
  await page.getByRole('button', { name: 'Vista rápida', exact: true }).click();
  await expect(page.locator('.quick-card')).toHaveCount(66);
  await expect(page.locator('.chinese, .pinyin, .phonetic, .optional-label, .card-top')).toHaveCount(0);
  await expect(page.locator('.quick-card button')).toHaveCount(66);
  await expect(page.locator('.quick-card').filter({ hasText: 'Encender aire acondicionado' }).getByRole('heading')).toHaveText('Encender aire acondicionado');
  await page.getByRole('searchbox').fill('volumen');
  await expect(page.locator('.quick-card')).toHaveCount(2);
  await page.reload();
  await expect(page.getByRole('button', { name: 'Vista rápida', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.quick-card')).toHaveCount(66);
  await page.getByRole('tab', { name: /Favoritos/ }).click();
  await expect(page.locator('.quick-card')).toHaveCount(1);
  await page.getByRole('button', { name: 'Modo conducción' }).click();
  await expect(page.locator('.driving-card.quick-card')).toHaveCount(1);
  expect(await page.locator('.play-button').evaluate(el => el.getBoundingClientRect().height)).toBeGreaterThanOrEqual(78);
  await page.getByRole('button', { name: 'Vista rápida', exact: true }).click();
  await expect(page.locator('.chinese')).toHaveCount(1);
  await expect(page.locator('.star-button')).toHaveCount(1);
});

test('Android locale variants are detected and voice selection persists', async ({ page }) => {
  await page.addInitScript(() => {
    window.__utterances = [];
    window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
      getVoices: () => [
        { name: 'Google mandarín', lang: 'zh_CN_#Hans', localService: true, voiceURI: 'mandarin' },
        { name: 'Español', lang: 'es-ES', localService: true, voiceURI: 'spanish' },
      ],
      addEventListener() {}, removeEventListener() {}, cancel() {},
      speak(utterance) { window.__utterances.push(utterance); },
    } });
  });
  await page.goto('/');
  await expect(page.locator('.voice-notice')).toHaveCount(0);
  await page.getByRole('button', { name: 'Configurar voz', exact: true }).click();
  await expect(page.getByText('Voz de mandarín detectada', { exact: true })).toBeVisible();
  await page.getByLabel('Voz para los comandos').selectOption('mandarin|zh_CN_#Hans');
  await page.getByRole('button', { name: 'Probar voz', exact: true }).click();
  expect(await page.evaluate(() => window.__utterances[0].voice.lang)).toBe('zh_CN_#Hans');
  await page.evaluate(() => window.__utterances[0].onend());
  await expect(page.getByText(/El motor terminó la reproducción/)).toBeVisible();
  await page.getByText(/Ver voces que informa el navegador/).click();
  await expect(page.locator('.detected-voices li')).toHaveCount(2);
  await page.reload();
  await page.getByRole('button', { name: 'Configurar voz', exact: true }).click();
  await expect(page.getByLabel('Voz para los comandos')).toHaveValue('mandarin|zh_CN_#Hans');
});

test('an empty browser voice list does not block the zh-CN test and reports actual errors', async ({ page }) => {
  await page.addInitScript(() => {
    window.__utterances = [];
    window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
      getVoices: () => [], addEventListener() {}, removeEventListener() {}, cancel() {},
      speak(utterance) { window.__utterances.push(utterance); },
    } });
  });
  await page.goto('/');
  await page.getByRole('button', { name: 'Revisar voz', exact: true }).click();
  await page.getByLabel('Voz para los comandos').selectOption('system');
  await page.getByRole('button', { name: 'Probar voz', exact: true }).click();
  expect(await page.evaluate(() => window.__utterances[0].lang)).toBe('zh-CN');
  expect(await page.evaluate(() => window.__utterances[0].voice === undefined)).toBe(true);
  await page.evaluate(() => window.__utterances[0].onerror({ error: 'language-unavailable' }));
  await expect(page.locator('.voice-error')).toContainText('El motor no pudo usar mandarín');
  await expect(page.locator('.voice-result')).toHaveCount(0);
});

test('PWA shell and catalog load offline after installation', async ({ page, context }) => {
  await page.goto('/');
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.reload();
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  const manifest = await page.evaluate(async () => (await fetch('./manifest.json')).json());
  expect(manifest.icons.map(icon => icon.sizes)).toContain('512x512');
  for (const icon of manifest.icons) {
    const dimensions = await page.evaluate(async src => {
      const image = new Image(); image.src = src; await image.decode(); return `${image.width}x${image.height}`;
    }, icon.src);
    expect(dimensions).toBe(icon.sizes);
  }
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator('.command-card')).toHaveCount(66);
  await expect(page.getByText(/Estás sin conexión/)).toBeVisible();
  await page.getByRole('searchbox').fill('volumen');
  await expect(page.locator('.command-card')).toHaveCount(2);
});

test('mobile and desktop layouts stay within the viewport', async ({ page }) => {
  await page.goto('/');
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    expect(await page.locator('.play-button').first().evaluate(el => el.getBoundingClientRect().height)).toBeGreaterThanOrEqual(48);
  }
  await page.screenshot({ path: 'test-results/desktop.png', fullPage: false });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: 'test-results/mobile.png', fullPage: false });
});
