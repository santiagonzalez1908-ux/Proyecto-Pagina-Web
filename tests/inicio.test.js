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
          fuera: ['.pestanas', '.anterior', '.posterior', '.pausa'].filter((s) => { const c = caja(s); return c.left < -1 || c.right > innerWidth + 1 || c.top < hero.top - 1 || c.bottom > hero.bottom + 1; }),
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
    for (const [n, destino] of [[1, '#planes'], [2, '#proveedores'], [3, '#bebidas']]) {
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

test('ningún granito de café tapa los textos de la portada', async () => {
  for (const [width, height] of [[1440, 900], [1024, 700], [390, 844], [360, 640]]) {
    const { page, cerrar } = await abrir('index.html', { viewport: { width, height }, reducedMotion: 'reduce' });
    try {
      await page.evaluate(() => document.fonts.ready);
      for (let n = 1; n <= 3; n++) {
        await page.click(`.pestanas button:nth-of-type(${n})`);
        const choques = await page.evaluate(() => {
          const caja = (e) => e.getBoundingClientRect();
          const textos = [...document.querySelectorAll('.pestanas button, .portada h1, .portada .bajada')];
          const granos = [...document.querySelectorAll('.diapositiva.activa .pieza img')].filter((i) => /grano/.test(i.getAttribute('src')));
          const M = 10; // margen para el vaivén de la flotación
          return granos.flatMap((g) => textos.filter((t) => {
            const a = caja(g), b = caja(t);
            return a.left - M < b.right && a.right + M > b.left && a.top - M < b.bottom && a.bottom + M > b.top;
          }).map((t) => `${g.getAttribute('src')} sobre «${t.textContent.trim()}»`));
        });
        assert.deepStrictEqual(choques, [], `${width}x${height}, diapositiva ${n}`);
        // La palabra gigante se pinta por delante de todos los granos.
        const [palabra, ...capas] = await page.locator('.diapositiva.activa').evaluate((d) => ['palabra', 'fruta', 'esquina'].map((c) => Number(getComputedStyle(d.querySelector(`[data-capa="${c}"]`)).zIndex)));
        for (const z of capas) assert.ok(palabra > z, `${palabra} > ${z}`);
      }
    } finally { await cerrar(); }
  }
});

test('las pestañas van sin raya y la portada sin «Cotizar»', async () => {
  const { page, cerrar } = await abrir('index.html', { reducedMotion: 'reduce' });
  try {
    assert.strictEqual(await page.locator('.portada .raya, .portada .cotizar').count(), 0);
    assert.ok(!(await page.locator('.portada').innerText()).includes('COTIZAR'));
    const lineas = await page.locator('.pestanas button').evaluateAll((b) => b.map((e) => [getComputedStyle(e).textDecorationLine, getComputedStyle(e).borderBottomStyle]));
    for (const l of lineas) assert.deepStrictEqual(l, ['none', 'none']);
    await page.click('.pestanas button:nth-of-type(2)');
    assert.deepStrictEqual(page.errores, []);
  } finally { await cerrar(); }
});
