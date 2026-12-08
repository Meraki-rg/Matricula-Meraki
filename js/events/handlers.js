import { getGrupo, libres } from '../services/grupos.js';
import { agregarRegistro, borrarRegistros } from '../services/storage.js';
import { nuevaMatricula, pasoActual, pasosActivos, state } from '../state/store.js';
import { edadDe } from '../utils/dates.js';
import { render } from '../router.js';
import { textoEdad } from '../views/steps/edad.js';
import { leerDatos, validarDatos } from '../views/steps/datos.js';

const mostrarError = (msg) => {
  document.getElementById('err').textContent = msg;
};

/** Cambia de paso con animación en la dirección indicada. */
function irAPaso(paso, dir) {
  state.paso = paso;
  state.dir = dir;
  render();
}

/** Re-pinta tras escoger una opción, sin animar el paso y dejando el foco en la opción. */
function seleccionar(selector) {
  state.dir = 'quieto';
  render({ enfocar: selector });
}

const acciones = {
  back() {
    if (pasoActual() === 'datos') leerDatos();
    irAPaso(state.paso - 1, 'atras');
  },
  next() {
    irAPaso(state.paso + 1, 'adelante');
  },
  datos() {
    leerDatos();
    const error = validarDatos(state.datos);
    if (error) return mostrarError(error);
    irAPaso(state.paso + 1, 'adelante');
  },
  fin() {
    if (!libres(getGrupo(state.grupo))) {
      return mostrarError('Este grupo se llenó. Vuelva atrás y escoja otro.');
    }
    agregarRegistro({
      cod: 'M-' + String(Date.now()).slice(-5),
      sede: state.sede,
      modalidad: state.modalidad,
      grupo: state.grupo,
      dias: state.dias,
      nac: state.nac,
      ...state.datos,
      fecha: new Date().toLocaleString('es-CR'),
    });
    irAPaso(pasosActivos().length, 'adelante');
  },
  nueva() {
    nuevaMatricula();
    irAPaso(0, 'atras');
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
  if (!boton || !boton.closest('#app')) return;
  const { sede, modalidad, grupo, a } = boton.dataset;

  if (sede) {
    if (state.sede !== sede) state.grupo = null;
    state.sede = sede;
    return seleccionar(`[data-sede="${sede}"]`);
  }
  if (modalidad) {
    if (state.modalidad !== modalidad) state.grupo = null;
    state.modalidad = modalidad;
    return seleccionar(`[data-modalidad="${modalidad}"]`);
  }
  if (grupo) {
    if (state.grupo !== grupo) state.dias = null;
    state.grupo = grupo;
    return seleccionar(`[data-grupo="${grupo}"]`);
  }
  acciones[a]?.(boton);
}

function onInput(e) {
  if (e.target.id !== 'nac') return;
  state.nac = e.target.value;
  const edad = edadDe(state.nac);
  // el grupo que traía de Horarios se conserva si es de su edad
  const g = getGrupo(state.grupo);
  if (!g || edad == null || (g.min != null && (edad < g.min || edad > g.max))) {
    state.grupo = null;
    state.dias = null;
  }
  const valida = edad != null && edad >= 0 && edad < 100;
  document.getElementById('edadTxt').innerHTML = valida ? textoEdad(edad) : '';
  document.querySelector('#app [data-a=next]').disabled = !valida;
}

export function initEventos(app) {
  app.addEventListener('click', onClick);
  app.addEventListener('input', onInput);
}
