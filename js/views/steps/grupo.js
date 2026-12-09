import { CONTENIDO } from '../../data/contenido.js';
import { DIAS } from '../../data/grupos.js';
import { edadTexto, filtrarGrupos, getModalidad, getSede, horarioTexto, libres, nombresDeDias, ocupados, precioPorDias, precioTexto } from '../../services/grupos.js';
import { state } from '../../state/store.js';
import { rangoDe, rangos, textoRango } from '../../ui/edades.js';
import { crc, esc, whatsapp } from '../../utils/format.js';
import { acciones } from '../components.js';
import { icono } from '../icons.js';

function tarjetaGrupo(g) {
  const quedan = libres(g);
  const pct = Math.min(100, Math.round((ocupados(g) / g.cupo) * 100));
  return `
    <button class="opt" data-grupo="${g.id}" aria-pressed="${state.grupo === g.id}" ${quedan ? '' : 'disabled'}>
      <b>${esc(g.nombre)}</b>
      <span class="dias dias-chicos" aria-hidden="true">${Object.entries(DIAS).map(([id, [ini]]) => `<i class="${g.dias.includes(id) ? 'si' : ''}">${ini}</i>`).join('')}</span>
      <small>${icono('reloj')} ${esc(horarioTexto(g))}</small>
      ${g.horas ? `<small>${esc(g.horas)}</small>` : ''}
      <small>${edadTexto(g)} · ${state.grupo === g.id && state.dias?.length && g.precios ? `${nombresDeDias(state.dias)} · ${crc(precioPorDias(g, state.dias.length))}` : precioTexto(g)} al mes</small>
      <span class="meter"><i class="${quedan ? '' : 'full'}" style="--w:${pct}%"></i></span>
      <span class="tag ${quedan ? '' : 'no'}">${quedan ? `Quedan ${quedan} de ${g.cupo}` : 'Grupo lleno'}</span>
      <span class="opt-check">${icono('check')}</span>
    </button>`;
}

/** Competitiva, ya entrena: todos los niveles de la sede, para escoger el que le dio la entrenadora. */
function pasoNivelAsignado() {
  const s = getSede(state.sede);
  const grupos = filtrarGrupos(state.sede, { modalidad: 'competitiva' });
  return `
    <h2 tabindex="-1">¿En qué nivel está?</h2>
    <p class="lead">${esc(s.nombre)} · Escoja el que le indicó la entrenadora para este año.</p>
    <div class="opts">${grupos.map(tarjetaGrupo).join('')}</div>
    ${acciones('next', !!state.grupo)}`;
}

export function pasoGrupo() {
  if (state.modalidad === 'competitiva' && state.camino === 'nivel') return pasoNivelAsignado();
  const edad = state.edad;
  const rg = rangoDe(edad, rangos(filtrarGrupos(state.sede, { modalidad: state.modalidad, soloIngreso: true })));
  const edadTxt = rg ? textoRango(rg) : `${edad} años`;
  const s = getSede(state.sede);
  const m = getModalidad(state.modalidad);
  const grupos = filtrarGrupos(state.sede, { modalidad: state.modalidad, edad, soloIngreso: true });
  const aviso = `Hola, busco grupo ${m.nombre.toLowerCase()} para ${edadTxt} en la sede de ${s.nombre}.`;
  const contenido = grupos.length
    ? `<div class="opts">${grupos.map(tarjetaGrupo).join('')}</div>`
    : `<div class="vacio">
        <p>No hay grupos de modalidad ${esc(m.nombre.toLowerCase())} para ${esc(edadTxt)} en esta sede.</p>
        <a class="btn ghost" href="${whatsapp(CONTENIDO.contacto.whatsapp, aviso)}" target="_blank" rel="noopener">${icono('whatsapp')} Avísenme cuando abra uno</a>
      </div>`;

  return `
    <h2 tabindex="-1">Escoja el grupo</h2>
    <p class="lead">${esc(s.nombre)} · ${esc(m.nombre)} · ${esc(edadTxt)}</p>
    ${contenido}
    ${acciones('next', !!state.grupo)}`;
}
