import { CONTENIDO } from '../data/contenido.js';
import { SEDES } from '../data/sedes.js';
import { getModalidad } from '../services/grupos.js';
import { enlaceRecorrido } from '../services/eleccion.js';
import { encabezado, guia } from './components.js';
import { mapaHTML, montarMapa } from '../ui/mapa-sedes.js';

// con ?horarios=<modalidad> (ya escogió modalidad) cada sede sigue el recorrido: (nivel →) edad → horarios
const destino = (s, horarios) => {
  if (!horarios) return `#sede/${s.id}`;
  return enlaceRecorrido(s.id, horarios);
};
export const vistaSedes = {
  id: 'sedes',
  nivel: 1,
  titulo: () => 'Escoger sede · Info Meraki',
  padre: () => ['#inicio', 'Inicio'],
  html: ({ query = {} } = {}) => {
    const horarios = getModalidad(query.horarios) ? query.horarios : null;
    const cab = horarios ? { ...CONTENIDO.sedes, texto: CONTENIDO.sedes.textoHorarios.replace('{horarios}', getModalidad(horarios).horarios) } : CONTENIDO.sedes;
    return `
    <div class="pagina">
      ${guia('sedes')}
      ${encabezado(cab)}
      ${mapaHTML(SEDES, (s) => destino(s, horarios))}
    </div>`;
  },
  montar(root) {
    return montarMapa(root);
  },
};
