import { nota } from './views/components.js';
import { vistaCupos } from './views/cupos.js';
import { vistaMatricula } from './views/matricula.js';

const app = document.getElementById('app');
const navMatricula = document.getElementById('nM');
const navCupos = document.getElementById('nC');

export function render() {
  const enCupos = location.hash === '#cupos';
  navMatricula.setAttribute('aria-current', enCupos ? 'false' : 'page');
  navCupos.setAttribute('aria-current', enCupos ? 'page' : 'false');
  app.innerHTML = (enCupos ? vistaCupos() : vistaMatricula()) + nota();
}
