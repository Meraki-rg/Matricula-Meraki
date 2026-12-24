import { CONTENIDO } from '../../data/contenido.js';
import { beca } from '../../services/promocion.js';
import { atletas, sonVarias, state } from '../../state/store.js';
import { crc, esc, whatsapp } from '../../utils/format.js';
import { acciones } from '../components.js';
import { icono } from '../icons.js';
import { montosFamilia, sumaFamiliaHTML, sumaHTML } from './su-grupo.js';

const C = CONTENIDO.formulario.cuenta;
const K = CONTENIDO.formulario.codigo;
const H = CONTENIDO.formulario.hermanas;

const primerNombre = (a) => String(a.datos.nombre ?? '').trim().split(/\s+/)[0];

/** Un descuento: su porcentaje, su nombre, qué dice y cuánto se ahorra. */
const aviso = ({ porcentaje, titulo, texto = '', ahorra, extra = '' }) => `
      <li class="promo-aviso">
        <span class="promo-porc">${Number(porcentaje)}%</span>
        <span class="promo-texto"><b>${esc(titulo)}</b>${texto ? `<span>${esc(texto)}</span>` : ''}
        <strong class="promo-ahorra">${esc(C.ahorra.replace('{monto}', crc(ahorra)))}</strong></span>
        ${extra}
      </li>`;

/** Los descuentos que de verdad se le aplican, juntos. Si no le toca ninguno, no sale nada. */
function descuentos({ lista, beca: becaTotal }) {
  const suyas = atletas();
  const avisos = [];
  const enPromo = lista.reduce((s, m) => s + m.enPromo, 0);
  const promo = lista.find((m) => m.promo)?.promo;
  if (promo) avisos.push(aviso({ porcentaje: promo.porcentaje, titulo: promo.nombre, texto: promo.mensaje, ahorra: enPromo }));
  if (becaTotal) {
    const { porcentaje } = beca();
    avisos.push(aviso({ porcentaje, titulo: H.becaTitulo, texto: H.becaTexto.replace('{pct}', porcentaje), ahorra: becaTotal }));
  }
  lista.forEach((m, i) => {
    if (!m.codigo) return;
    avisos.push(aviso({
      porcentaje: m.codigo.porcentaje,
      titulo: m.codigo.nombre,
      texto: sonVarias() ? C.para.replace('{nombre}', primerNombre(suyas[i])) : '',
      ahorra: m.enCodigo,
      extra: state.comprobante ? '' : `<button class="link" type="button" data-a="quitarCodigo" data-i="${i}" aria-label="${esc(`${C.quitar}: ${m.codigo.nombre}`)}">${esc(C.quitar)}</button>`,
    }));
  });
  return avisos.length ? `
    <section class="descuentos" aria-labelledby="t-descuentos">
      <h3 id="t-descuentos">${icono('etiqueta')} ${esc(C.descuentos)}</h3>
      <ul>${avisos.join('')}</ul>
    </section>` : '';
}

/** La pantalla para canjear un código (y para pedirlo por WhatsApp). */
function pasoCodigo() {
  const lista = atletas();
  const sinCodigo = Math.max(0, lista.findIndex((a) => !a.codigo));
  const nombres = lista.map((a) => a.datos.nombre);
  const quienes = nombres.length > 1 ? `${nombres.slice(0, -1).join(', ')} y ${nombres.at(-1)}` : nombres[0];
  const mensaje = K.pedirMsj.replace('{responsable}', state.datos.respNombre ?? '').replace('{atletas}', quienes);
  return `
    <h2 tabindex="-1">${esc(K.titulo)}</h2>
    <p class="lead">${esc(K.texto)}</p>
    ${sonVarias() ? `
    <fieldset class="pastillas codigo-para">
      <legend class="mini">${esc(K.para)}</legend>
      <div class="pastillas-ops">
        ${lista.map((a, i) => `<label class="pastilla"><input type="radio" name="codigoPara" value="${i}" ${i === sinCodigo ? 'checked' : ''}><span>${esc(primerNombre(a))}</span></label>`).join('')}
      </div>
    </fieldset>` : ''}
    <div class="cupon">
      <label for="codigoDesc">${icono('etiqueta')} ${esc(K.etiqueta)}</label>
      <input id="codigoDesc" type="text" maxlength="30" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="done" aria-describedby="err">
    </div>
    <p class="err" id="err" role="alert"></p>
    <div class="acts">
      <button class="btn ghost" type="button" data-a="cerrarCodigo">${icono('izquierda')} ${esc(K.volver)}</button>
      <button class="btn" type="button" data-a="canjear">${esc(K.boton)} ${icono('check')}</button>
    </div>
    <div class="codigo-pedir">
      <p><b>${esc(K.noTiene)}</b> ${esc(K.noTieneTexto)}</p>
      <a class="btn btn-whatsapp btn-chico" href="${whatsapp(CONTENIDO.contacto.whatsapp, mensaje)}" target="_blank" rel="noopener">${icono('whatsapp')} ${esc(K.pedir)}</a>
    </div>`;
}

/*
 * La cuenta, antes del pago: los descuentos que le tocan (todos juntos), la suma y el botón para canjear
 * un código. La pantalla que sigue solo tiene el total y a dónde se paga.
 */
export function pasoCuenta() {
  if (state.canje) return pasoCodigo();
  const pagos = montosFamilia();
  return `
    <h2 tabindex="-1">${esc(C.titulo)}</h2>
    <p class="lead">${esc(C.texto)}</p>
    ${descuentos(pagos)}
    ${sonVarias() ? sumaFamiliaHTML(pagos) : sumaHTML(pagos.lista[0])}
    <p class="note nota-centro">${esc(CONTENIDO.precios.iva)}</p>
    ${state.comprobante ? `<p class="note nota-centro">${esc(C.yaPago)}</p>` : `
    <p class="codigo-invita">${esc(C.tengo)} <button class="link" type="button" data-a="abrirCodigo">${esc(C.canjear)}</button></p>`}
    ${acciones('next', true, C.alPago)}`;
}
