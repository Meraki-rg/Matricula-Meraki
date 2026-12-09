import { MATRICULA } from '../../config/constants.js';
import { CONTENIDO } from '../../data/contenido.js';
import { DIAS } from '../../data/grupos.js';
import { edadTexto, getGrupo, getModalidad, getSede, horaDelDia, precioPorDias } from '../../services/grupos.js';
import { state } from '../../state/store.js';
import { crc, esc } from '../../utils/format.js';
import { acciones } from '../components.js';
import { icono } from '../icons.js';

const S = CONTENIDO.formulario.suGrupo;

/** El grupo deja escoger uno o ambos días (competitiva). */
export const escogeDias = (g) => Boolean(g?.o && g.dias.length > 1 && g.precios);

/** Los días a los que viene: los que marcó (si escoge días) o todos los del grupo. */
export function diasQueViene(g = getGrupo(state.grupo)) {
  if (!g) return [];
  if (!escogeDias(g)) return g.dias;
  return g.dias.filter((d) => state.dias?.includes(d));
}

/** Lo que paga: matrícula + primera mensualidad (según los días). */
export function montos(g = getGrupo(state.grupo)) {
  const n = diasQueViene(g).length;
  const mensual = precioPorDias(g, Math.max(1, n));
  return { mensual, total: MATRICULA + mensual, n };
}

/** Los colones sin el símbolo, con espacios de miles ("12 000"). */
const numero = (n) => crc(n).replace('₡', '');

/*
 * Lo que se paga, como una suma de la escuela: matrícula + mensualidad, la raya y el total.
 */
export function sumaHTML({ mensual, total, n }) {
  const dias = n === 1 ? '1 día' : `${n} días`;
  return `
    <div class="suma" role="group" aria-label="Al matricular paga: matrícula ${crc(MATRICULA)} más la primera mensualidad ${crc(mensual)}, total ${crc(total)}">
      <p class="suma-titulo">${icono('plata')} Al matricular paga</p>
      <div class="suma-cuenta" aria-hidden="true">
        <span class="sc-etq">Matrícula</span><span class="sc-num">${numero(MATRICULA)}</span>
        <span class="sc-etq">1.ª mensualidad <small>(${dias} a la semana)</small></span><span class="sc-num"><i>+</i>${numero(mensual)}</span>
        <span class="sc-raya"></span>
        <span class="sc-etq sc-total">Total</span><span class="sc-num sc-total">₡${numero(total)}</span>
      </div>
    </div>`;
}

/*
 * "Su grupo": una ficha por cada día de clase, con todo lo de ese día. Si el grupo deja escoger
 * uno o ambos días, cada ficha tiene su cuadrito («Vengo este día»); tiene que quedar al menos uno.
 */
export function pasoSuGrupo() {
  const g = getGrupo(state.grupo);
  const s = getSede(state.sede);
  const m = getModalidad(state.modalidad);
  const escoge = escogeDias(g);
  const vienen = diasQueViene(g);
  const { mensual, total, n } = montos(g);
  const cambiar = state.fijos.grupo
    ? `<a class="link" href="#sede/${s.id}/horarios?modalidad=${m.id}">${esc(S.cambiar)}</a>`
    : '';
  const fichas = g.dias.map((d, k) => {
    const viene = vienen.includes(d);
    return `
      <article class="sg-ficha tono-${m.color} ${viene ? '' : 'sg-no'}" style="--k:${k}">
        <header class="sg-dia">
          <span class="sg-aros" aria-hidden="true"><i></i><i></i></span>
          <small>${esc(S.dia)}</small>
          <b>${DIAS[d][2]}</b>
        </header>
        <dl class="sg-datos">
          <div><dt>${icono('reloj')} Hora</dt><dd>${esc(horaDelDia(g, d))}</dd></div>
          <div><dt>${icono('aparatos')} Grupo</dt><dd>${esc(g.nombre)} · ${esc(m.nombre)}</dd></div>
          <div><dt>${icono('sonrisa')} Edades</dt><dd>${esc(edadTexto(g))}</dd></div>
          <div><dt>${icono('pin')} Sede</dt><dd>${esc(s.nombre)} · ${esc(s.dir)}</dd></div>
        </dl>
        ${escoge ? `
        <label class="fc-dia sg-viene">
          <input type="checkbox" name="diasViene" value="${d}" ${viene ? 'checked' : ''} data-dia-viene>
          <span class="fc-caja" aria-hidden="true">${icono('check')}</span>
          <span class="fc-dia-txt"><b>Vengo este día</b></span>
        </label>` : ''}
      </article>`;
  }).join('');
  return `
    <h2 tabindex="-1">${esc(S.titulo)}</h2>
    <p class="lead">${esc(S.texto)} ${cambiar}</p>
    <div class="sg-fichas">${fichas}</div>
    ${m.nota ? `<p class="sg-nota">${icono('trofeo')} <span>${esc(m.nota)}</span></p>` : ''}
    ${n ? sumaHTML({ mensual, total, n }) : `<p class="sg-nota">${icono('calendario')} <span>Marque al menos un día para ver cuánto paga.</span></p>`}
    <p class="note">${esc(CONTENIDO.precios.iva)}</p>
    ${acciones('suGrupo', vienen.length > 0)}`;
}
