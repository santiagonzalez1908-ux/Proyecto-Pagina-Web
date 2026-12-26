const test = require('node:test');
const assert = require('node:assert');
const { abrir } = require('./ayuda');

const actual = (page) => page.locator('#inicio').getAttribute('data-actual');
const quieta = (page) => page.waitForFunction(() => !document.querySelector('#inicio').dataset.enTransicion, null, { timeout: 4000 });

test('la cortina sigue la curva medida', () => {
  const { cobertura } = require('../sitio/js/portada.js');
  assert.strictEqual(cobertura(0), 0);
  assert.strictEqual(cobertura(1), 1);
  assert.ok(Math.abs(cobertura(0.583) - 0.55) < 1e-9);
  for (let t = 0.01; t <= 1; t += 0.01) assert.ok(cobertura(t) >= cobertura(t - 0.01));
});

test('máquinas, productos y bebidas; pestañas, flechas y teclado cambian y dan la vuelta', async () => {
  const { page, cerrar } = await abrir('index.html', { viewport: { width: 1440, height: 900 } });
  try {
    assert.deepStrictEqual(await page.locator('.pestanas button').allInnerTexts(), ['Máquinas', 'Productos', 'Bebidas']);
    assert.strictEqual(await page.locator('h1').innerText(), 'El café de su oficina también habla de su empresa');
    assert.strictEqual(await actual(page), '0');
    for (const [accion, esperado] of [[() => page.click('.anterior'), '2'], [() => page.click('.posterior'), '0'], [() => page.keyboard.press('ArrowRight'), '1'], [() => page.click('.pestanas button:nth-of-type(3)'), '2']]) {
      await accion();
      await quieta(page);
      assert.strictEqual(await actual(page), esperado);
    }
    assert.strictEqual(await page.locator('.diapositiva:visible').count(), 1);
    const [raya, pestana] = await Promise.all(['.raya', '.pestanas [aria-current="true"]'].map((s) => page.locator(s).evaluate((e) => Math.round(e.getBoundingClientRect().width))));
    await page.waitForTimeout(700);
    assert.ok(Math.abs(await page.locator('.raya').evaluate((e) => e.getBoundingClientRect().width) - pestana) <= 1, `${raya} ${pestana}`);
    assert.deepStrictEqual(page.errores, []);
  } finally { await cerrar(); }
});

test('deslizar con el dedo o el ratón cambia de bebida', async () => {
  const { page, cerrar } = await abrir('index.html', { viewport: { width: 1440, height: 900 } });
  try {
    await page.mouse.move(900, 500);
    await page.mouse.down();
    await page.mouse.move(700, 505);
    await page.mouse.up();
    await quieta(page);
    assert.strictEqual(await actual(page), '1');
  } finally { await cerrar(); }
});

test('avanza sola, espera tras una acción y se puede pausar', async () => {
  const { page, cerrar } = await abrir('index.html');
  try {
    await page.waitForFunction(() => document.querySelector('#inicio').dataset.actual === '1', null, { timeout: 4500 });
    await page.click('.posterior');
    await quieta(page);
    const tras = await actual(page);
    await page.waitForTimeout(3500);
    assert.strictEqual(await actual(page), tras, 'espera 6 s');
    await page.click('.pausa');
    await page.waitForTimeout(7000);
    assert.strictEqual(await actual(page), tras, 'en pausa no avanza');
  } finally { await cerrar(); }
});

test('con movimiento reducido el cambio es inmediato', async () => {
  const { page, cerrar } = await abrir('index.html', { reducedMotion: 'reduce' });
  try {
    await page.click('.posterior');
    assert.strictEqual(await actual(page), '1');
    assert.strictEqual(await page.locator('#inicio').getAttribute('data-en-transicion'), null);
  } finally { await cerrar(); }
});

