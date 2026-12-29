import { CONTENIDO } from '../data/contenido.js';
import { MODALIDADES } from '../data/modalidades.js';
import { modalidadElegida } from '../services/eleccion.js';
import { getModalidad, getSede } from '../services/grupos.js';
import { crearHistoria, historiaHTML, TONO } from '../ui/historia-modalidad.js';
import { reducirMovimiento } from '../ui/movimiento.js';
import { esc } from '../utils/format.js';
import { encabezado, guia } from './components.js';
import { icono } from './icons.js';

const T = CONTENIDO.modalidades;

/** Al final de la página: qué sigue (escoger una modalidad, o si ya la escogió, la sede). */
function siguiente() {
  const m = getModalidad(modalidadElegida());
  if (!m) return `
        <section class="siguiente" data-reveal>
          <p>${icono('mano')} ${esc(T.historia.siguiente)}</p>
        </section>`;
  return `
        <section class="siguiente" data-reveal>
          <p>${esc(T.historia.siguienteElegida.replace('{modalidad}', m.nombre))}</p>
          <a class="btn" href="#sedes?horarios=${m.id}">${icono('pin')} ${esc(T.historia.siguienteBoton)} ${icono('derecha')}</a>
        </section>`;
}

/** "¿No sabe cuál escoger?": un botón cápsula que abre las 3 preguntas. */
function quiz() {
  const q = T.quiz;
  return `
    <button class="btn btn-turquesa quiz-abrir" type="button" aria-expanded="false" aria-controls="quiz" data-quiz-abrir>
      ${esc(q.titulo)} ${icono('abajo')}
    </button>
    <section class="quiz card" id="quiz" hidden aria-label="${esc(q.titulo)}">
      <p class="lead">${esc(q.texto)}</p>
      <ol class="quiz-preguntas">
        ${q.preguntas.map((p, k) => `
          <li class="quiz-pregunta" data-pregunta="${k}">
            <p>${esc(p.texto)}</p>
            <div class="chips">
              ${p.opciones.map(([txt, valor]) => `<button class="chip" type="button" data-valor="${valor}" aria-pressed="false">${esc(txt)}</button>`).join('')}
            </div>
          </li>`).join('')}
      </ol>
      <p class="quiz-resultado" aria-live="polite" data-resultado></p>
    </section>`;
}

export const vistaModalidades = {
  id: 'modalidades',
  nivel: ({ sede }) => (sede ? 3 : 1),
  titulo: ({ sede }) => (sede ? `Modalidades · Sede ${getSede(sede).nombre} · Info Meraki` : 'Modalidades · Info Meraki'),
  padre: ({ sede }) => (sede ? [`#sede/${sede}`, `Sede ${getSede(sede).nombre}`] : ['#inicio', 'Inicio']),
  html({ sede }) {
    const s = sede ? getSede(sede) : null;
    return `
      <div class="pagina">
        ${s ? '' : guia('modalidades')}
        ${encabezado({ kicker: s ? `Sede ${s.nombre}` : 'Meraki', titulo: T.titulo, texto: T.texto })}
        ${historiaHTML(quiz())}
        ${s ? '' : siguiente()}
      </div>`;
  },
  montar(root, { sede, query = {} } = {}) {
    // "Elige tu camino": botones redondos, escena con Kiki y ficha de cada modalidad
    const historia = crearHistoria(root.querySelector('[data-historia]'), { sede: sede ? getSede(sede) : null, abrir: query.ver });

    const q = root.querySelector('.quiz');
    const abrir = root.querySelector('[data-quiz-abrir]');
    abrir.addEventListener('click', () => {
      const abierto = q.hidden;
      q.hidden = !abierto;
      abrir.setAttribute('aria-expanded', String(abierto));
      if (abierto && !reducirMovimiento()) {
        q.animate([{ opacity: 0, transform: 'translateY(-10px)' }, { opacity: 1, transform: 'none' }], { duration: 400, easing: 'cubic-bezier(.22, 1, .36, 1)' });
      }
    });
    const respuestas = {};
    q.addEventListener('click', (e) => {
      const b = e.target.closest('[data-valor]');
      if (!b) return;
      const preg = b.closest('[data-pregunta]');
      preg.querySelectorAll('[data-valor]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      preg.classList.add('respondida');
      respuestas[preg.dataset.pregunta] = b.dataset.valor;

      const total = T.quiz.preguntas.length;
      if (Object.keys(respuestas).length < total) return;
      const votos = Object.values(respuestas).filter((v) => v === 'competitiva').length;
      const m = MODALIDADES.find((x) => x.id === (votos * 2 > total ? 'competitiva' : 'recreativa'));
      const res = q.querySelector('[data-resultado]');
      res.innerHTML = `${esc(T.quiz.resultado)} <b>${esc(m.nombre)}</b>. <button class="link" type="button" data-ir="${m.id}">Verla ${icono('derecha')}</button>`;
      res.className = `quiz-resultado visible tono-${TONO[m.id]}`;
    });
    q.addEventListener('click', (e) => {
      const ir = e.target.closest('[data-ir]');
      if (!ir) return;
      historia.elegir(ir.dataset.ir); // abre la hoja de esa modalidad
    });

    return () => historia.destruir();
  },
};
