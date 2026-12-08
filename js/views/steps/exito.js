import { MATRICULA } from '../../config/constants.js';
import { CONTENIDO } from '../../data/contenido.js';
import { getGrupo, getModalidad, getSede, horarioTexto, nombresDeDias, precioPorDias, precioTexto } from '../../services/grupos.js';
import { ultimoRegistro } from '../../services/storage.js';
import { crc, esc, whatsapp } from '../../utils/format.js';
import { icono } from '../icons.js';

export function mensajeRegistro(r) {
  const g = getGrupo(r.grupo);
  const s = getSede(r.sede);
  const m = getModalidad(r.modalidad);
  const dias = r.dias?.length && g.precios ? r.dias : null;
  if (dias) {
    const mensual = precioPorDias(g, dias.length);
    return `Hola, acabo de matricular a ${r.nombre} en ${g.nombre} (${m.nombre}), sede ${s.nombre}. Días: ${nombresDeDias(dias).toLowerCase()} (${dias.length === 1 ? '1 día' : `${dias.length} días`}), ${horarioTexto(g)}. Código: ${r.cod}. Matrícula ${crc(MATRICULA)} + mensualidad ${crc(mensual)}. Total a pagar: ${crc(MATRICULA + mensual)}.`;
  }
  return `Hola, acabo de matricular a ${r.nombre} en ${g.nombre} (${m.nombre}), ${horarioTexto(g)}, sede ${s.nombre}. Código: ${r.cod}. Matrícula ${crc(MATRICULA)} + mensualidad ${precioTexto(g)}${g.precios ? '. ¿Me confirman el monto según los días?' : `. Total a pagar: ${crc(MATRICULA + g.precio)}.`}`;
}

const F = CONTENIDO.formulario;

export function pasoExito() {
  const r = ultimoRegistro();
  const msg = mensajeRegistro(r);

  return `
    <div class="ok">
      <div class="badge">${icono('check')}</div>
      <h2 tabindex="-1">¡Matrícula recibida!</h2>
      <p class="lead">Código <b>${esc(r.cod)}</b>. Envíe este mensaje por WhatsApp junto con el comprobante de pago (SINPE móvil o transferencia).</p>
    </div>
    ${r.enviada === false ? `<p class="aviso" role="alert">${esc(F.noEnviada)}</p>` : ''}
    <pre id="msg">${esc(msg)}</pre>
    <div class="acts acts-exito">
      <a class="btn btn-whatsapp" href="${whatsapp(CONTENIDO.contacto.whatsapp, msg)}" target="_blank" rel="noopener">${icono('whatsapp')} Enviar por WhatsApp</a>
      <button class="btn ghost" data-a="copiar">Copiar mensaje</button>
      <a class="btn ghost" href="${esc(F.hojaAceptacion)}" target="_blank" rel="noopener">${icono('derecha')} ${esc(F.hojaAceptacionTexto)}</a>
      <button class="btn ghost" data-a="nueva">Matricular a otra persona</button>
    </div>`;
}
