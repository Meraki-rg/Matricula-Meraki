import { MAX_COMPROBANTE_MB, PAGO } from '../../config/constants.js';
import { CONTENIDO } from '../../data/contenido.js';
import { getGrupo, getSede } from '../../services/grupos.js';
import { atletas, sonVarias, state } from '../../state/store.js';
import { crc, esc } from '../../utils/format.js';
import { acciones } from '../components.js';
import { icono } from '../icons.js';
import { montosFamilia } from './su-grupo.js';

const P = CONTENIDO.formulario.pago;

/** Sin tildes ni nada que no sea letra (el detalle del SINPE no siempre acepta tildes). */
const soloLetras = (t) => String(t ?? '').normalize('NFD').replace(/\p{M}/gu, '').replace(/[^A-Za-z]/g, '');
const mayuscula = (t) => t.charAt(0).toUpperCase() + t.slice(1).toLowerCase();

/**
 * El código para el detalle del SINPE, como lo pide la academia:
 *   código de sede + código de grupo, nombre de la atleta con la inicial del apellido y la descripción.
 *   Ej.: «SRR1 VictoriaC Matricula». Del nombre completo se toma el primer nombre y la inicial del
 *   primer apellido (el penúltimo, si escribió los dos apellidos).
 */
export function partesCodigo(r = { sede: state.sede, grupo: state.grupo, nombre: state.datos.nombre }) {
  const partes = String(r.nombre ?? '').trim().split(/\s+/).filter(Boolean);
  const nombre = mayuscula(soloLetras(partes[0]));
  const apellido = partes.length >= 3 ? partes.at(-2) : partes[1] ?? '';
  const inicial = soloLetras(apellido).charAt(0).toUpperCase();
  return { sede: getSede(r.sede)?.cod ?? '', grupo: getGrupo(r.grupo)?.cod ?? '', nombre: `${nombre}${inicial}`, desc: 'Matricula' };
}

export function codigoPago(r) {
  const p = partesCodigo(r);
  return `${p.sede}${p.grupo} ${p.nombre} ${p.desc}`;
}

/** Lo que se escribe en el detalle del SINPE: con varias hermanas, todas en un solo código («SRR1 AnaM y SRR2 SofiaM Matricula»). */
export function codigoSinpe(lista = atletas()) {
  const p = lista.map((a) => partesCodigo({ sede: a.sede, grupo: a.grupo, nombre: a.datos.nombre }));
  return `${p.map((x) => `${x.sede}${x.grupo} ${x.nombre}`).join(' y ')} ${p[0].desc}`;
}

/** El código en bloques, con lo que es cada uno arriba (como la imagen «Códigos para pagos»). */
function bloquesCodigo(a) {
  const p = partesCodigo({ sede: a.sede, grupo: a.grupo, nombre: a.datos.nombre });
  const g = getGrupo(a.grupo);
  const bloque = (etq, valor, detalle, k) => `
        <span class="cb" style="--k:${k}"><small>${etq}</small><b>${esc(valor)}</b><em>${esc(detalle)}</em></span>`;
  return `
      <div class="codigo-bloques" aria-hidden="true">
        ${bloque('Sede', p.sede, getSede(a.sede)?.nombre ?? '', 0)}<i>+</i>
        ${bloque('Grupo', p.grupo, g?.nombre ?? '', 1)}<i>+</i>
        ${bloque('Nombre', p.nombre, 'Nombre e inicial del apellido', 2)}${sonVarias() ? '' : `<i>+</i>
        ${bloque('Descripción', p.desc, 'Lo que paga', 3)}`}
      </div>`;
}

/** El cuadro del comprobante (lo que se adjuntó, o el botón para adjuntar). */
export function cuadroComprobante() {
  const c = state.comprobante;
  return c
    ? `<div class="comp-listo">
        ${c.tipo.startsWith('image/') ? `<img src="${c.datos}" alt="Comprobante adjunto">` : `<span class="comp-pdf">PDF</span>`}
        <span class="comp-nombre">${icono('check')} ${esc(c.nombre)}</span>
        <label class="btn ghost btn-chico comp-cambiar">${esc(P.cambiar)}<input type="file" accept="image/*,application/pdf" data-comprobante></label>
      </div>`
    : `<label class="comp-escoger">
        <span class="comp-ic">${icono('derecha')}</span>
        <b>${esc(P.escoger)}</b>
        <small>${esc(P.adjuntarAyuda)}</small>
        <input type="file" accept="image/*,application/pdf" data-comprobante>
      </label>`;
}

/* La última pantalla: solo el total, a dónde se paga y el código del detalle (la suma va en el paso anterior). */
export function pasoPago() {
  const { total } = montosFamilia();
  const varias = sonVarias();
  // un código que cubre todo: no hay SINPE que hacer
  if (total === 0) {
    return `
    <h2 tabindex="-1">${esc(P.nadaTitulo)}</h2>
    <p class="lead">${esc(P.nadaTexto)}</p>
    <div class="pago-caja"><p class="pago-monto"><small>${esc(P.monto)}</small><b>${crc(0)}</b></p></div>
    ${acciones('fin', true, P.terminar)}`;
  }
  const codigo = codigoSinpe();
  return `
    <h2 tabindex="-1">${esc(P.titulo)}</h2>
    <p class="lead">${esc(P.texto)}</p>
    <div class="pago-caja">
      <p class="pago-monto"><small>${esc(P.monto)}</small><b>${crc(total)}</b></p>
      <p class="pago-sinpe"><small>${esc(P.sinpe)}</small><b>${esc(PAGO.sinpe)}</b></p>
      <p class="pago-titular">${esc(P.aNombre)} ${esc(PAGO.titular)}</p>
      <details class="pago-banco">
        <summary>${esc(P.transferencia)}</summary>
        <dl>
          <div><dt>${esc(P.banco)}</dt><dd>${esc(PAGO.banco)}</dd></div>
          <div><dt>${esc(P.aNombre)}</dt><dd>${esc(PAGO.titular)}</dd></div>
          <div><dt>${esc(P.cuenta)}</dt><dd>${esc(PAGO.cuenta)}</dd></div>
          <div><dt>${esc(P.iban)}</dt><dd class="pago-iban">${esc(PAGO.iban)}</dd></div>
          <div><dt>${esc(P.cedula)}</dt><dd>${esc(PAGO.cedula)}</dd></div>
        </dl>
      </details>
    </div>
    <div class="pago-codigo">
      <p class="mini-titulo">${esc(P.codigo)}</p>
      <p class="ayuda">${varias ? 'Un solo código, con todas:' : 'Así se arma su código:'}</p>
      ${atletas().map(bloquesCodigo).join('')}
      <div class="codigo-fila">
        <code id="codigoPago">${esc(codigo)}</code>
        <button class="btn btn-chico" type="button" data-a="copiarCodigo">${esc(P.copiar)}</button>
      </div>
      <small class="ayuda">${esc(P.codigoAyuda)} <b>${esc(P.recordatorio)}</b></small>
    </div>
    <p class="mini-titulo">${esc(P.adjuntar)} *</p>
    <div class="comprobante" data-caja-comprobante>${cuadroComprobante()}</div>
    <p class="note">${esc(CONTENIDO.precios.iva)} · Máximo ${MAX_COMPROBANTE_MB} MB.</p>
    ${acciones('fin', Boolean(state.comprobante), P.terminar)}`;
}
