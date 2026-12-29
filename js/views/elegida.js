import { CONTENIDO } from '../data/contenido.js';
import { MODALIDADES } from '../data/modalidades.js';
import { guardarModalidad, modalidadElegida } from '../services/eleccion.js';
import { getModalidad } from '../services/grupos.js';
import { celebrar } from '../ui/celebrar.js';
import { TONO } from '../ui/historia-modalidad.js';
import { dibujoCamino } from '../ui/dibujos-camino.js';
import { esc } from '../utils/format.js';
import { caminoActual, encabezado, guardarCamino, guia } from './components.js';
import { icono } from './icons.js';

const E = CONTENIDO.elegida;

/** El texto de una viñeta de la ficha (el título ya va arriba: "Tiempo", "Ideal para"…). */
const vineta = (v) => (v ? esc(v.texto) : '');

/** ¿Es su primera vez en Meraki? (contestó "Es mi primera vez" en el inicio). */
const esNueva = () => caminoActual() !== 'equipo';

/*
 * #modalidad      → "¿Cuál es su modalidad?": escoge Recreativa o Competitiva (o las consulta primero).
 *                   Es el primer paso de quien ya es parte de Meraki.
 * #modalidad/:id  → la confirmación: guarda la modalidad en este navegador y, en la tarjeta del centro,
 *                   dice cuál es el siguiente paso (la sede, y de ahí sus horarios). Si es la primera vez,
 *                   hay festejo y, abajo, un resumen de lo que le espera.
 */
export const vistaElegida = {
  id: 'elegida',
  nivel: ({ modalidad }) => (modalidad ? 2 : 1),
  titulo: ({ modalidad }) => (modalidad ? `Su modalidad: ${getModalidad(modalidad).nombre} · Info Meraki` : 'Su modalidad · Info Meraki'),
  padre: ({ modalidad }) => (modalidad && esNueva() ? [`#modalidades?ver=${modalidad}`, 'Modalidades'] : ['#inicio', 'Inicio']),
  entrar({ modalidad }) {
    if (!caminoActual()) guardarCamino('nuevo'); // escoger modalidad desde una ficha es el camino de "Es mi primera vez"
    if (modalidad) guardarModalidad(modalidad);
  },
  html({ modalidad }) {
    return modalidad ? confirmacion(getModalidad(modalidad)) : escoger();
  },
  montar(root, { modalidad }) {
    if (!modalidad) return null;
    const nueva = esNueva();
    // el dibujo de la modalidad da su vuelta (la cinta da una vuelta, el trofeo gira); y si es la primera vez, lluvia de aparatos
    const t = setTimeout(() => {
      if (nueva) celebrar();
      const bola = root.querySelector('.elegida-bola .bola');
      if (bola) {
        bola.style.setProperty('--giro', '1100ms');
        bola.classList.add('girando');
        setTimeout(() => bola.classList.remove('girando'), 1100);
      }
    }, 350);
    return () => clearTimeout(t);
  },
};

/** Las dos modalidades en grande. En el recorrido son enlaces; en la matrícula (enlace: false), botones. */
export const opcionesModalidad = (ya, { enlace = true } = {}) => `
        <ul class="elegir-lista">
          ${MODALIDADES.map((m, k) => `
          <li style="--k:${k}">
            <${enlace ? 'a' : 'button type="button"'} class="elegir-op tono-${TONO[m.id]} ${ya === m.id ? 'es-la-mia' : ''}" ${enlace ? `href="#modalidad/${m.id}"` : `data-modalidad="${m.id}"`}>
              <span class="elegir-bola" aria-hidden="true"><span class="bola dibujo">${dibujoCamino(m.id)}</span></span>
              <span class="elegir-txt">
                ${ya === m.id ? `<small class="elegir-actual">${icono('check')} ${esc(E.actual)}</small>` : ''}
                <b>${esc(m.nombre)}</b>
                <span>${esc(m.lema)}</span>
              </span>
              ${icono('derecha')}
            </${enlace ? 'a' : 'button'}>
          </li>`).join('')}
        </ul>`;

