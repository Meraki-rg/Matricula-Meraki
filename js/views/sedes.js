import { CONTENIDO } from '../data/contenido.js';
import { SEDES } from '../data/sedes.js';
import { abierto, getModalidad, gruposDeSede, libres } from '../services/grupos.js';
import { esc } from '../utils/format.js';
import { encabezado, flecha, imagen } from './components.js';
import { icono } from './icons.js';

// con ?horarios=<modalidad> (desde la hoja de una modalidad) cada sede lleva directo a solo esos horarios
const tarjetaSede = (s, n, horarios) => {
  const conEspacio = gruposDeSede(s.id).filter((g) => abierto(g) && libres(g)).length;
  return `
    <a class="tarjeta-link sede-card tono-${s.color}" href="${horarios ? `#sede/${s.id}/horarios?modalidad=${horarios}&solo=1` : `#sede/${s.id}`}" data-tilt data-reveal style="--i:${n}">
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
  html: ({ query = {} } = {}) => {
    const horarios = getModalidad(query.horarios) ? query.horarios : null;
    const cab = horarios ? { ...CONTENIDO.sedes, texto: CONTENIDO.sedes.textoHorarios } : CONTENIDO.sedes;
    return `
    <div class="pagina">
      ${encabezado(cab)}
      <div class="grid-2 sedes">${SEDES.map((s, n) => tarjetaSede(s, n, horarios)).join('')}</div>
    </div>`;
  },
};
