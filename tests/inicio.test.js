const test = require('node:test');
const assert = require('node:assert');
const { abrir } = require('./ayuda');

const activa = (page) => page.evaluate(() => [...document.querySelectorAll('.diapositiva')].findIndex((d) => d.classList.contains('activa')));

test('siguiente da la vuelta en ambos sentidos', () => {
  const { siguiente } = require('../sitio/js/carrusel.js');
  assert.strictEqual(siguiente(0, -1, 5), 4);
  assert.strictEqual(siguiente(4, 1, 5), 0);
});

test('portada con la frase, flechas, puntos y cinco tarjetas', async () => {
  const { page, cerrar } = await abrir('index.html');
  try {
    assert.strictEqual(await page.locator('h1').innerText(), 'El café de su oficina también habla de su empresa');
    assert.strictEqual(await activa(page), 0);
    await page.click('.posterior');
    assert.strictEqual(await activa(page), 1);
    await page.click('.anterior');
    assert.strictEqual(await activa(page), 0);
    await page.locator('.puntos button').nth(3).click();
    assert.strictEqual(await activa(page), 3);
    const destinos = await page.locator('a.tarjeta').evaluateAll((a) => a.map((e) => e.getAttribute('href')));
    assert.deepStrictEqual(destinos, ['nosotros.html', 'maquinas.html', 'modalidades.html', 'bebidas.html', 'servicio.html']);
    assert.deepStrictEqual(page.errores, []);
  } finally { await cerrar(); }
});

test('avanza solo, salvo con movimiento reducido', async () => {
  for (const [reducedMotion, esperada] of [['no-preference', 1], ['reduce', 0]]) {
    const { page, cerrar } = await abrir('index.html', { reducedMotion });
    try {
      await page.mouse.move(0, 0);
      await page.waitForTimeout(7000);
      assert.strictEqual(await activa(page), esperada, reducedMotion);
    } finally { await cerrar(); }
  }
});
