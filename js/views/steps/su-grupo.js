import { MATRICULA } from '../../config/constants.js';
import { CONTENIDO } from '../../data/contenido.js';
import { DIAS } from '../../data/grupos.js';
import { edadTexto, escogeDias, getGrupo, getModalidad, getSede, horaDelDia, precioPorDias } from '../../services/grupos.js';
import { esPrimeraVez } from '../../services/eleccion.js';
import { enQue, promocion, rebajas } from '../../services/promocion.js';
import { state } from '../../state/store.js';
import { crc, esc } from '../../utils/format.js';
import { acciones } from '../components.js';
import { icono } from '../icons.js';

const S = CONTENIDO.formulario.suGrupo;


/** Los días a los que viene: los de la opción que escogió (si el grupo deja escoger) o todos los del grupo. */
// (para el precio; en Competitiva la ficha muestra siempre todos los días del nivel)
export function diasQueViene(g = getGrupo(state.grupo)) {
  if (!g) return [];
  if (!escogeDias(g) || !state.dias?.length) return g.dias;
  return g.dias.filter((d) => state.dias.includes(d));
}

/** Lo que paga: matrícula + primera mensualidad (según los días), menos la promoción si hay. */
export function montos(g = getGrupo(state.grupo)) {
  const n = diasQueViene(g).length;
  const mensual = precioPorDias(g, Math.max(1, n));
  const promo = promocion();
  const { matricula, mensualidad } = rebajas(mensual, promo);
  const descuento = matricula + mensualidad;
  return { mensual, promo, descuento, total: MATRICULA + mensual - descuento, n };
}

/** Los colones sin el símbolo, con espacios de miles ("12 000"). */
const numero = (n) => crc(n).replace('₡', '');

/*
 * Lo que se paga, como una suma de la escuela: matrícula + mensualidad (− la promoción), la raya y el total.
 */
export function sumaHTML({ mensual, promo, descuento, total, n }) {
  const dias = n === 1 ? '1 día' : `${n} días`;
  return `
    <div class="suma" role="group" aria-label="Al matricular paga: matrícula ${crc(MATRICULA)} más la primera mensualidad ${crc(mensual)}${promo ? `, menos el descuento de ${esc(promo.nombre)} ${crc(descuento)}` : ''}, total ${crc(total)}">
      <p class="suma-titulo">${icono('plata')} Al matricular paga</p>
      <div class="suma-cuenta" aria-hidden="true">
        <span class="sc-etq">Matrícula</span><span class="sc-num">${numero(MATRICULA)}</span>
        <span class="sc-etq">1.ª mensualidad <small>(${dias} a la semana)</small></span><span class="sc-num"><i>+</i>${numero(mensual)}</span>
        ${promo ? `<span class="sc-etq sc-promo">${esc(promo.nombre)} <small>(${Number(promo.porcentaje)}% ${esc(enQue(promo))})</small></span><span class="sc-num sc-promo"><i>−</i>${numero(descuento)}</span>` : ''}
        <span class="sc-raya"></span>
        <span class="sc-etq sc-total">Total</span><span class="sc-num sc-total">₡${numero(total)}</span>
      </div>
    </div>`;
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
  const pagos = montos(g);
  const comp = m.id === 'competitiva';
  // en Competitiva el cambio es de nivel: lleva a donde se escoge (las que ya entrenan, a la lista de niveles)
  // (la primera vez en Meraki no se pregunta si ya entrena: vuelve a la edad)
  const aNivel = state.camino === 'nivel' ? `#sede/${s.id}/niveles?modalidad=competitiva`
    : esPrimeraVez() ? `#sede/${s.id}/edad?modalidad=competitiva`
    : `#sede/${s.id}/nivel?modalidad=competitiva`;
  const cambiar = comp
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
