import { MATRICULA } from '../../config/constants.js';
import { getGrupo, getSede } from '../../services/grupos.js';
import { ultimoRegistro } from '../../services/storage.js';
import { crc, esc } from '../../utils/format.js';

export function pasoExito() {
  const r = ultimoRegistro();
  const g = getGrupo(r.grupo);
  const s = getSede(r.sede);
  const msg = `Hola, acabo de matricular a ${r.nombre} en ${g.nombre} (${g.horario}), ${s.nombre}. Código: ${r.cod}. Total a pagar: ${crc(MATRICULA + g.precio)}.`;

  return `
    <div class="ok fade">
      <div class="badge">✓</div>
      <h2>¡Matrícula recibida!</h2>
      <p class="lead">Código <b>${r.cod}</b>. Envíe este mensaje por WhatsApp junto con el comprobante de pago.</p>
    </div>
    <pre id="msg">${esc(msg)}</pre>
    <div class="acts">
      <button class="btn ghost" data-a="nueva">Matricular a otro niño</button>
      <button class="btn" data-a="copiar">Copiar mensaje</button>
    </div>`;
}
