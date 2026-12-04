import { SEDES } from '../data/sedes.js';
import { edadTexto, getGrupo, getModalidad, getSede, gruposDeSede, horarioTexto, libres, ocupados } from '../services/grupos.js';
import { getRegistros } from '../services/storage.js';
import { esc } from '../utils/format.js';
import { encabezado } from './components.js';

function tablaSede(s) {
  const filas = gruposDeSede(s.id).map((g) => {
    const quedan = libres(g);
    return `
      <tr>
        <td>${esc(g.nombre)}</td>
        <td>${esc(getModalidad(g.modalidad)?.nombre ?? '')}</td>
        <td>${edadTexto(g)}</td>
        <td>${esc(horarioTexto(g))}</td>
        <td class="n">${ocupados(g)} / ${g.cupo}</td>
        <td class="n"><span class="tag flat ${quedan ? '' : 'no'}">${quedan || 'Lleno'}</span></td>
      </tr>`;
  }).join('');

  return `
    <h3 class="section-title">${esc(s.nombre)}</h3>
    <table class="stack">
      <thead><tr><th>Grupo</th><th>Modalidad</th><th>Edad</th><th>Horario</th><th>Ocupados</th><th>Libres</th></tr></thead>
      <tbody>${filas}</tbody>
    </table>`;
}

function tablaRegistros(regs) {
  if (!regs.length) return '<p class="lead">Todavía no hay. Haga una en “Matricular”.</p>';

  const filas = regs.map((r) => `
    <tr>
      <td>${esc(r.cod)}</td>
      <td>${esc(r.nombre)}</td>
      <td>${esc(getGrupo(r.grupo)?.nombre ?? '—')} · ${esc(getSede(r.sede)?.nombre ?? '—')}</td>
      <td>${esc(r.enc)}</td>
      <td>${esc(r.tel)}</td>
    </tr>`).join('');

  return `
    <table class="stack">
      <thead><tr><th>Código</th><th>Alumno/a</th><th>Grupo</th><th>Encargado</th><th>Teléfono</th></tr></thead>
      <tbody>${filas}</tbody>
    </table>
    <div class="acts">
      <span></span>
      <button class="btn ghost" data-a="borrar">Borrar matrículas de prueba</button>
    </div>`;
}

export const vistaCupos = {
  id: 'cupos',
  nivel: 1,
  titulo: () => 'Cupos (academia) · Meraki',
  padre: () => ['#inicio', 'Inicio'],
  html() {
    const regs = getRegistros();
    return `
      <div class="pagina pagina-ancha">
        ${encabezado({ kicker: 'Vista para la academia', titulo: 'Cupos por grupo', texto: 'Cuántos espacios quedan en cada grupo.' })}
        <div class="card">
          ${SEDES.map(tablaSede).join('')}
          <h3 class="section-title spaced">Matrículas hechas en esta prueba (${regs.length})</h3>
          ${tablaRegistros(regs)}
        </div>
      </div>`;
  },
};
