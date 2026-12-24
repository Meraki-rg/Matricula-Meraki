import { MATRICULA, MAX_ATLETAS } from '../../config/constants.js';
import { CONTENIDO } from '../../data/contenido.js';
import { DIAS } from '../../data/grupos.js';
import { edadTexto, escogeDias, getGrupo, getModalidad, getSede, horaDelDia, precioPorDias } from '../../services/grupos.js';
import { esPrimeraVez } from '../../services/eleccion.js';
import { beca, enQue, rebajas } from '../../services/promocion.js';
import { atletas, sonVarias, state } from '../../state/store.js';
import { crc, esc } from '../../utils/format.js';
import { acciones } from '../components.js';
import { icono } from '../icons.js';

const S = CONTENIDO.formulario.suGrupo;
const H = CONTENIDO.formulario.hermanas;


/** Los días a los que viene: los de la opción que escogió (si el grupo deja escoger) o todos los del grupo. */
// (para el precio; en Competitiva la ficha muestra siempre todos los días del nivel)
export function diasQueViene(g = getGrupo(state.grupo), dias = state.dias) {
  if (!g) return [];
  if (!escogeDias(g) || !dias?.length) return g.dias;
  return g.dias.filter((d) => dias.includes(d));
}

/** Lo que paga una atleta: matrícula + primera mensualidad (según los días), menos los descuentos que le tocan. */
function montosDe(a, i) {
  const g = getGrupo(a.grupo);
  const n = diasQueViene(g, a.dias).length;
  const mensual = precioPorDias(g, Math.max(1, n));
  const B = beca();
  const pct = sonVarias() && B && i + 1 >= B.desde_la ? B.porcentaje : 0;
  const r = rebajas(mensual, pct, a.codigo);
  const descuento = r.enPromo + r.beca + r.enCodigo;
  return { mensual, ...r, becaPct: pct, descuento, total: MATRICULA + mensual - descuento, n };
}

/** Lo que paga la atleta que se está llenando. */
export const montos = () => montosDe(state, state.cual);

/** Lo que paga la familia: { lista (por atleta), total, descuento, beca }. */
export function montosFamilia() {
  const lista = atletas().map(montosDe);
  const suma = (k) => lista.reduce((s, m) => s + m[k], 0);
  return { lista, total: suma('total'), descuento: suma('descuento'), beca: suma('beca') };
}

/** Los colones sin el símbolo, con espacios de miles ("12 000"). */
const numero = (n) => crc(n).replace('₡', '');

/*
 * Lo que se paga, como una suma de la escuela: matrícula + mensualidad (− los descuentos), la raya y el total.
 */
export function sumaHTML({ mensual, promo, enPromo, beca: becaMonto, becaPct, codigo, enCodigo, total, n }) {
  const dias = n === 1 ? '1 día' : `${n} días`;
  return `
    <div class="suma" role="group" aria-label="Al matricular paga: matrícula ${crc(MATRICULA)} más la primera mensualidad ${crc(mensual)}${promo ? `, menos el descuento de ${esc(promo.nombre)} ${crc(enPromo)}` : ''}${becaMonto ? `, menos la beca de hermanas ${crc(becaMonto)}` : ''}${codigo ? `, menos ${esc(codigo.nombre)} ${crc(enCodigo)}` : ''}, total ${crc(total)}">
      <p class="suma-titulo">${icono('plata')} Al matricular paga</p>
      <div class="suma-cuenta" aria-hidden="true">
        <span class="sc-etq">Matrícula</span><span class="sc-num">${numero(MATRICULA)}</span>
        <span class="sc-etq">1.ª mensualidad <small>(${dias} a la semana)</small></span><span class="sc-num"><i>+</i>${numero(mensual)}</span>
        ${promo ? `<span class="sc-etq sc-promo">${esc(promo.nombre)} <small>(${Number(promo.porcentaje)}% ${esc(enQue(promo))})</small></span><span class="sc-num sc-promo"><i>−</i>${numero(enPromo)}</span>` : ''}
        ${becaMonto ? `<span class="sc-etq sc-promo">${esc(H.beca)} <small>(${Number(becaPct)}% en la primera mensualidad)</small></span><span class="sc-num sc-promo"><i>−</i>${numero(becaMonto)}</span>` : ''}
        ${codigo ? `<span class="sc-etq sc-promo">${esc(codigo.nombre)} <small>(${Number(codigo.porcentaje)}% ${esc(enQue(codigo))})</small></span><span class="sc-num sc-promo"><i>−</i>${numero(enCodigo)}</span>` : ''}
        <span class="sc-raya"></span>
        <span class="sc-etq sc-total">Total</span><span class="sc-num sc-total">₡${numero(total)}</span>
      </div>
    </div>`;
}

