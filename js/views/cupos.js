import { SEDES } from '../data/sedes.js';
import { getGrupo, getSede, gruposDeSede, libres, ocupados } from '../services/grupos.js';
import { getRegistros } from '../services/storage.js';
import { esc } from '../utils/format.js';

function tablaSede(s) {
  const filas = gruposDeSede(s.id).map((g) => {
    const quedan = libres(g);
    return `
      <tr>
        <td>${g.nombre}</td>
        <td>${g.min}–${g.max}</td>
        <td>${g.horario}</td>
        <td class="n">${ocupados(g)} / ${g.cupo}</td>
        <td class="n"><span class="tag flat ${quedan ? '' : 'no'}">${quedan || 'Lleno'}</span></td>
      </tr>`;
  }).join('');

  return `
    <h3 class="section-title">${s.nombre}</h3>
    <table class="stack">
      <thead><tr><th>Grupo</th><th>Edad</th><th>Horario</th><th>Ocupados</th><th>Libres</th></tr></thead>
      <tbody>${filas}</tbody>
    </table>`;
}

function tablaRegistros(regs) {
  if (!regs.length) return '<p class="lead">Todavía no hay. Haga una en “Matricular”.</p>';

  const filas = regs.map((r) => `
    <tr>
      <td>${esc(r.cod)}</td>
      <td>${esc(r.nombre)}</td>
      <td>${getGrupo(r.grupo).nombre} · ${getSede(r.sede).nombre}</td>
      <td>${esc(r.enc)}</td>
      <td>${esc(r.tel)}</td>
    </tr>`).join('');

  return `
    <table class="stack">
      <thead><tr><th>Código</th><th>Alumno</th><th>Grupo</th><th>Encargado</th><th>Teléfono</th></tr></thead>
      <tbody>${filas}</tbody>
    </table>
    <div class="acts">
      <span></span>
      <button class="btn ghost" data-a="borrar">Borrar matrículas de prueba</button>
    </div>`;
}

export function vistaCupos() {
  const regs = getRegistros();
  return `
    <h2>Cupos por grupo</h2>
    <p class="lead">Vista para la academia: cuántos espacios quedan en cada grupo.</p>
    ${SEDES.map(tablaSede).join('')}
    <h3 class="section-title spaced">Matrículas hechas en esta prueba (${regs.length})</h3>
    ${tablaRegistros(regs)}`;
}
