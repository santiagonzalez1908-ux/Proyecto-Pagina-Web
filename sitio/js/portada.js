// Curva medida de la cortina: [tiempo, cobertura].
const CURVA = [[0, 0], [0.031, 0.006], [0.134, 0.012], [0.206, 0.023], [0.278, 0.047], [0.34, 0.07], [0.412, 0.105], [0.485, 0.158], [0.546, 0.246], [0.583, 0.55], [0.62, 0.825], [0.69, 0.9], [0.79, 0.94], [0.85, 0.956], [0.93, 0.975], [1, 1]];

function cobertura(t) {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const i = CURVA.findIndex(([x]) => x >= t);
  const [x0, y0] = CURVA[i - 1];
  const [x1, y1] = CURVA[i];
  const k = (t - x0) / (x1 - x0);
  return y0 + (y1 - y0) * k * k * (3 - 2 * k);
}

if (typeof module !== 'undefined') module.exports = { cobertura };

if (typeof document !== 'undefined') {
  const portada = document.querySelector('.portada');
  const diapositivas = [...portada.querySelectorAll('.diapositiva')];
  const pestanas = [...portada.querySelectorAll('.pestanas button')];
  const raya = portada.querySelector('.raya');
  const pausa = portada.querySelector('.pausa');
  const flotante = document.querySelector('.flotante');
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PROFUNDIDAD = { palabra: 0.4, sombra: 0.3, botella: 0.15, fruta: 0.55, esquina: 0.75 };
  const total = diapositivas.length;
  let actual = 0;
  let ocupada = false;
  let pausada = false;
  let aLaVista = true;
  let ultimaAccion = -Infinity;

  const bajada = portada.querySelector('.bajada');
  // Textos y color de la interfaz según la diapositiva que se ve.
  const vestir = (diapositiva) => {
    const { tono, texto, seccion } = diapositiva.dataset;
    portada.dataset.tono = tono;
    bajada.firstChild.textContent = `${texto} `;
    bajada.href = `#${seccion}`;
  };
  bajada.addEventListener('click', () => {
    const { elegir } = diapositivas[actual].dataset;
    if (elegir) document.querySelector(`#maquinas [data-opcion="${elegir}"]`).click();
  });

  const subrayar = () => {
    const activa = pestanas[Number(portada.dataset.destino ?? actual)];
    raya.style.width = `${activa.offsetWidth}px`;
    raya.style.transform = `translateX(${activa.offsetLeft}px)`;
  };

  // Escala del marco de 1440 x 900 y tamaño de cada palabra.
  const medir = () => {
    const { width, height } = portada.getBoundingClientRect();
    const movil = innerWidth <= 820 || innerHeight > innerWidth;
    const u = movil ? Math.min(width / 640, (height - 200) / 620) : Math.min(width / 1440, height / 900);
    portada.style.setProperty('--u', `${u}px`);
    portada.classList.toggle('movil', movil);
    const lienzo = document.createElement('canvas').getContext('2d');
    lienzo.font = '700 100px Poppins, system-ui, sans-serif';
    const maximo = movil ? Math.min(1440, width / u) * 0.92 : 1330;
    diapositivas.forEach((d) => {
      const palabra = d.querySelector('.palabra');
      const m = lienzo.measureText(palabra.textContent);
      const tinta = (m.actualBoundingBoxLeft + m.actualBoundingBoxRight) / 100;
      const letras = palabra.textContent.length;
      let tamano = 445;
      let espacio = 0.005;
      if ((tinta + espacio * (letras - 1)) * tamano > maximo) {
        espacio = -0.035;
        tamano = Math.min(445, (movil ? maximo : 1400) / (tinta + espacio * (letras - 1)));
      }
      palabra.style.fontSize = `calc(${tamano} * var(--u))`;
      palabra.style.letterSpacing = `${espacio}em`;
      palabra.style.top = `calc(${322 + 0.349 * tamano - 0.85 * tamano} * var(--u))`;
    });
    subrayar();
  };

  const terminar = (saliente, entrante) => {
    saliente.classList.remove('activa', 'saliendo');
    saliente.style.clipPath = '';
    entrante.classList.remove('entrando');
    entrante.classList.add('activa');
    [saliente, entrante].forEach((d) => d.querySelectorAll('.capa').forEach((c) => { c.style.transform = ''; }));
  };

  const ir = (destino, direccion) => {
    if (ocupada || destino === actual) return;
    const saliente = diapositivas[actual];
    const entrante = diapositivas[destino];
    portada.dataset.destino = destino;
    pestanas.forEach((p, i) => (i === destino ? p.setAttribute('aria-current', 'true') : p.removeAttribute('aria-current')));
    subrayar();
    const listo = () => {
      terminar(saliente, entrante);
      actual = destino;
      portada.dataset.actual = destino;
      delete portada.dataset.enTransicion;
      ocupada = false;
    };
    if (quieto) { vestir(entrante); listo(); return; }
    ocupada = true;
    portada.dataset.enTransicion = 'si';
    saliente.classList.add('saliendo');
    entrante.classList.add('entrando');
    const inicio = performance.now();
    const paso = (ahora) => {
      const t = (ahora - inicio) / 970;
      const ancho = saliente.querySelector('.marco').offsetWidth;
      const c = cobertura(Math.min(t, 1));
      // La interfaz cambia de color cuando la cortina va por la mitad.
      if (c >= 0.5) vestir(entrante);
      saliente.style.clipPath = direccion > 0 ? `inset(0 ${c * 100}% 0 0)` : `inset(0 0 0 ${c * 100}%)`;
      saliente.querySelectorAll('.capa').forEach((capa) => { capa.style.transform = `translateX(${-direccion * c * 0.14 * ancho}px)`; });
      const k = Math.min(Math.max((t - 0.5) / 0.42, 0), 1);
      const suave = 1 - (1 - k) * (1 - k);
      entrante.querySelectorAll('.capa').forEach((capa) => {
        capa.style.transform = `translateX(${direccion * (1 - suave) * PROFUNDIDAD[capa.dataset.capa] * ancho}px)`;
      });
      if (t < 1 || k < 1) requestAnimationFrame(paso);
      else listo();
    };
    requestAnimationFrame(paso);
  };

  const mover = (direccion) => ir((actual + direccion + total) % total, direccion);
  const tocar = () => { ultimaAccion = performance.now(); };

  pestanas.forEach((p, i) => p.addEventListener('click', () => { tocar(); ir(i, i > actual ? 1 : -1); }));
  portada.querySelector('.anterior').addEventListener('click', () => { tocar(); mover(-1); });
  portada.querySelector('.posterior').addEventListener('click', () => { tocar(); mover(1); });
  addEventListener('keydown', (e) => {
    const paso = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!paso || !aLaVista) return;
    tocar();
    mover(paso);
  });

  let desde = null;
  portada.addEventListener('pointerdown', (e) => { desde = [e.clientX, e.clientY]; });
  addEventListener('pointerup', (e) => {
    if (!desde) return;
    const x = e.clientX - desde[0];
    const y = e.clientY - desde[1];
    desde = null;
    if (Math.abs(x) <= 45 || Math.abs(x) <= Math.abs(y)) return;
    tocar();
    mover(x < 0 ? 1 : -1);
  });
  addEventListener('pointercancel', () => { desde = null; });

  pausa.addEventListener('click', () => {
    pausada = !pausada;
    pausa.textContent = pausada ? '▶' : '❚❚';
    pausa.setAttribute('aria-label', pausada ? 'Reanudar el cambio automático' : 'Pausar el cambio automático');
  });
  setInterval(() => {
    if (!pausada && aLaVista && !document.hidden && performance.now() - ultimaAccion > 6000) mover(1);
  }, 2600);

  // Mientras se ve la portada no se muestra el botón flotante: taparía la flecha.
  new IntersectionObserver(([e]) => {
    aLaVista = e.intersectionRatio > 0.4;
    flotante.classList.toggle('oculto', aLaVista);
  }, { threshold: [0, 0.4, 1] }).observe(portada);

  addEventListener('resize', medir);
  medir();
  document.fonts.load('700 100px Poppins').then(() => document.fonts.ready).then(() => {
    medir();
    if (quieto) return;
    const curva = 'cubic-bezier(0.22, 0.8, 0.3, 1)';
    const primera = diapositivas[actual];
    const ancho = primera.querySelector('.marco').offsetWidth;
    primera.querySelectorAll('.capa').forEach((capa) => {
      capa.animate([{ transform: `translateX(${PROFUNDIDAD[capa.dataset.capa] * ancho}px)` }, { transform: 'none' }], { duration: 900, easing: curva });
    });
    ['.pestanas', 'h1', '.anterior', '.bajada', '.cotizar', '.posterior'].forEach((s, i) => {
      portada.querySelector(s).animate([{ opacity: 0, translate: '0 14px' }, { opacity: 1, translate: '0 0' }], { duration: 1000, delay: 330 + i * 80, easing: curva, fill: 'backwards' });
    });
  });
}
