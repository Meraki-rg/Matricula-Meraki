import { getSede } from '../services/grupos.js';
import { animarAparatos } from '../ui/aparatos-cards.js';
import { celebrar } from '../ui/celebrar.js';
import { pasoActual, prepararMatricula, state } from '../state/store.js';
import { avisoHermana, encabezado, nota, reiniciarKiki, stepper } from './components.js';
import { PASOS_VISTAS } from './steps/index.js';

export const vistaMatricula = {
  id: 'matricula',
  nivel: ({ sede }) => (sede ? 3 : 1),
  titulo: ({ sede }) => (sede ? `Matrícula · Sede ${getSede(sede).nombre} · Info Meraki` : 'Matrícula · Info Meraki'),
  padre: ({ sede }) => (sede ? [`#sede/${sede}`, `Sede ${getSede(sede).nombre}`] : ['#inicio', 'Inicio']),
  entrar({ sede, query }) {
    reiniciarKiki();
    prepararMatricula({ sede, modalidad: query.modalidad, grupo: query.grupo || null, dias: query.dias ? query.dias.split(',') : null, tipo: query.tipo || null });
  },
  html({ sede }) {
    const paso = pasoActual();
    const enExito = paso === 'exito';
    const s = sede ? getSede(sede) : null;
    return `
      <div class="pagina pagina-matricula">
        ${enExito ? '' : encabezado({ kicker: s ? `Sede ${s.nombre}` : 'Meraki', titulo: 'Matrícula' })}
        <div class="card card-matricula">
          ${enExito ? '' : stepper()}
          ${avisoHermana()}
          <div class="paso paso-${state.dir}" data-paso="${paso}">${PASOS_VISTAS[paso]()}</div>
        </div>
        ${nota()}
      </div>`;
  },
  montar(app) {
    if (pasoActual() === 'exito' && !state.celebrado) {
      state.celebrado = true;
      celebrar();
    }
    return animarAparatos(app);
  },
};
