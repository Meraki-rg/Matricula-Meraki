import { CONTENIDO } from '../data/contenido.js';
import { getSede, abierto, gruposDeSede, libres } from '../services/grupos.js';
import { esc } from '../utils/format.js';
import { encabezado, flecha, guia, imagen } from './components.js';
import { icono } from './icons.js';

const M = CONTENIDO.menuSede;

const opcion = (s, clave, icon, tono, n, dato = '', ruta = clave) => `
  <a class="tarjeta-link menu-card tono-${tono} m-${clave}" href="#sede/${s.id}/${ruta}" data-reveal data-tilt style="--i:${n}">
    <span class="menu-ic">${icono(icon)}</span>
    <h2>${esc(M[clave].titulo)}</h2>
    <p>${esc(M[clave].texto)}</p>
    ${dato}
    ${flecha()}
  </a>`;

export const vistaSedeMenu = {
  id: 'sede',
  nivel: 2,
  titulo: ({ sede }) => `Sede ${getSede(sede).nombre} · Meraki`,
  padre: () => ['#sedes', 'Sedes'],
  html({ sede }) {
    const s = getSede(sede);
    const conEspacio = gruposDeSede(s.id).filter((g) => abierto(g) && libres(g)).length;
    const cambiar = `<a class="chip chip-accion" href="#sedes">${icono('cambiar')} ${esc(M.cambiar)}</a>`;
    return `
      <div class="pagina sede-menu tono-${s.color}">
        <span class="sede-menu-deco" aria-hidden="true">${imagen(s.aparato, { lazy: false })}</span>
        ${guia('sede')}
        ${encabezado({ kicker: M.kicker, titulo: s.nombre, texto: M.texto, extra: cambiar })}
        <nav class="menu-grid" aria-label="Opciones de la sede ${esc(s.nombre)}">
          ${opcion(s, 'ubicacion', 'pin', 'menta', 0)}
          ${opcion(s, 'modalidades', 'aparatos', 'lila', 1)}
          ${opcion(s, 'horarios', 'reloj', 'lima', 2)}
          ${opcion(s, 'matricular', 'check', 'morado', 3, `<span class="tag">${conEspacio} grupos con espacio</span>`, 'matricula')}
        </nav>
      </div>`;
  },
};
