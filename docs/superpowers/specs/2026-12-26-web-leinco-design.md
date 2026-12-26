# Diseño: web de Leinco Colombia

Estado: aprobado. **Cambio del 2026-12-26:** tras ver la versión de varias páginas, el usuario pidió **una sola página de corrido** (enfoque A). El menú baja a cada sección, en este orden: inicio, quiénes somos, máquinas, modalidades, bebidas, proveedores y servicio. Lo que abajo se dice sobre varias páginas queda reemplazado; la interacción de cada sección se mantiene.

## Para qué
Hacer visible a Leinco Colombia ante grandes empresas que quieren mejorar el café de sus oficinas, y lograr que escriban por WhatsApp.

## Objetivos
- Tono corporativo, fresco y con movimiento.
- Que los clics muestren cosas distintas, no solo bajar y leer.
- Botón de WhatsApp visible en todas las páginas.

## Fuera de alcance por ahora
Publicidad en Google, venta en línea, pagos, usuarios y panel de administración.

## Qué sería un fracaso
Que parezca una plantilla genérica, un juego o un texto largo corrido.

## Enfoques considerados
| Enfoque | A favor | En contra |
|---|---|---|
| A. Una sola página interactiva | Todo en una visita, ideal para anuncios | Poco espacio por tema |
| **B. Varias páginas (elegido)** | Más formal y con espacio para detallar | Más textos y más navegación |
| C. Página que simula la máquina | Muy llamativa | Puede restar seriedad |

El usuario eligió B.

## Páginas
Menú superior común: logo, enlaces y botón de WhatsApp. Pie común con contacto.

| Página | Contenido | Al hacer clic |
|---|---|---|
| Inicio | Imágenes rotativas, frase fuerte, resumen con accesos a las demás | Flechas y puntos del carrusel; cada tarjeta lleva a su página |
| Quiénes somos | Presentación de la empresa | Bloques que se despliegan |
| Máquinas | Vitro S1 y Zensia | Elegir máquina abre su ficha y galería |
| Modalidades | Venta por bebidas, empresarial, venta al público | Cada tarjeta despliega su detalle |
| Bebidas e insumos | Opciones de bebidas y proveedores (Café Quindío, Juan Valdez, Soca y otros) | Elegir bebida cambia imagen y texto, como en la pantalla de la máquina |
| Servicio | Lo que incluye el servicio de Leinco | Pasos que se abren uno a uno |

Unir bebidas con proveedores es propuesta mía, para no tener páginas casi vacías.

## Estilo
- Colores del logo: `#0A1A5C`, `#525252`, `#C0C0C0` y blanco (ver `material/colores/`).
- Fotos grandes, mucho espacio y transiciones suaves. Se respeta la opción del sistema de reducir movimiento.
- Frase de portada (propuesta): «El café de su oficina también habla de su empresa».
- Trato de «usted».

## Técnica (decisión mía)
- HTML, CSS y JavaScript sin programas adicionales: un archivo por página, estilos y script compartidos.
- Se ve bien en celular y computador.
- El número de WhatsApp queda en un solo lugar.
- Los clics en WhatsApp quedan identificados para medirlos cuando haya publicidad.
- Imágenes tomadas de `material/`.
- Publicación: por decidir.

## Pendiente del usuario
Mientras llega, se usa texto provisional marcado como «pendiente»; no se inventan datos de la empresa.
- Número de WhatsApp.
- Textos de quiénes somos y servicio.
- Detalle de cada modalidad.
- Lista de bebidas (provisional: las de la pantalla de la Vitro S1: espresso, americano, capuchino, café latte, chocolate, cortado y agua caliente).
- Imágenes o logos de insumos; sin ellos va solo el nombre.
- Fichas de las máquinas y foto de la Zensia sola.
- Corregir la foto del escritorio, que dice «UITRO S1»; no se usará hasta entonces.

## Portada de bebidas (cambio del 2026-12-26)
El usuario pidió adaptar a la máquina de café un encargo detallado de portada tipo «deslizador de sabores». Reemplaza las fotos rotativas.
- Cuatro bebidas (Espresso, Capuchino, Latte, Chocolate), cada una con color plano, palabra gigante, la Vitro S1 recortada en el centro e ingredientes flotando.
- Cortina de 970 ms con la curva medida del encargo, paralaje por capas, avance cada 2,6 s con pausa de 6 s tras una acción, teclado y deslizamiento.
- Cambios al adaptarlo: se conserva la cabecera del sitio; las pestañas van dentro de la portada; hay botón de pausa; la frase principal se mantiene; los ingredientes son ilustraciones propias.

**Ajuste posterior:** la portada no muestra bebidas sino máquinas y lo que ofrece la empresa: Vitro S1, Zensia, Insumos y Servicio. Solo colores de la marca (azul, blanco, gris, plata) y solo granos de café flotando.

**Portada vigente:** tres diapositivas. 1) Máquinas: Vitro S1 y Zensia juntas. 2) Productos: empaques (Café Quindío y Juan Valdez; faltan más). 3) Bebidas: tazas volando (chocolate, espresso, capuchino, americano, latte). Se retiró la diapositiva de servicio.

**Ajuste:** los títulos gigantes se redujeron (máx. ~820 px de diseño). La diapositiva de bebidas usa las tazas con salpicaduras que entregó el usuario (material/portada/tazas-salpicando.webp), separadas en piezas que flotan.

**Aprobada la portada.** Debajo se añadieron, a pedido del usuario: la frase principal («Dale a tu equipo y tus clientes el café que se merecen, sin disparar tu presupuesto.») con foto de oficina, y la sección de planes (Alquiler, Edificios, Corporativo). Por confirmar: si los planes reemplazan a «Modalidades».

**Ajuste:** el usuario retiró las secciones «Quiénes somos», «Máquinas» y «Modalidades». Orden vigente: portada, frase, planes, bebidas, proveedores, servicio.

**Ajuste:** se añadieron «Pagos» (datáfono, sin contacto, QR, tarjeta corporativa; por confirmar cuáles acepta Leinco) y, al final, «Contacto» (formulario que abre WhatsApp y líneas de atención). Los datos van en sitio/js/config.js. Orden vigente: portada, frase, planes, pagos, bebidas, proveedores, servicio, contacto.

**Ajuste:** en la portada las palabras gigantes van por delante de los granos y ningún grano cruza los textos. La sección «Bebidas» es un collage de fotos (reemplaza el selector). Proveedores: Café Quindío, Juan Valdez, Soca, Colcafé Cappuccino, Corona y aromáticas Hindú (el usuario quitó base láctea BEC; Nescafé se refería a los capuchinos).

**Ajuste:** se retiró «Nuestro servicio» y en su lugar va «Quiénes somos» con el texto entregado por el usuario. Orden vigente: portada, frase, planes, pagos, bebidas, proveedores, quiénes somos, contacto.
