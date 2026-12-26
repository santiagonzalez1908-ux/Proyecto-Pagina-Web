const test = require('node:test');
const assert = require('node:assert');
const { abrir } = require('./ayuda');

test('la sección de pagos muestra la foto del datáfono y los medios de pago', async () => {
  const { page, cerrar } = await abrir('index.html', { reducedMotion: 'reduce' });
  try {
    assert.match(await page.locator('#pagos img').getAttribute('src'), /datafono/);
    const medios = (await page.locator('#pagos h3').allInnerTexts()).join(' | ');
    for (const palabra of ['Datáfono', 'contacto', 'QR', 'corporativa']) assert.ok(medios.includes(palabra), medios);
  } finally { await cerrar(); }
});

test('sin datos configurados, contacto dice «Pendiente» y no inventa números', async () => {
  const { page, cerrar } = await abrir('index.html', { reducedMotion: 'reduce', config: { whatsapp: '' } });
  try {
    assert.deepStrictEqual(await page.locator('#contacto [data-dato]').allInnerTexts(), ['Pendiente', 'Pendiente', 'Pendiente']);
    await page.fill('#contacto [name="nombre"]', 'Ana');
    await page.fill('#contacto [name="empresa"]', 'Acme');
    await page.click('#contacto button[type="submit"]');
    assert.strictEqual(await page.locator('.aviso').innerText(), 'Número pendiente');
  } finally { await cerrar(); }
});

test('contacto muestra los datos de Leinco como enlaces, sin horario', async () => {
  const { page, cerrar } = await abrir('index.html', { reducedMotion: 'reduce' });
  try {
    assert.deepStrictEqual(await page.locator('#contacto [data-dato]').allInnerTexts(), ['+57 316 257 5507', '+57 316 257 5507', 'santiagonzalez1908@gmail.com']);
    const enlaces = await page.locator('#contacto [data-dato] a').evaluateAll((a) => a.map((e) => e.getAttribute('href')));
    assert.ok(enlaces[0].startsWith('https://wa.me/573162575507?text='), enlaces[0]);
    assert.deepStrictEqual(enlaces.slice(1), ['tel:+573162575507', 'mailto:santiagonzalez1908@gmail.com']);
    assert.ok((await page.locator('.flotante').getAttribute('href')).startsWith('https://wa.me/573162575507'));
    assert.ok(!(await page.locator('#contacto').innerText()).includes('Horario'));
  } finally { await cerrar(); }
});

test('el formulario abre WhatsApp con los datos escritos', async () => {
  const { page, cerrar } = await abrir('index.html', { reducedMotion: 'reduce' });
  try {
    await page.evaluate(() => { window.LEINCO.whatsapp = '57 300 000 0000'; window.open = (u) => { window.abierta = u; }; });
    await page.fill('#contacto [name="nombre"]', 'Ana');
    await page.fill('#contacto [name="empresa"]', 'Acme');
    await page.selectOption('#contacto [name="interes"]', 'Edificios');
    await page.click('#contacto button[type="submit"]');
    const url = await page.evaluate(() => window.abierta);
    assert.ok(url.startsWith('https://wa.me/573000000000?text='), url);
    const texto = decodeURIComponent(url.split('text=')[1]);
    for (const parte of ['Ana', 'Acme', 'Edificios']) assert.ok(texto.includes(parte), texto);
  } finally { await cerrar(); }
});
