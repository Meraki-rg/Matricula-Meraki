import { CONTENIDO } from '../../data/contenido.js';
import { edadTexto, filtrarGrupos, getGrupo, getSede } from '../../services/grupos.js';
import { confirmaNivel, state } from '../../state/store.js';
import { esc, whatsapp } from '../../utils/format.js';
import { aroGira, cintaFormas } from '../../ui/dibujos-camino.js';
import { acciones } from '../components.js';
import { icono } from '../icons.js';

const N = CONTENIDO.formulario.nivel;

/** "Pre Nivel (6–7 años) o Nivel 1 (8–15 años)": los grupos donde empiezan las nuevas en esa sede. */
const entradas = (sede) =>
  filtrarGrupos(sede, { modalidad: 'competitiva', soloIngreso: true })
    .map((g) => `${g.nombre} (${edadTexto(g)})`)
    .join(' o ');

/** Una opción grande: [título, texto]; la nueva con el aro que gira, la que ya entrena con la cinta que hace formas. */
const opcion = (camino, [titulo, texto]) => `
      <button class="opt opt-grande opt-nivel tono-${camino === 'nueva' ? 'turquesa' : 'morado'}" data-tipo-atleta="${camino}" aria-pressed="${state.camino === camino}">
        <span class="opt-img ${camino === 'nueva' ? 'on-aro' : 'on-cinta'}">${camino === 'nueva' ? aroGira() : cintaFormas()}</span>
        <b>${esc(titulo)}</b>
        <small>${esc(texto)}</small>
        <span class="opt-check">${icono('check')}</span>
      </button>`;

/*
 * Competitiva: ¿es nueva o ya entrena? Las nuevas escogen por edad (Pre Nivel o Nivel 1); las que ya
 * entrenan escogen el nivel que les asignó la entrenadora (y no se les pregunta la edad). Si viene de
 * Horarios con un grupo de nivel, solo confirma que ya está en ese nivel.
 */
export function pasoNivel() {
  const s = getSede(state.sede);
  const t = (x) => x.replaceAll('{entradas}', entradas(s.id));
  const pregunta = whatsapp(CONTENIDO.contacto.whatsapp, N.preguntarMsj.replace('{sede}', s.nombre));

  if (confirmaNivel()) {
    const g = getGrupo(state.grupo);
    const c = (x) => t(x).replaceAll('{grupo}', g.nombre);
    const nueva = state.camino === 'nueva';
    return `
    <h2 tabindex="-1">${esc(c(N.confirmaTitulo))}</h2>
    <p class="lead">${esc(c(N.confirmaTexto))}</p>
    <div class="opts">
      ${opcion('nivel', N.confirmaSi.map(c))}
      ${opcion('nueva', N.confirmaNo.map(c))}
    </div>
    ${nueva ? `
    <div class="vacio">
      <p>${esc(c(N.confirmaNueva))}</p>
      <a class="btn ghost" href="#sede/${s.id}/horarios?modalidad=competitiva">${icono('calendario')} ${esc(N.verEntradas)}</a>
    </div>` : ''}
    ${acciones('next', state.camino === 'nivel')}`;
  }

  return `
    <h2 tabindex="-1">${esc(N.titulo)}</h2>
    <p class="lead">${esc(N.texto)}</p>
    <div class="opts">
      ${opcion('nueva', N.nueva.map(t))}
      ${opcion('nivel', N.yaEntrena.map(t))}
    </div>
    <p class="note">${esc(N.noSabe)} <a href="${pregunta}" target="_blank" rel="noopener">${esc(N.preguntar)}</a></p>
    ${acciones('next', !!state.camino)}`;
}
