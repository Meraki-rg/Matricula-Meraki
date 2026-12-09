import { CONTENIDO } from '../../data/contenido.js';
import { DIAS } from '../../data/grupos.js';
import { edadTexto, getGrupo, getModalidad, getSede, horaDelDia, nombresDeDias } from '../../services/grupos.js';
import { ultimoRegistro } from '../../services/storage.js';
import { crc, esc, whatsapp } from '../../utils/format.js';
import { icono } from '../icons.js';

export function mensajeRegistro(r) {
  const g = getGrupo(r.grupo);
  const s = getSede(r.sede);
  const m = getModalidad(r.modalidad);
  const dias = r.dias?.length ? r.dias : g.dias;
  return `Hola, acabo de matricular a ${r.nombre} en ${g.nombre} (${m.nombre}), sede ${s.nombre}. Días: ${nombresDeDias(dias).toLowerCase()}. Pagué ${crc(r.total)} por SINPE con el código «${r.codigoPago}».`;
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
          <li>${icono('libro')} <span>Lleve la hoja de aceptación firmada en los primeros 15 días de entrenamiento.</span></li>
        </ul>
        <p class="mh-fin">¡Nos vemos en clase! ${icono('aplauso')}</p>
      </div>`;
}

/* El horario como calendario de la semana: los días que le toca, en color y con la hora; al tocar uno se despliega todo. */
function miHorario(r) {
  const g = getGrupo(r.grupo);
  const dias = r.dias?.length ? r.dias : g.dias;
  return `
    <section class="mi-horario" data-mi-horario aria-labelledby="t-mi-horario">
      <h3 id="t-mi-horario">${icono('calendario')} Su horario</h3>
      <p class="note">Toque su día para ver todo.</p>
      <div class="mh-semana">
        <span class="mh-aros" aria-hidden="true"><i></i><i></i></span>
        ${Object.entries(DIAS).map(([id, [ini, abr]]) => dias.includes(id)
          ? `<button type="button" class="mh-dia si" data-a="verDia" data-dia="${id}" aria-expanded="false" aria-controls="mh-detalle">
              <small>${abr}</small><b>${ini}</b><em>${esc(horaDelDia(g, id).split(' – ')[0])}</em>
            </button>`
          : `<span class="mh-dia"><small>${abr}</small><b>${ini}</b></span>`).join('')}
      </div>
      <div id="mh-detalle" aria-live="polite"></div>
    </section>`;
}

export function pasoExito() {
  const r = ultimoRegistro();
  const msg = mensajeRegistro(r);
  // si todavía no hay backend conectado, que manden el mensaje y el comprobante por WhatsApp
  const porWhats = r.enviada !== true;

  return `
    <div class="ok">
      <div class="badge">${icono('check')}</div>
      <h2 tabindex="-1">¡Matrícula ${porWhats ? 'lista' : 'enviada'}!</h2>
      <p class="lead">${porWhats
        ? 'Envíenos el mensaje por WhatsApp junto con el comprobante del SINPE.'
        : 'Ya le llegó a la academia, con el comprobante del SINPE.'}</p>
    </div>
    <div class="acts-final">
      <a class="btn btn-whatsapp" href="${whatsapp(CONTENIDO.contacto.whatsapp, msg)}" target="_blank" rel="noopener">${icono('whatsapp')} Enviar por WhatsApp</a>
    </div>
    ${miHorario(r)}`;
}
