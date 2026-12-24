import { CONTENIDO } from '../../data/contenido.js';
import { getGrupo, getModalidad, getSede, horarioDeDias, nombresDeDias } from '../../services/grupos.js';
import { beca } from '../../services/promocion.js';
import { atletas, state } from '../../state/store.js';
import { edadDe } from '../../utils/dates.js';
import { esc } from '../../utils/format.js';
import { acciones, img } from '../components.js';
import { icono } from '../icons.js';
import { botonOtraAtleta, diasQueViene } from './su-grupo.js';

const H = CONTENIDO.formulario.hermanas;

/** Kiki en la tarjeta: [imagen, ancho, alto]. */
const kiki = ([nombre, w, h]) => `<img src="${img(nombre)}" alt="" width="${w}" height="${h}" decoding="async">`;

/** Con una sola atleta: ¿va a matricular a otra? Sí → se llenan los datos de ella; No → lo que va a pagar. */
export function pasoOtra() {
  const pct = beca()?.porcentaje;
  const nombre = String(state.datos.nombre ?? '').trim().split(/\s+/)[0];
  const texto = state.comprobante ? H.yaPago : `${H.preguntaTexto.replace('{nombre}', nombre)}${pct ? ` ${H.preguntaBeca.replace('{pct}', pct)}` : ''}`;
  const opcion = (accion, tono, [titulo, detalle], kikis) => `
      <button class="opt opt-grande opt-nivel opt-kiki tono-${tono}" type="button" data-a="${accion}">
        <span class="ok-kikis" aria-hidden="true">${kikis.map(kiki).join('')}</span>
        <b>${esc(titulo)}</b>
        <small>${esc(detalle)}</small>
      </button>`;
  return `
    <h2 tabindex="-1">${esc(H.pregunta)}</h2>
    <p class="lead">${esc(texto)}</p>
    <div class="opts">
      ${state.comprobante ? '' : opcion('otraAtleta', 'turquesa', H.si, [['kiki-saludo', 240, 599], ['kiki-brazos', 296, 600]])}
      ${opcion('next', 'morado', H.no, [['kiki-aro', 240, 599]])}
    </div>
    ${acciones(null)}`;
}

/*
 * Las fichas, cuando se matriculan varias hermanas: una por atleta con sus datos, para revisarlas (y
 * corregir o quitar alguna) y para agregar a otra. De plata no dice nada: eso va en la pantalla que sigue.
 */
function ficha(a, i) {
  const g = getGrupo(a.grupo);
  const s = getSede(a.sede);
  const m = getModalidad(a.modalidad);
  const dias = diasQueViene(g, a.dias);
  const dato = (ic, etq, valor) => `<div><dt>${icono(ic)} ${etq}</dt><dd>${valor}</dd></div>`;
  return `
    <article class="sg-ficha ra-ficha tono-${m.color}" style="--k:${i}" aria-labelledby="ra-${i}">
      <header class="sg-dia">
        <span class="sg-aros" aria-hidden="true"><i></i><i></i></span>
        <small>${esc(H.atleta.replace('{n}', i + 1))}</small>
        <b id="ra-${i}">${esc(a.datos.nombre)}</b>
      </header>
      <dl class="sg-datos">
        ${dato('sonrisa', 'Edad', `${edadDe(a.datos.nac)} años`)}
        ${dato('persona', 'Documento', esc(a.datos.cedula))}
        ${dato('aparatos', 'Grupo', `${esc(g.nombre)} · ${esc(m.nombre)}`)}
        ${dato('calendario', 'Días', `${esc(nombresDeDias(dias))}<small>${esc(horarioDeDias(g, dias))}</small>`)}
        ${dato('pin', 'Sede', esc(s.nombre))}
      </dl>
      <div class="ra-botones">
        <button class="btn ghost btn-chico" type="button" data-a="editarAtleta" data-i="${i}" aria-label="${esc(`${H.editar}: ${a.datos.nombre}`)}">${esc(H.editar)}</button>
        <button class="link" type="button" data-a="quitarAtleta" data-i="${i}" aria-label="${esc(`${H.quitar}: ${a.datos.nombre}`)}">${esc(H.quitar)}</button>
      </div>
    </article>`;
}

export function pasoResumen() {
  const lista = atletas();
  return `
    <h2 tabindex="-1">${esc(H.resumenTitulo.replace('{n}', lista.length))}</h2>
    <p class="lead">${esc(H.resumenTexto)}</p>
    <div class="sg-fichas">${lista.map(ficha).join('')}</div>
    ${botonOtraAtleta()}
    ${acciones('next', true, H.alPago)}`;
}
