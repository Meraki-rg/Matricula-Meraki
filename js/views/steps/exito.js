import { MATRICULA } from '../../config/constants.js';
import { CONTENIDO } from '../../data/contenido.js';
import { getGrupo, getModalidad, getSede, horarioTexto, precioTexto } from '../../services/grupos.js';
import { ultimoRegistro } from '../../services/storage.js';
import { crc, esc, whatsapp } from '../../utils/format.js';
import { icono } from '../icons.js';

export function mensajeRegistro(r) {
  const g = getGrupo(r.grupo);
  const s = getSede(r.sede);
  const m = getModalidad(r.modalidad);
  return `Hola, acabo de matricular a ${r.nombre} en ${g.nombre} (${m.nombre}), ${horarioTexto(g)}, sede ${s.nombre}. Código: ${r.cod}. Matrícula ${crc(MATRICULA)} + mensualidad ${precioTexto(g)}${g.precios ? '. ¿Me confirman el monto según los días?' : `. Total a pagar: ${crc(MATRICULA + g.precio)}.`}`;
}

export function pasoExito() {
  const r = ultimoRegistro();
  const msg = mensajeRegistro(r);

  return `
    <div class="ok">
      <div class="badge">${icono('check')}</div>
      <h2 tabindex="-1">¡Matrícula recibida!</h2>
      <p class="lead">Código <b>${esc(r.cod)}</b>. Envíe este mensaje por WhatsApp junto con el comprobante de pago.</p>
    </div>
    <pre id="msg">${esc(msg)}</pre>
    <div class="acts acts-exito">
      <a class="btn btn-whatsapp" href="${whatsapp(CONTENIDO.contacto.whatsapp, msg)}" target="_blank" rel="noopener">${icono('whatsapp')} Enviar por WhatsApp</a>
      <button class="btn ghost" data-a="copiar">Copiar mensaje</button>
      <button class="btn ghost" data-a="nueva">Matricular a otra persona</button>
    </div>`;
}
