import { CONTENIDO } from '../../data/contenido.js';
import { DIAS } from '../../data/grupos.js';
import { edadTexto, escogeDias, filtrarGrupos, getModalidad, getSede, horarioDeDias, horarioTexto, libres, nombresDeDias, ocupados, opcionesDias, precioPorDias, precioTexto } from '../../services/grupos.js';
import { state } from '../../state/store.js';
import { colorNivel, rangoDe, rangos, textoRango } from '../../ui/edades.js';
import { crc, esc, whatsapp } from '../../utils/format.js';
import { acciones } from '../components.js';
import { icono } from '../icons.js';

/** Una tarjeta por cada forma de matricular el grupo (en los de uno o ambos días: cada día solo y los dos). */
const tarjetas = (grupos) => grupos.flatMap((g) => opcionesDias(g).map((dias) => tarjetaGrupo(g, dias))).join('');

function tarjetaGrupo(g, dias = g.dias) {
  const quedan = libres(g);
  const pct = g.cupo ? Math.min(100, Math.round((ocupados(g) / g.cupo) * 100)) : 100;
  const op = escogeDias(g);
  const sel = state.grupo === g.id && (!op || String(state.dias) === String(dias));
  const cuales = dias.length === 1 ? `Solo ${DIAS[dias[0]][2].toLowerCase()}` : nombresDeDias(dias);
  return `
    <button class="opt" data-grupo="${g.id}" ${op ? `data-dias="${dias.join(',')}"` : ''} aria-pressed="${sel}" ${quedan ? '' : 'disabled'}>
      <b>${esc(g.nombre)}${op ? ` · ${esc(cuales)}` : ''}</b>
      <span class="dias dias-chicos" aria-hidden="true">${Object.entries(DIAS).map(([id, [ini]]) => `<i class="${dias.includes(id) ? 'si' : ''}">${ini}</i>`).join('')}</span>
      <small>${icono('reloj')} ${esc(op ? horarioDeDias(g, dias) : horarioTexto(g))}</small>
      ${g.horas ? `<small>${esc(g.horas)}</small>` : ''}
      <small>${edadTexto(g)} · ${op ? crc(precioPorDias(g, dias.length)) : precioTexto(g)} al mes</small>
      <span class="meter"><i class="${quedan ? '' : 'full'}" style="--w:${pct}%"></i></span>
      <span class="tag ${quedan ? '' : 'no'}">${quedan ? `Quedan ${quedan} de ${g.cupo}` : 'Grupo lleno'}</span>
      <span class="opt-check">${icono('check')}</span>
    </button>`;
}

/*
 * Competitiva, ya entrena: todos los niveles de la sede, para escoger el que le dio la entrenadora (la
 * misma lista del recorrido, sin preguntar la edad). Si el nivel deja escoger días (Nivel 1), al tocarlo
 * se abren sus opciones.
 */
function filaNivel(g, k, n) {
  const quedan = libres(g);
  const sel = state.grupo === g.id;
  const ops = escogeDias(g);
  return `
      <li style="--k:${k}; --c:${colorNivel(k, n)}">
        <button class="nivel-op" type="button" data-grupo="${g.id}" ${ops ? `data-dias="${g.dias.join(',')}"` : ''} aria-pressed="${sel}" ${quedan ? '' : 'disabled'}>
          <span class="no-medalla" aria-hidden="true">${icono('trofeo')}<i>${k + 1}</i></span>
          <span class="no-txt">
            <b>${esc(g.nombre)}</b>
            <small>${esc(horarioTexto(g))}</small>
            <small>${g.horas ? `${esc(g.horas)} · ` : ''}${ops ? esc(precioTexto(g)) : `${precioTexto(g)} al mes`}${quedan ? '' : ' · Grupo lleno'}</small>
          </span>
          ${icono(sel ? 'check' : 'derecha')}
        </button>
        ${sel && ops ? `
        <div class="no-dias" role="group" aria-label="¿Cuáles días viene?">
          <p>¿Cuáles días viene?</p>
          ${opcionesDias(g).map((d) => `<button class="no-dia" type="button" data-grupo="${g.id}" data-dias="${d.join(',')}" aria-pressed="${String(state.dias) === String(d)}">
            <b>${d.length === 1 ? `Solo ${DIAS[d[0]][2].toLowerCase()}` : esc(nombresDeDias(d))}</b><small>${crc(precioPorDias(g, d.length))} al mes</small></button>`).join('')}
        </div>` : ''}
      </li>`;
}
function pasoNivelAsignado() {
  const s = getSede(state.sede);
  const grupos = filtrarGrupos(state.sede, { modalidad: 'competitiva' });
  return `
    <h2 tabindex="-1">¿En qué nivel está?</h2>
    <p class="lead">${esc(s.nombre)} · Escoja el que le indicó la entrenadora para este año.</p>
    <ul class="niveles-lista niveles-paso">${grupos.map((g, k) => filaNivel(g, k, grupos.length)).join('')}</ul>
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
    ? `<div class="opts">${tarjetas(grupos)}</div>`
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