/** La suma de varias hermanas: por cada una, su matrícula y su mensualidad (− los descuentos), y el total de todas. */
export function sumaFamiliaHTML({ lista, total }) {
  const fila = (etq, monto, signo = '+', clase = '') => `
        <span class="sc-etq ${clase}">${etq}</span><span class="sc-num ${clase}"><i aria-hidden="true">${signo}</i>${numero(monto)}</span>`;
  const nombres = atletas().map((a) => a.datos.nombre);
  return `
    <div class="suma suma-familia">
      <p class="suma-titulo">${icono('plata')} ${esc(H.pagan)}</p>
      <div class="suma-cuenta">
        ${lista.map((m, i) => `
        <b class="sc-atleta">${esc(nombres[i])}</b>
        ${fila('Matrícula', MATRICULA, i ? '+' : '')}
        ${fila('1.ª mensualidad', m.mensual)}
        ${m.promo ? fila(`${esc(m.promo.nombre)} <small>(${Number(m.promo.porcentaje)}% ${esc(enQue(m.promo))})</small>`, m.enPromo, '−', 'sc-promo') : ''}
        ${m.beca ? fila(`${esc(H.beca)} <small>(${Number(m.becaPct)}% en la primera mensualidad)</small>`, m.beca, '−', 'sc-promo') : ''}
        ${m.codigo ? fila(`${esc(m.codigo.nombre)} <small>(${Number(m.codigo.porcentaje)}% ${esc(enQue(m.codigo))})</small>`, m.enCodigo, '−', 'sc-promo') : ''}`).join('')}
        <span class="sc-raya"></span>
        <span class="sc-etq sc-total">Total</span><span class="sc-num sc-total">₡${numero(total)}</span>
      </div>
    </div>`;
}

/** "Matricular a otra atleta", debajo de las fichas (mientras quepan y no haya adjuntado ya el comprobante de este monto). */
export function botonOtraAtleta() {
  const pct = beca()?.porcentaje;
  if (state.comprobante || state.atletas.length >= MAX_ATLETAS) return '';
  return `
    <button class="otra-atleta" type="button" data-a="otraAtleta">
      <span class="oa-mas" aria-hidden="true">+</span>
      <span><b>${esc(H.otra)}</b>
      <small>${esc((pct ? H.otraTexto.replace('{pct}', pct) : H.otraSinBeca).replace('{max}', MAX_ATLETAS))}</small></span>
    </button>`;
}

/*
 * "Su grupo": una ficha por cada día al que viene, con todo lo de ese día (la opción de días ya la
 * escogió en su ficha de Horarios o en el paso del grupo: aquí no se marca nada).
 */
export function pasoSuGrupo() {
  const g = getGrupo(state.grupo);
  const s = getSede(state.sede);
  const m = getModalidad(state.modalidad);
  const vienen = diasQueViene(g);
  const pagos = montos();
  const comp = m.id === 'competitiva';
  // en Competitiva el cambio es de nivel: lleva a donde se escoge (las que ya entrenan, a la lista de niveles)
  // (la primera vez en Meraki no se pregunta si ya entrena: vuelve a la edad)
  const aNivel = state.camino === 'nivel' ? `#sede/${s.id}/niveles?modalidad=competitiva`
    : esPrimeraVez() ? `#sede/${s.id}/edad?modalidad=competitiva`
    : `#sede/${s.id}/nivel?modalidad=competitiva`;
  // la hermana que escogió su grupo aquí mismo lo cambia aquí mismo
  const cambiar = state.cual > 0 && !state.fijos.grupo
    ? `<button class="link" type="button" data-a="otroGrupo">${esc(comp ? S.cambiarNivel : S.cambiar)}</button>`
    : comp
    ? `<a class="link" href="${aNivel}">${esc(S.cambiarNivel)}</a>`
    : state.fijos.grupo
    ? `<a class="link" href="#sede/${s.id}/horarios?modalidad=${m.id}">${esc(S.cambiar)}</a>`
    : '';
  const fichas = (comp ? g.dias : vienen).map((d, k) => {
    return `
      <article class="sg-ficha tono-${m.color}" style="--k:${k}">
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
      </article>`;
  }).join('');
  return `
    <h2 tabindex="-1">${esc(comp ? S.tituloNivel : S.titulo)}</h2>
    <p class="lead">${esc(comp ? S.textoNivel : S.texto)} ${cambiar}</p>
    <div class="sg-fichas">${fichas}</div>
    ${m.nota ? `<p class="sg-nota">${icono('trofeo')} <span>${esc(m.nota)}</span></p>` : ''}
    ${sumaHTML(pagos)}
    <p class="note">${esc(CONTENIDO.precios.iva)}</p>
    ${acciones('suGrupo', vienen.length > 0)}`;
}
