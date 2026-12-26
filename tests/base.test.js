const test = require('node:test');
const assert = require('node:assert');
const { abrir } = require('./ayuda');

test('enlaceWhatsApp sin número devuelve null', () => {
  const { enlaceWhatsApp } = require('../sitio/js/comun.js');
  assert.strictEqual(enlaceWhatsApp('', 'a'), null);
});

test('enlaceWhatsApp usa solo dígitos', () => {
  const { enlaceWhatsApp } = require('../sitio/js/comun.js');
  assert.strictEqual(enlaceWhatsApp('+57 300 000 0000', 'Hola mundo'), 'https://wa.me/573000000000?text=Hola%20mundo');
});

test('sin número, el botón avisa que está pendiente', async () => {
  const { page, cerrar } = await abrir('index.html', { config: { whatsapp: '' } });
  try {
    await page.locator('.boton-whatsapp').first().click();
    assert.ok(await page.getByText('Número pendiente').isVisible());
    assert.match(page.url(), /index\.html/);
    assert.strictEqual(await page.locator('.boton-whatsapp').first().getAttribute('data-evento'), 'whatsapp');
    assert.deepStrictEqual(page.errores, []);
  } finally { await cerrar(); }
});

test('a 360 px no hay desplazamiento y el menú muestra siete enlaces', async () => {
  const { page, cerrar } = await abrir('index.html', { viewport: { width: 360, height: 740 } });
  try {
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth) <= 360);
    await page.click('.menu-boton');
    const enlaces = page.locator('.cabecera nav a');
    assert.strictEqual(await enlaces.count(), 7);
    for (let i = 0; i < 7; i++) assert.ok(await enlaces.nth(i).isVisible());
  } finally { await cerrar(); }
});
