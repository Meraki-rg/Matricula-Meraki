import { CONTENIDO } from '../../data/contenido.js';
import { DIAS } from '../../data/grupos.js';
import { edadTexto, getGrupo, getModalidad, getSede, horaDelDia, nombresDeDias } from '../../services/grupos.js';
import { archivoComprobante, sePuedeCompartir } from '../../services/envio.js';
import { ultimosRegistros } from '../../services/storage.js';
import { state } from '../../state/store.js';
import { crc, esc, whatsapp } from '../../utils/format.js';
import { icono } from '../icons.js';

const enLista = (t) => (t.length > 1 ? `${t.slice(0, -1).join(', ')} y ${t.at(-1)}` : t[0]);

/** " (canjeé el código BECA-ANA)", o nada. */
const conCodigo = (rs) => {
  const c = [...new Set(rs.map((r) => r.codigo).filter(Boolean))];
  return c.length ? ` (canjeé ${c.length > 1 ? 'los códigos' : 'el código'} ${enLista(c)})` : '';
};

/** El mensaje de WhatsApp de varias hermanas que se matricularon juntas. */
function mensajeHermanas(rs) {
  const una = (r) => `• ${r.nombre}: ${getGrupo(r.grupo).nombre} (${getModalidad(r.modalidad).nombre}), sede ${getSede(r.sede).nombre}`;
  const total = rs.reduce((s, r) => s + r.total, 0);
  return `Hola, acabo de matricular a ${rs.length} hermanas:\n${rs.map(una).join('\n')}\n${total ? `Pagué ${crc(total)} en un solo SINPE con el código «${rs[0].codigoSinpe}»` : 'No había nada que pagar'}${conCodigo(rs)}.${rs.some((r) => r.beca) ? ' Queda pendiente que aprueben la beca de hermanas.' : ''}`;
}

export function mensajeRegistro(r) {
  const g = getGrupo(r.grupo);
  const s = getSede(r.sede);
  const m = getModalidad(r.modalidad);
  const dias = r.dias?.length ? r.dias : g.dias;
  return `Hola, acabo de matricular a ${r.nombre} en ${g.nombre} (${m.nombre}), sede ${s.nombre}. Días: ${nombresDeDias(dias).toLowerCase()}. ${r.total ? `Pagué ${crc(r.total)}${r.promocionNombre ? ` (con la promoción ${r.promocionNombre})` : ''} por SINPE con el código «${r.codigoPago}»` : 'No había nada que pagar'}${conCodigo([r])}.`;
}


/** Lo que se despliega al tocar un día del calendario: todo lo de esa clase. */
export function detalleDia(r, dia) {
  const g = getGrupo(r.grupo);
  const s = getSede(r.sede);
  const m = getModalidad(r.modalidad);
  return `
      <div class="mh-detalle tono-${m.color}">
        <p class="mh-cuando"><b>${DIAS[dia][2]}</b><span>${icono('reloj')} ${esc(horaDelDia(g, dia))}</span></p>
        <ul class="mh-lista">
          <li>${icono('estrella')} <span><b>${esc(r.nombre.split(' ')[0])}</b> en ${esc(g.nombre)} · ${esc(m.nombre)} <small>(${esc(edadTexto(g))})</small></span></li>
          <li>${icono('pin')} <span>Sede ${esc(s.nombre)} · ${esc(s.dir)} <a href="#sede/${s.id}/ubicacion">Cómo llegar</a></span></li>
        </ul>
        <p class="mh-fin">¡Nos vemos en clase! ${icono('aplauso')}</p>
      </div>`;
}

/* El horario como calendario de la semana: los días que le toca, en color y con la hora; al tocar uno se despliega todo. */
function miHorario(r, k, varias) {
  const g = getGrupo(r.grupo);
  const dias = r.dias?.length ? r.dias : g.dias;
  return `
    <section class="mi-horario" data-mi-horario aria-labelledby="t-mi-horario-${k}">
      <h3 id="t-mi-horario-${k}">${icono('calendario')} ${varias ? `El horario de ${esc(r.nombre.split(' ')[0])}` : 'Su horario'}</h3>
      <p class="note">Toque su día para ver todo.</p>
      <div class="mh-semana">
        <span class="mh-aros" aria-hidden="true"><i></i><i></i></span>
        ${Object.entries(DIAS).map(([id, [ini, abr]]) => dias.includes(id)
          ? `<button type="button" class="mh-dia si" data-a="verDia" data-r="${k}" data-dia="${id}" aria-expanded="false" aria-controls="mh-detalle-${k}">
              <small>${abr}</small><b>${ini}</b><em>${esc(horaDelDia(g, id).split(' – ')[0])}</em>
            </button>`
          : `<span class="mh-dia"><small>${abr}</small><b>${ini}</b></span>`).join('')}
      </div>
      <div id="mh-detalle-${k}" aria-live="polite"></div>
    </section>`;
}

export function pasoExito() {
  const rs = ultimosRegistros();
  const r = rs[0];
  const varias = rs.length > 1;
  const msg = varias ? mensajeHermanas(rs) : mensajeRegistro(r);
  // si todavía no hay backend conectado, que manden el mensaje y el comprobante por WhatsApp
  const porWhats = r.enviada !== true;
  const conPago = rs.some((x) => x.total > 0);
  // WhatsApp no deja que una página le pegue un archivo a un chat: primero va el mensaje y de último el
  // comprobante, que se comparte desde el celular; donde no se puede, se explica cómo adjuntarlo
  const C = CONTENIDO.formulario.porWhatsapp;
  const conComprobante = conPago && !!state.comprobante;
  const compartir = conComprobante && sePuedeCompartir(archivoComprobante(state.comprobante, r.nombre));

  return `
    <div class="ok">
      <div class="badge">${icono('check')}</div>
      <h2 tabindex="-1">¡${varias ? 'Matrículas' : 'Matrícula'} ${porWhats ? 'lista' : 'enviada'}${varias ? 's' : ''}!</h2>
      <p class="lead">${porWhats
        ? `Envíenos el mensaje por WhatsApp${conPago ? ' junto con el comprobante del SINPE' : ''}.`
        : varias ? `Ya le llegaron a la academia las de ${esc(enLista(rs.map((x) => x.nombre.split(' ')[0])))}${conPago ? ', con el comprobante del SINPE' : ''}.`
        : `Ya le llegó a la academia${conPago ? ', con el comprobante del SINPE' : ''}.`}</p>
      ${rs.some((x) => x.beca) ? `<p class="note">${esc(CONTENIDO.formulario.hermanas.alFinal)}</p>` : ''}
    </div>
    <div class="acts-final">
      <a class="btn btn-whatsapp" href="${whatsapp(CONTENIDO.contacto.whatsapp, msg)}" target="_blank" rel="noopener">${icono('whatsapp')} ${esc(compartir ? C.mensaje : C.solo)}</a>
      ${compartir ? `<button class="btn btn-whatsapp" type="button" data-a="compartirComprobante">${icono('whatsapp')} ${esc(C.comprobante)}</button>` : ''}
      ${conComprobante ? `<p class="note" id="notaComprobante" aria-live="polite">${esc(compartir ? C.ayuda : C.aMano)}</p>` : ''}
    </div>
    ${rs.map((x, k) => miHorario(x, k, varias)).join('')}`;
}
