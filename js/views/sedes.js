import { CONTENIDO } from '../data/contenido.js';
import { SEDES } from '../data/sedes.js';
import { abierto, gruposDeSede, libres } from '../services/grupos.js';
import { esc } from '../utils/format.js';
import { encabezado, flecha, imagen } from './components.js';
import { icono } from './icons.js';

const tarjetaSede = (s, n) => {
  const conEspacio = gruposDeSede(s.id).filter((g) => abierto(g) && libres(g)).length;
  return `
    <a class="tarjeta-link sede-card tono-${s.color}" href="#sede/${s.id}" data-tilt data-reveal style="--i:${n}">
      <span class="sede-card-deco">${imagen(s.aparato)}</span>
      <span class="kicker">Sede</span>
      <h2>${esc(s.nombre)}</h2>
      <p class="sede-card-lugar">${icono('pin')} ${esc(s.lugar)}</p>
      <p class="sede-card-dato"><b data-contar="${conEspacio}">${conEspacio}</b> grupos con espacio</p>
      ${flecha()}
    </a>`;
};

export const vistaSedes = {
  id: 'sedes',
  nivel: 1,
  titulo: () => 'Escoger sede · Meraki',
  padre: () => ['#inicio', 'Inicio'],
  html: () => `
    <div class="pagina">
      ${encabezado(CONTENIDO.sedes)}
      <div class="grid-2 sedes">${SEDES.map(tarjetaSede).join('')}</div>
    </div>`,
};
