import { CONTENIDO } from '../data/contenido.js';
import { MODALIDADES } from '../data/modalidades.js';
import { guardarModalidad, modalidadElegida } from '../services/eleccion.js';
import { getModalidad } from '../services/grupos.js';
import { celebrar } from '../ui/celebrar.js';
import { TONO } from '../ui/historia-modalidad.js';
import { bolaHTML, girarRayas } from '../ui/rayas.js';
import { esc } from '../utils/format.js';
import { caminoActual, encabezado, guardarCamino, guia } from './components.js';
import { icono } from './icons.js';

const E = CONTENIDO.elegida;

/** El texto de una viñeta de la ficha. */
const vineta = (v) => (v ? esc(v.texto) : ''); // el título ya va arriba ("Tiempo", "Ideal para"…)

/** Quien ya es parte de Meraki va de aquí al menú de su sede; quien viene por primera vez, a los horarios. */
const esEquipo = () => caminoActual() === 'equipo';

/*
 * #modalidad      → "¿Cuál es su modalidad?": escoge Recreativa o Competitiva (o las consulta primero).
 *                   Es el primer paso de quien ya es parte de Meraki.
 * #modalidad/:id  → "¡Excelente elección!": confirma la modalidad, la guarda en este navegador y le dice
 *                   cuál es el siguiente paso (la sede, y de ahí sus horarios o el menú de la sede).
 */
export const vistaElegida = {
  id: 'elegida',
  nivel: ({ modalidad }) => (modalidad ? 2 : 1),
  titulo: ({ modalidad }) => (modalidad ? `Su modalidad: ${getModalidad(modalidad).nombre} · Meraki` : 'Su modalidad · Meraki'),
  padre: ({ modalidad }) => (modalidad && !esEquipo() ? [`#modalidades?ver=${modalidad}`, 'Modalidades'] : ['#inicio', 'Inicio']),
  entrar({ modalidad }) {
    if (!caminoActual()) guardarCamino('nuevo'); // escoger modalidad desde una ficha es el camino de "Es mi primera vez"
    if (modalidad) guardarModalidad(modalidad);
  },
  html({ modalidad }) {
    return modalidad ? confirmacion(getModalidad(modalidad)) : escoger();
  },
  montar(root, { modalidad }) {
    if (!modalidad) return null;
    // un festejo chiquito: lluvia de aparatos y la bolita da una vuelta
    const t = setTimeout(() => {
      celebrar();
      const bola = root.querySelector('.elegida-bola .bola');
      if (bola) girarRayas(bola, 1100);
    }, 350);
    return () => clearTimeout(t);
  },
};

/** Escoger la modalidad: las dos opciones grandes y el botón para consultarlas antes. */
function escoger() {
  const ya = modalidadElegida();
  return `
      <div class="pagina pagina-elegida">
        ${guia('elegida')}
        ${encabezado({ kicker: E.escogerKicker, titulo: E.escogerTitulo, texto: E.escogerTexto })}
        <ul class="elegir-lista">
          ${MODALIDADES.map((m, k) => `
          <li style="--k:${k}">
            <a class="elegir-op tono-${TONO[m.id]} ${ya === m.id ? 'es-la-mia' : ''}" href="#modalidad/${m.id}">
              <span class="elegir-bola" aria-hidden="true">${bolaHTML()}</span>
              <span class="elegir-txt">
                ${ya === m.id ? `<small class="elegir-actual">${icono('check')} ${esc(E.actual)}</small>` : ''}
                <b>${esc(m.nombre)}</b>
                <span>${esc(m.lema)}</span>
              </span>
              ${icono('derecha')}
            </a>
          </li>`).join('')}
        </ul>
        <section class="elegida-consulta" data-reveal>
          <p>${esc(E.consultaTexto)}</p>
          <a class="btn ghost" href="#modalidades">${icono('aparatos')} ${esc(E.consultar)}</a>
        </section>
      </div>`;
}

/** "¡Excelente elección!" y el siguiente paso. */
function confirmacion(m) {
  const equipo = esEquipo();
  const otra = MODALIDADES.find((x) => x.id !== m.id);
  const t = m.tarjetas;
  const datos = [
    ['reloj', E.tiempo, vineta(t.inversion.find((v) => v.etiqueta === 'Tiempo') ?? t.compromiso[0])],
    ['meta', E.ideal, vineta(t.perfil[0])],
    ['trofeo', E.actividades, vineta(t.actividades[0])],
  ];
  const ruta = equipo
    ? [E.paso1, E.paso2Equipo, E.paso3]
    : [E.paso1, E.paso2.replace('{horarios}', m.horarios), E.paso3];
  return `
      <div class="pagina pagina-elegida">
        ${guia('elegida')}
        ${encabezado({ kicker: E.kicker, titulo: E.titulo, texto: E.texto })}

        <article class="elegida-card tono-${TONO[m.id]}" data-reveal>
          <div class="elegida-sello" aria-hidden="true">
            <span class="elegida-bola">${bolaHTML()}</span>
            <span class="elegida-check">${icono('check')}</span>
          </div>
          <p class="elegida-gr">${esc(CONTENIDO.modalidades.historia.gimnasia)}</p>
          <h2 class="elegida-nombre">${esc(m.nombre)}</h2>
          <p class="elegida-lema">${esc(m.lema)}</p>
          <ul class="elegida-datos">
            ${datos.map(([ic, titulo, texto]) => `<li><span class="elegida-ic">${icono(ic)}</span><span><b>${esc(titulo)}</b>${texto}</span></li>`).join('')}
          </ul>
          <p class="elegida-guardada">${icono('check')} ${esc(E.guardada)}</p>
        </article>

        <section class="elegida-sigue" data-reveal aria-labelledby="t-sigue">
          <p class="kicker">${esc(E.sigueKicker)}</p>
          <h2 id="t-sigue">${esc(E.sigueTitulo)}</h2>
          <ol class="elegida-ruta">
            ${ruta.map((txt, k) => `<li class="${k ? '' : 'ahora'}"><b>${k + 1}</b><span>${esc(txt)}</span></li>`).join('')}
          </ol>
          <a class="btn btn-grande elegida-ir" href="${equipo ? '#sedes' : `#sedes?horarios=${m.id}`}">${icono('pin')} ${esc(E.boton)} ${icono('derecha')}</a>
          <a class="elegida-cambiar" href="${equipo ? '#modalidad' : `#modalidades?ver=${otra.id}`}">${esc(equipo ? E.cambiarEquipo : E.cambiar.replace('{otra}', otra.nombre))}</a>
        </section>
      </div>`;
}