test('cabe en computador y celular, y la página sigue hacia abajo', async () => {
  for (const [width, height] of [[1440, 900], [390, 844], [360, 640], [844, 390]]) {
    const { page, cerrar } = await abrir('index.html', { viewport: { width, height }, reducedMotion: 'reduce' });
    try {
      await page.evaluate(() => document.fonts.ready);
      const d = await page.evaluate(() => {
        const caja = (s) => document.querySelector(s).getBoundingClientRect();
        const hero = caja('#inicio');
        const palabra = caja('.diapositiva .palabra');
        return {
          ancho: document.documentElement.scrollWidth,
          palabra: [palabra.left, palabra.right],
          fuera: ['.pestanas', '.anterior', '.posterior', '.pausa', '.cotizar'].filter((s) => { const c = caja(s); return c.left < -1 || c.right > innerWidth + 1 || c.top < hero.top - 1 || c.bottom > hero.bottom + 1; }),
          maquina: document.querySelector('.maquina').naturalWidth,
          sigue: document.documentElement.scrollHeight > innerHeight * 2,
        };
      });
      assert.ok(d.ancho <= width, `${width}`);
      assert.ok(d.palabra[0] >= -1 && d.palabra[1] <= width + 1, `palabra ${width}: ${d.palabra}`);
      assert.deepStrictEqual(d.fuera, [], `${width}x${height}`);
      assert.ok(d.maquina > 0 && d.sigue);
    } finally { await cerrar(); }
  }
});

test('juntas las dos máquinas, luego los productos, luego las tazas; colores de la marca', async () => {
  const { page, cerrar } = await abrir('index.html');
  try {
    const d = await page.locator('.diapositiva').evaluateAll((todas) => todas.map((e) => ({
      fondo: getComputedStyle(e).backgroundColor,
      centro: [...e.querySelectorAll('[data-capa="botella"] img, [data-capa="fruta"] img.taza-volando')].map((i) => i.getAttribute('src').split('/').pop().split('.')[0]),
    })));
    assert.deepStrictEqual(d.map((x) => x.fondo), ['rgb(10, 26, 92)', 'rgb(255, 255, 255)', 'rgb(82, 82, 82)']);
    assert.deepStrictEqual(d.map((x) => x.centro), [['vitro-s1', 'zensia'], ['cafe-quindio', 'juan-valdez'], ['taza-negra', 'taza-latte']]);
  } finally { await cerrar(); }
});

test('en celular se ven las dos tazas completas', async () => {
  const { page, cerrar } = await abrir('index.html', { viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  try {
    await page.click('.pestanas button:nth-of-type(3)');
    const cajas = await page.locator('.diapositiva.activa .taza-volando').evaluateAll((t) => t.map((e) => e.getBoundingClientRect()).map((c) => [c.left, c.right, c.width]));
    assert.strictEqual(cajas.length, 2);
    for (const [izq, der, ancho] of cajas) assert.ok(izq >= 0 && der <= 390 && ancho > 40, `${izq} ${der} ${ancho}`);
  } finally { await cerrar(); }
});

test('el texto bajo cada diapositiva lleva a su sección', async () => {
  const { page, cerrar } = await abrir('index.html', { reducedMotion: 'reduce' });
  try {
    for (const [n, destino] of [[1, '#maquinas'], [2, '#proveedores'], [3, '#bebidas']]) {
      await page.click(`.pestanas button:nth-of-type(${n})`);
      assert.strictEqual(await page.locator('.bajada').getAttribute('href'), destino);
    }
  } finally { await cerrar(); }
});

test('los títulos gigantes no pasan del 60 % del ancho en computador', async () => {
  const { page, cerrar } = await abrir('index.html', { viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  try {
    await page.evaluate(() => document.fonts.ready);
    const anchos = await page.locator('.palabra').evaluateAll((p) => p.map((e) => e.getBoundingClientRect().width));
    for (const ancho of anchos) assert.ok(ancho <= 1440 * 0.6, `${anchos}`);
  } finally { await cerrar(); }
});
