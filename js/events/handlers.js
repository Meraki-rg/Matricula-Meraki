import { PASO_EXITO } from '../config/constants.js';
import { getGrupo, libres } from '../services/grupos.js';
import { agregarRegistro, borrarRegistros } from '../services/storage.js';
import { resetState, state } from '../state/store.js';
import { edadDe } from '../utils/dates.js';
import { render } from '../router.js';
import { textoEdad } from '../views/steps/edad.js';
import { leerDatos, validarDatos } from '../views/steps/datos.js';

const PASO_DATOS = 3;

const mostrarError = (msg) => { document.getElementById('err').textContent = msg; };

const acciones = {
  back() {
    if (state.paso === PASO_DATOS) leerDatos();
    state.paso--;
    render();
  },
  next() {
    state.paso++;
    render();
  },
  datos() {
    leerDatos();
    const error = validarDatos(state.datos);
    if (error) return mostrarError(error);
    state.paso++;
    render();
  },
  fin() {
    if (!libres(getGrupo(state.grupo))) {
      return mostrarError('Este grupo se llenó. Vuelva atrás y escoja otro.');
    }
    agregarRegistro({
      cod: 'M-' + String(Date.now()).slice(-5),
      sede: state.sede,
      grupo: state.grupo,
      nac: state.nac,
      ...state.datos,
      fecha: new Date().toLocaleString('es-CR'),
    });
    state.paso = PASO_EXITO;
    render();
  },
  nueva() {
    resetState();
    render();
  },
  copiar(boton) {
    navigator.clipboard.writeText(document.getElementById('msg').textContent).then(
      () => { boton.textContent = '¡Copiado!'; },
      () => { boton.textContent = 'Seleccione y copie el texto'; },
    );
  },
  borrar() {
    borrarRegistros();
    render();
  },
};

function onClick(e) {
  const boton = e.target.closest('button');
  if (!boton) return;
  const { sede, grupo, a } = boton.dataset;

  if (sede) {
    if (state.sede !== sede) state.grupo = null;
    state.sede = sede;
    return render();
  }
  if (grupo) {
    state.grupo = grupo;
    return render();
  }
  acciones[a]?.(boton);
}

function onInput(e) {
  if (e.target.id !== 'nac') return;
  state.nac = e.target.value;
  state.grupo = null;
  const edad = edadDe(state.nac);
  const valida = edad != null && edad >= 0 && edad < 100;
  document.getElementById('edadTxt').innerHTML = valida ? textoEdad(edad) : '';
  document.querySelector('#app [data-a=next]').disabled = !valida;
}

export function initEventos(app) {
  app.addEventListener('click', onClick);
  app.addEventListener('input', onInput);
  window.addEventListener('hashchange', render);
}
