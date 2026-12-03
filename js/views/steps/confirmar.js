import { MATRICULA } from '../../config/constants.js';
import { getGrupo, getSede } from '../../services/grupos.js';
import { state } from '../../state/store.js';
import { edadDe } from '../../utils/dates.js';
import { crc, esc } from '../../utils/format.js';
import { acciones } from '../components.js';

export function pasoConfirmar() {
  const g = getGrupo(state.grupo);
  const s = getSede(state.sede);
  const d = state.datos;
  return `
    <h2>Revise y confirme</h2>
    <p class="lead">Si algo está mal, vuelva atrás y corríjalo.</p>
    <dl class="sum">
      <dt>Alumno</dt><dd>${esc(d.nombre)} (${edadDe(state.nac)} años)</dd>
      <dt>Sede</dt><dd>${s.nombre}</dd>
      <dt>Grupo</dt><dd>${g.nombre}</dd>
      <dt>Horario</dt><dd>${g.horario}</dd>
      <dt>Encargado</dt><dd>${esc(d.enc)} · ${esc(d.tel)}</dd>
    </dl>
    <div class="total">
      <span>Matrícula ${crc(MATRICULA)} + 1.ª mensualidad ${crc(g.precio)}</span>
      <b>${crc(MATRICULA + g.precio)}</b>
    </div>
    ${acciones('fin', true, 'Confirmar matrícula')}`;
}
