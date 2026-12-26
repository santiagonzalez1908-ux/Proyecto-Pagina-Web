function siguiente(actual, paso, total) {
  return (actual + paso + total) % total;
}

if (typeof module !== 'undefined') module.exports = { siguiente };

if (typeof document !== 'undefined') {
  const carrusel = document.querySelector('.carrusel');
  const fotos = carrusel.querySelectorAll('.diapositiva');
  const puntos = carrusel.querySelector('.puntos');
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pausa = carrusel.querySelector('.pausa');
  let pausado = quieto;
  let actual = 0;
  let reloj;

  const mostrar = (indice) => {
    actual = indice;
    fotos.forEach((f, i) => f.classList.toggle('activa', i === actual));
    [...puntos.children].forEach((p, i) => p.setAttribute('aria-current', i === actual));
  };
  const parar = () => clearInterval(reloj);
  const andar = () => {
    parar();
    if (!pausado) reloj = setInterval(() => mostrar(siguiente(actual, 1, fotos.length)), 6000);
  };

  const pausar = (valor) => {
    pausado = valor;
    pausa.textContent = valor ? '▶' : '❚❚';
    pausa.setAttribute('aria-label', valor ? 'Reanudar imágenes' : 'Pausar imágenes');
    if (valor) parar(); else andar();
  };
  const elegir = (indice) => { mostrar(indice); pausar(true); };

  fotos.forEach((_, i) => {
    const punto = document.createElement('button');
    punto.type = 'button';
    punto.setAttribute('aria-label', `Imagen ${i + 1}`);
    punto.addEventListener('click', () => elegir(i));
    puntos.append(punto);
  });
  carrusel.querySelector('.anterior').addEventListener('click', () => elegir(siguiente(actual, -1, fotos.length)));
  carrusel.querySelector('.posterior').addEventListener('click', () => elegir(siguiente(actual, 1, fotos.length)));
  carrusel.addEventListener('mouseenter', parar);
  carrusel.addEventListener('mouseleave', andar);
  pausa.addEventListener('click', () => pausar(!pausado));
  carrusel.addEventListener('focusin', parar);
  carrusel.addEventListener('focusout', andar);
  mostrar(0);
  pausar(pausado);
}
