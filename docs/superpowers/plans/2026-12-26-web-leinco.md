# Web de Leinco Colombia Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

> **Nota:** el plan se ejecutó con seis páginas; después se unieron en `sitio/index.html` por pedido del usuario (ver el diseño).

**Goal:** Sitio corporativo de seis páginas que lleve a las empresas a escribir por WhatsApp.

**Architecture:** HTML estático en `sitio/`, autocontenido para publicarse tal cual. CSS y JavaScript compartidos; la cabecera y el pie van escritos en cada página y una prueba vigila que no difieran.

**Tech Stack:** HTML, CSS, JavaScript sin dependencias; pruebas con `node --test` y el Playwright ya instalado.

**Spec:** `docs/superpowers/specs/2026-12-26-web-leinco-design.md`

## Global Constraints
- Colores: `#0A1A5C`, `#525252`, `#C0C0C0`, blanco.
- Frase de portada: «El café de su oficina también habla de su empresa». Trato de «usted».
- Datos que faltan: texto visible marcado «pendiente»; no inventar datos de la empresa.
- No usar `persona-escritorio-vitro-s1.webp` (dice «UITRO S1»).
- Botón de WhatsApp en todas las páginas, con `data-evento="whatsapp"`.
- El número vive solo en `sitio/js/config.js`.
- Se ve bien desde 360 px de ancho.

## Review Focus
1. Número de WhatsApp vacío: el botón avisa «Número pendiente» y no abre un enlace roto (Tarea 1).
2. Número escrito como `+57 300 000 0000`: el enlace usa solo dígitos (Tarea 1).
3. Celular de 360 px: sin desplazamiento horizontal y menú utilizable (Tareas 1 y 5).
4. Movimiento reducido: el carrusel no avanza solo (Tarea 2).
5. Enlace con ancla inexistente (`maquinas.html#otra`): se muestra la primera máquina (Tarea 3).

## Estructura
- `sitio/{index,nosotros,maquinas,modalidades,bebidas,servicio}.html`
- `sitio/css/estilos.css`, `sitio/js/{config,comun,carrusel,selector}.js`
- `sitio/img/` (copias desde `material/`)
- `tests/sitio.test.js`, `tests/ayuda.js`

Las pruebas abren las páginas con `file://`. `tests/ayuda.js` exporta `abrir(pagina, opciones) -> {page, cerrar}`.
Comando de pruebas: `node --test tests/`.

### Task 1: Base común y WhatsApp
**Files:** Create `sitio/index.html` (cabecera, pie, `<main>` vacío), `sitio/css/estilos.css`, `sitio/js/config.js`, `sitio/js/comun.js`, `sitio/img/logo.webp`, `tests/ayuda.js`, `tests/sitio.test.js`

**Interfaces:** Produces `window.LEINCO = {whatsapp: '', mensaje: 'Hola, quiero información sobre café para mi empresa.'}`; `enlaceWhatsApp(numero, mensaje) -> string|null` (global y `module.exports`); clases `.cabecera`, `.pie`, `.boton-whatsapp`.

- [ ] Prueba: `enlaceWhatsApp('', 'a') === null`; `enlaceWhatsApp('+57 300 000 0000','Hola mundo') === 'https://wa.me/573000000000?text=Hola%20mundo'`; con número vacío, pulsar `.boton-whatsapp` muestra «Número pendiente»; a 360 px `scrollWidth <= 360` y los seis enlaces del menú son alcanzables.
- [ ] Ejecutar; debe fallar.
- [ ] Implementar. En celular el menú se abre con un botón `.menu-boton`.
- [ ] Ejecutar; debe pasar. Commit.

### Task 2: Inicio con carrusel
**Files:** Modify `sitio/index.html`; Create `sitio/js/carrusel.js`, imágenes en `sitio/img/portada/`

**Interfaces:** Consumes base de Tarea 1. Produces `siguiente(actual, paso, total) -> number`.

- [ ] Prueba: `siguiente(0,-1,5) === 4`; `siguiente(4,1,5) === 0`; la frase exacta está en el `h1`; flechas y puntos cambian `.diapositiva.activa`; con `reducedMotion: 'reduce'` la activa no cambia tras 7 s; hay cinco tarjetas, una por cada otra página.
- [ ] Fallar; implementar (avance cada 6 s, pausa al pasar el cursor); pasar. Commit.

### Task 3: Máquinas
**Files:** Create `sitio/maquinas.html`, `sitio/js/selector.js`, `sitio/img/maquinas/`

**Interfaces:** Produces marcado `[data-selector] [data-opcion="id"]` + `[data-panel="id"]`, con `hash` de la URL como selección inicial. Ids: `vitro-s1`, `zensia`.

- [ ] Prueba: al abrir se ve solo `vitro-s1`; pulsar `zensia` muestra solo ese panel; `#otra` muestra `vitro-s1`; en la galería, pulsar una miniatura cambia la foto grande.
- [ ] Fallar; implementar (ficha con «pendiente»; Zensia usa las fotos con personas); pasar. Commit.

### Task 4: Bebidas e insumos
**Files:** Create `sitio/bebidas.html`, `sitio/img/bebidas/*.svg`

**Interfaces:** Consumes el selector de Tarea 3.

- [ ] Prueba: hay siete opciones (`espresso, americano, capuchino, latte, chocolate, cortado, agua`); elegir `latte` muestra su imagen y texto; aparecen «Café Quindío», «Juan Valdez», «Soca».
- [ ] Fallar; implementar con ilustraciones de tazas propias en SVG y marcas solo como texto; pasar. Commit.

### Task 5: Nosotros, Modalidades, Servicio y revisión final
**Files:** Create `sitio/nosotros.html`, `sitio/modalidades.html`, `sitio/servicio.html`

- [ ] Prueba: cada página despliega su contenido al pulsar (`<details>`); modalidades tiene «Venta por bebidas», «Empresarial», «Venta al público»; en las seis páginas la cabecera y el pie son iguales (salvo `aria-current`), no hay imágenes rotas ni enlaces internos sin archivo, y a 360 px no hay desplazamiento horizontal.
- [ ] Fallar; implementar con textos marcados «pendiente»; pasar.
- [ ] Capturas de las seis páginas en computador y celular, y revisarlas a ojo.
- [ ] Commit y push.
