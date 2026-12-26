const test = require('node:test');
const assert = require('node:assert');
const { chromium } = require('playwright');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { abrir, SITIO } = require('./ayuda');

const activa = (page) => page.evaluate(() => [...document.querySelectorAll('.diapositiva')].findIndex((d) => d.classList.contains('activa')));
const url = (p) => pathToFileURL(path.join(SITIO, p)).href;

test('sin JavaScript, el celular conserva el menú y avisa sobre WhatsApp', async () => {
  const navegador = await chromium.launch();
  try {
    const page = await navegador.newPage({ javaScriptEnabled: false, viewport: { width: 360, height: 740 } });
    await page.goto(url('index.html'));
    assert.ok(await page.locator('.cabecera nav a').nth(3).isVisible());
    // El buscador de texto de Playwright ignora <noscript>; se consulta el elemento.
    const aviso = page.locator('noscript p');
    assert.ok(await aviso.isVisible());
    assert.strictEqual(await aviso.innerText(), 'Active JavaScript para escribirnos por WhatsApp.');
  } finally { await navegador.close(); }
});

test('si config.js falla, el menú sigue abriendo', async () => {
  const navegador = await chromium.launch();
  try {
    const page = await navegador.newPage({ viewport: { width: 360, height: 740 } });
    await page.route('**/config.js', (r) => r.fulfill({ contentType: 'text/javascript', body: "window.LEINCO = { whatsapp: '57" }));
    await page.goto(url('index.html'));
    await page.click('.menu-boton', { timeout: 3000 });
    assert.ok(await page.locator('.cabecera nav a').nth(3).isVisible());
  } finally { await navegador.close(); }
});

test('el carrusel tiene pausa y respeta la elección manual', async () => {
  const { page, cerrar } = await abrir('index.html');
  try {
    await page.locator('.puntos button').nth(2).focus();
    await page.keyboard.press('Enter');
    await page.evaluate(() => document.activeElement.blur());
    await page.mouse.move(0, 0);
    await page.waitForTimeout(7000);
    assert.strictEqual(await activa(page), 2, 'no debe avanzar tras elegir a mano');
    await page.click('.pausa');
    assert.strictEqual(await page.locator('.pausa').getAttribute('aria-label'), 'Pausar imágenes');
    await page.evaluate(() => document.activeElement.blur());
    await page.mouse.move(0, 0);
    await page.waitForTimeout(7000);
    assert.strictEqual(await activa(page), 3, 'al reanudar debe avanzar');
    await page.click('.pausa');
    assert.strictEqual(await page.locator('.pausa').getAttribute('aria-label'), 'Reanudar imágenes');
  } finally { await cerrar(); }
});