/** Escoger la modalidad: las dos opciones grandes y el botón para consultarlas antes. */
function escoger() {
  const ya = modalidadElegida();
  return `
      <div class="pagina pagina-elegida">
        ${guia('elegida')}
        ${encabezado({ kicker: E.escogerKicker, titulo: E.escogerTitulo, texto: E.escogerTexto })}
        ${opcionesModalidad(ya)}
        <details class="elegida-ayuda">
          <summary class="ea-boton">${esc(E.consultaBoton)} ${icono('abajo')}</summary>
        <section class="elegida-consulta">
          <span class="ec-ic" aria-hidden="true">${icono('aparatos')}</span>
          <div class="ec-txt">
            <p>${esc(E.consultaTexto)}</p>
          </div>
          <a class="btn btn-naranja" href="#modalidades">${esc(E.consultar)} ${icono('derecha')}</a>
        </section>
        </details>
      </div>`;
}

/** La confirmación: la modalidad y el siguiente paso en la tarjeta del centro; abajo, lo que le espera (primera vez). */
function confirmacion(m) {
  const nueva = esNueva();
  const otra = MODALIDADES.find((x) => x.id !== m.id);
  const t = m.tarjetas;
  const datos = [
    ['reloj', E.tiempo, vineta(t.inversion.find((v) => v.etiqueta === 'Tiempo') ?? t.compromiso[0])],
    ['meta', E.ideal, vineta(t.perfil[0])],
    ['trofeo', E.actividades, vineta(t.actividades[0])],
  ];
  const ruta = [E.paso1, E.paso2.replace('{horarios}', m.horarios), E.paso3];
  return `
      <div class="pagina pagina-elegida">
        ${guia('elegida')}
        ${encabezado(nueva ? { kicker: E.kicker, titulo: E.titulo, texto: E.texto } : { kicker: E.kicker, titulo: E.tituloEquipo, texto: E.textoEquipo })}

        <article class="elegida-card tono-${TONO[m.id]}" aria-labelledby="t-sigue">
          <div class="elegida-sello" aria-hidden="true">
            <span class="elegida-bola"><span class="bola dibujo">${dibujoCamino(m.id)}</span></span>
            <span class="elegida-check">${icono('check')}</span>
          </div>
          <p class="elegida-gr">${esc(CONTENIDO.modalidades.historia.gimnasia)}</p>
          <p class="elegida-nombre">${esc(m.nombre)}</p>
          <p class="elegida-lema">${esc(m.lema)}</p>

          <div class="elegida-sigue">
            <p class="kicker">${esc(E.sigueKicker)}</p>
            <h2 id="t-sigue">${esc(E.sigueTitulo)}</h2>
            <ol class="elegida-ruta">
              ${ruta.map((txt, k) => `<li class="${k ? '' : 'ahora'}"><b>${k + 1}</b><span>${esc(txt)}</span></li>`).join('')}
            </ol>
            <a class="btn btn-grande elegida-ir" href="#sedes?horarios=${m.id}">${icono('pin')} ${esc(E.boton)} ${icono('derecha')}</a>
            <a class="elegida-cambiar" href="${nueva ? `#modalidades?ver=${otra.id}` : '#modalidad'}">${esc(nueva ? E.cambiar.replace('{otra}', otra.nombre) : E.cambiarEquipo)}</a>
          </div>
          <p class="elegida-guardada">${icono('check')} ${esc(E.guardada)}</p>
        </article>

        ${nueva ? `
        <section class="elegida-espera" data-reveal aria-labelledby="t-espera">
          <p class="kicker">${esc(E.esperaKicker)}</p>
          <h2 id="t-espera">${esc(E.esperaTitulo.replace('{modalidad}', m.nombre))}</h2>
          <ul class="elegida-datos">
            ${datos.map(([ic, titulo, texto], k) => `
            <li class="ed-${k}" style="--k:${k}">
              <span class="elegida-ic">${icono(ic)}</span>
              <span><b>${esc(titulo)}</b>${texto}</span>
            </li>`).join('')}
          </ul>
        </section>` : ''}
      </div>`;
}
