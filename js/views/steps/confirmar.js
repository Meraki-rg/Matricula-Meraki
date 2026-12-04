import { MATRICULA } from '../../config/constants.js';
import { CONTENIDO } from '../../data/contenido.js';
import { getGrupo, getModalidad, getSede, horarioTexto, precioTexto } from '../../services/grupos.js';
import { state } from '../../state/store.js';
import { edadDe } from '../../utils/dates.js';
import { crc, esc } from '../../utils/format.js';
import { acciones } from '../components.js';

export function pasoConfirmar() {
  const g = getGrupo(state.grupo);
  const s = getSede(state.sede);
  const m = getModalidad(state.modalidad);
  const d = state.datos;
  return `
    <h2 tabindex="-1">Revise y confirme</h2>
    <p class="lead">Si algo está mal, vuelva atrás y corríjalo.</p>
    <dl class="sum">
      <dt>Alumna/o</dt><dd>${esc(d.nombre)} (${edadDe(state.nac)} años)</dd>
      <dt>Sede</dt><dd>${esc(s.nombre)}</dd>
      <dt>Modalidad</dt><dd>${esc(m.nombre)}</dd>
      <dt>Grupo</dt><dd>${esc(g.nombre)}</dd>
      <dt>Horario</dt><dd>${esc(horarioTexto(g))}</dd>
      <dt>Mensualidad</dt><dd>${esc(precioTexto(g))}</dd>
      <dt>Encargado</dt><dd>${esc(d.enc)} · ${esc(d.tel)}</dd>
    </dl>
    ${m.nota ? `<p class="aviso">${esc(m.nota)}</p>` : ''}
    <div class="total">
      <span>Matrícula ${crc(MATRICULA)} + 1.ª mensualidad</span>
      <b>${g.precios ? '<small>desde</small> ' : ''}${crc(MATRICULA + g.precio)}</b>
    </div>
    <p class="note">${esc(CONTENIDO.precios.iva)}</p>
    ${acciones('fin', true, 'Confirmar matrícula')}`;
}
