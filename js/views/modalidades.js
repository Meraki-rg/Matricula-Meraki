import { CONTENIDO } from '../data/contenido.js';
import { MODALIDADES } from '../data/modalidades.js';
import { getSede } from '../services/grupos.js';
import { reducirMovimiento } from '../ui/movimiento.js';
import { esc } from '../utils/format.js';
import { encabezado, imagen } from './components.js';
import { icono } from './icons.js';

const T = CONTENIDO.modalidades;

function tarjeta(m, s, n) {
  const destino = (ruta) => (s ? `#sede/${s.id}/${ruta}?modalidad=${m.id}` : '#sedes');
  return `
    <article class="mod-card tono-${m.color}" id="mod-${m.id}" data-reveal data-tilt style="--i:${n}">
      <div class="mod-card-top">
        <span class="mod-card-img">${imagen(m.aparato, { lazy: false })}</span>
        <span class="tag">${esc(m.lema)}</span>
        <h2>${esc(m.nombre)}</h2>
        <p>${esc(m.resumen)}</p>
      </div>
      <ul class="mod-puntos">
        ${m.puntos.map((p) => `
          <li>${icono(p.icono)}<span><b>${esc(p.titulo)}</b>${esc(p.texto)}</span></li>`).join('')}
      </ul>
      ${m.nota ? `<p class="mod-nota">${esc(m.nota)}</p>` : ''}
      <div class="mod-ctas">
        <a class="btn ${m.color === 'turquesa' ? 'btn-turquesa' : ''}" href="${destino('matricula')}">${s ? 'Matricular' : 'Escoger sede'} ${icono('derecha')}</a>
        ${s ? `<a class="btn ghost" href="${destino('horarios')}">${icono('reloj')} Ver horarios</a>` : ''}
      </div>
    </article>`;
}

function resumen() {
  const filas = MODALIDADES[0].puntos.map((p, k) => `
    <tr>
      <th scope="row">${esc(p.titulo)}</th>
      ${MODALIDADES.map((m) => `<td>${esc(m.puntos[k]?.texto ?? '')}</td>`).join('')}
    </tr>`).join('');
  return `
    <section class="resumen" data-reveal aria-labelledby="t-resumen">
      <h2 id="t-resumen">${esc(T.resumen)}</h2>
      <div class="tabla-scroll">
        <table class="comparar">
          <thead><tr><td></td>${MODALIDADES.map((m) => `<th scope="col" class="tono-${m.color}">${esc(m.nombre)}</th>`).join('')}</tr></thead>
          <tbody>${filas}</tbody>
        </table>
      </div>
    </section>`;
}

function quiz() {
  const q = T.quiz;
  return `
    <section class="quiz card" data-reveal aria-labelledby="t-quiz">
      <h2 id="t-quiz">${esc(q.titulo)}</h2>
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
  titulo: ({ sede }) => (sede ? `Modalidades · Sede ${getSede(sede).nombre}` : 'Modalidades · Meraki'),
  padre: ({ sede }) => (sede ? [`#sede/${sede}`, `Sede ${getSede(sede).nombre}`] : ['#inicio', 'Inicio']),
  html({ sede }) {
    const s = sede ? getSede(sede) : null;
    return `
      <div class="pagina">
        ${encabezado({ kicker: s ? `Sede ${s.nombre}` : 'Meraki', titulo: T.titulo, texto: T.texto })}
        <div class="grid-2 mods">${MODALIDADES.map((m, n) => tarjeta(m, s, n)).join('')}</div>
        ${quiz()}
        ${resumen()}
      </div>`;
  },
  montar(root) {
    const q = root.querySelector('.quiz');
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
      res.className = `quiz-resultado visible tono-${m.color}`;

      root.querySelectorAll('.mod-card').forEach((c) => c.classList.toggle('sugerida', c.id === `mod-${m.id}`));
    });
    q.addEventListener('click', (e) => {
      const ir = e.target.closest('[data-ir]');
      if (!ir) return;
      const card = root.querySelector(`#mod-${ir.dataset.ir}`);
      card.scrollIntoView({ behavior: reducirMovimiento() ? 'auto' : 'smooth', block: 'center' });
      card.classList.remove('latido');
      void card.offsetWidth;
      card.classList.add('latido');
    });
  },
};
