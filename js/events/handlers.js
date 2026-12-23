import { MAX_COMPROBANTE_MB } from '../config/constants.js';
import { CONTENIDO } from '../data/contenido.js';
import { guardarEdad } from '../services/eleccion.js';
import { enviarMatricula, filaDeMatricula, leerComprobante } from '../services/envio.js';
import { getGrupo, libres } from '../services/grupos.js';
import { cargarPromocion } from '../services/promocion.js';
import { agregarRegistro, borrarRegistros, ultimoRegistro } from '../services/storage.js';
import { detalleDia } from '../views/steps/exito.js';
import { confirmaNivel, indicePaso, pasoActual, pasosActivos, state } from '../state/store.js';
import { render } from '../router.js';
import { ROLES, abrirRueda, avisoEdad, contacto, cuentaCompromisos, escogerParte, familia, fechaHTML, MAX_WHATS, quienesWhats, formatoCedula, idsDoc, leerDatos, revisarEdad, validarDatos } from '../views/steps/datos.js';
import { reducirMovimiento } from '../ui/movimiento.js';
import { codigoPago, cuadroComprobante } from '../views/steps/pago.js';
import { diasQueViene, montos } from '../views/steps/su-grupo.js';
import { crc } from '../utils/format.js';

const P = CONTENIDO.formulario.pago;

const mostrarError = (msg) => {
  document.getElementById('err').textContent = msg;
};

/** Los pasos donde se escriben datos (al salir de ellos se guarda lo escrito). */
const DE_DATOS = ['correo', 'reglamento', 'responsable', 'atleta', 'detalles', 'familia', 'fotos'];

/** Cambia de paso con animación en la dirección indicada. */
function irAPaso(paso, dir) {
  state.alcanzado = Math.max(state.alcanzado, state.paso, paso);
  state.paso = paso;
  state.dir = dir;
  render();
  // antes de que pague, se confirma la promoción de hoy (si ya adjuntó el comprobante, el monto no se mueve)
  if (pasoActual() === 'pago' && !state.comprobante) {
    cargarPromocion().then((cambio) => {
      if (!cambio || pasoActual() !== 'pago' || state.comprobante) return;
      state.dir = 'quieto';
      render();
    });
  }
}

/** Revisa el paso actual antes de dejarlo hacia adelante. Devuelve un mensaje de error, o null. */
function revisarPaso() {
  const paso = pasoActual();
  if (DE_DATOS.includes(paso)) {
    leerDatos();
    return validarDatos(paso, state.datos);
  }
  if (paso === 'sede' && !state.sede) return 'Escoja la sede.';
  if (paso === 'modalidad' && !state.modalidad) return 'Escoja la modalidad.';
  if (paso === 'nivel' && !state.camino) return 'Escoja una opción.';
  if (paso === 'nivel' && state.camino !== 'nivel' && state.fijos.grupo) return 'Las atletas nuevas escogen su grupo en Horarios.';
  if (paso === 'edad' && state.edad == null) return 'Escoja la edad.';
  if (paso === 'grupo' && !state.grupo) return 'Escoja el grupo.';
  if (paso === 'su-grupo' && !diasQueViene().length) return 'Marque al menos un día.';
  return null;
}

/** Al cambiar algo de lo escogido (sede, modalidad, edad o grupo), los pasos de adelante hay que volver a hacerlos. */
const olvidarAdelante = () => { state.alcanzado = state.paso; };

/*
 * Escoger una opción que tiene dibujos (sede, modalidad, nivel, edad): solo se marca la tocada y se
 * activa «Continuar», sin volver a pintar el paso (si no, las imágenes se recargan y parpadean).
 * La barra de pasos se pone al día al pasar al siguiente.
 */
function marcar(boton, atributo) {
  document.querySelectorAll(`#app [${atributo}]`).forEach((b) => b.setAttribute('aria-pressed', String(b === boton)));
  const seguir = document.querySelector('#app .acts [data-a=next]');
  if (seguir) seguir.disabled = false;
  mostrarError('');
}

/** Re-pinta tras escoger una opción, sin animar el paso y dejando el foco en la opción. */
function seleccionar(selector) {
  state.dir = 'quieto';
  render({ enfocar: selector });
}

const acciones = {
  back() {
    if (DE_DATOS.includes(pasoActual())) leerDatos();
    irAPaso(state.paso - 1, 'atras');
  },
  next() {
    const error = revisarPaso();
    if (error) return mostrarError(error);
    irAPaso(state.paso + 1, 'adelante');
  },
  /** Tocar una bolita de la barra de pasos: hacia atrás siempre; hacia adelante, si el paso actual está bien. */
  irA(boton) {
    const destino = Number(boton.dataset.ir);
    if (destino === state.paso || destino > Math.max(state.alcanzado, state.paso)) return;
    if (destino < state.paso) {
      if (DE_DATOS.includes(pasoActual())) leerDatos();
      return irAPaso(destino, 'atras');
    }
    const error = revisarPaso();
    if (error) return mostrarError(error);
    irAPaso(destino, 'adelante');
  },
  datos() {
    leerDatos();
    const error = validarDatos(pasoActual(), state.datos);
    if (error) return mostrarError(error);
    irAPaso(state.paso + 1, 'adelante');
  },
  suGrupo() {
    if (!diasQueViene().length) return mostrarError('Marque al menos un día.');
    irAPaso(state.paso + 1, 'adelante');
  },

  // la familia: agregar (hasta 3) y quitar personas
  agregarFam(boton) {
    const ops = boton.nextElementSibling;
    const faltan = ops.querySelectorAll('[data-rol]');
    if (faltan.length === 1) return acciones.agregarRol(faltan[0]);
    ops.hidden = !ops.hidden;
    boton.setAttribute('aria-expanded', String(!ops.hidden));
    if (!ops.hidden) faltan[0]?.focus();
  },
  agregarRol(boton) {
    leerDatos();
    const fam = familia();
    if (!fam.includes(boton.dataset.rol)) fam.push(boton.dataset.rol);
    state.datos.familia = ROLES.filter((r) => fam.includes(r));
    seleccionar(`#f-${boton.dataset.rol}`);
  },
  quitarFam(boton) {
    leerDatos();
    const fam = familia().filter((r) => r !== boton.dataset.rol);
    state.datos.familia = fam;
    state.datos.whatsapp = quienesWhats(); // si queda una o dos, se agregan todas
    seleccionar('[data-a=agregarFam]');
  },

  // la edad no calza con el grupo: a escoger la edad otra vez (con Kiki), sin perder lo escrito
  otraEdad() {
    leerDatos();
    guardarEdad(null);
    if (state.fijos.grupo) {
      location.hash = `#sede/${state.sede}/edad?modalidad=${state.modalidad}`;
      return;
    }
    state.grupo = null;
    state.dias = null;
    state.paso = indicePaso('edad');
    olvidarAdelante();
    irAPaso(state.paso, 'atras');
  },

  // la fecha de nacimiento: los tres cuadritos y su carrusel
  fechaAbrir(boton) {
    abrirRueda(boton.dataset.parte);
    pintarFecha(`[data-parte="${boton.dataset.parte}"].fecha-caja`);
  },
  fechaElegir(boton) {
    escogerParte(boton.dataset.parte, boton.dataset.v);
    pintarFecha();
    actualizarEdad(state.datos.nac);
  },
  ruedaMover(boton) {
    const ops = boton.parentElement.querySelector('.rueda-ops');
    ops.scrollBy({ left: Number(boton.dataset.dir) * ops.clientWidth * 0.8, behavior: reducirMovimiento() ? 'auto' : 'smooth' });
  },

  copiarCodigo(boton) {
    navigator.clipboard.writeText(document.getElementById('codigoPago').textContent).then(
      () => { boton.textContent = P.copiado; },
      () => { boton.textContent = 'Seleccione y copie el código'; },
    );
  },

  async fin(boton) {
    if (!libres(getGrupo(state.grupo))) {
      return mostrarError('Este grupo se llenó. Vuelva atrás y escoja otro.');
    }
    if (!state.comprobante) return mostrarError('Adjunte el comprobante del SINPE.');
    if (boton.disabled) return;
    const { _trampa, ...datos } = state.datos;
    const { mensual, total, promo } = montos();
    const registro = {
      cod: 'M-' + String(Date.now()).slice(-5),
      sede: state.sede,
      modalidad: state.modalidad,
      camino: state.camino,
      grupo: state.grupo,
      dias: diasQueViene(),
      ...datos,
      ...contacto(datos),
      codigoPago: codigoPago(),
      mensual,
      total,
      promocion: promo?.id ?? null,
      promocionNombre: promo?.nombre ?? '',
      fecha: new Date().toLocaleString('es-CR'),
    };
    // a la academia (Supabase); se guarda también en este navegador (sin el comprobante) para la pantalla final
    const texto = boton.innerHTML;
    boton.disabled = true;
    boton.textContent = CONTENIDO.formulario.enviando;
    try {
      registro.enviada = await enviarMatricula(registro, filaDeMatricula(registro), state.comprobante, _trampa);
    } catch (e) {
      if (e.codigo === 'PR001') {
        // la promoción terminó o cambió mientras llenaba: se pone el monto de ahora y se le explica
        await cargarPromocion();
        state.dir = 'quieto';
        render();
        mostrarError(P.promoCambio.replace('{total}', crc(montos().total)));
        // al pintar de nuevo la página queda arriba: se baja hasta el mensaje para que lo vea
        return document.getElementById('err').scrollIntoView({ block: 'center' });
      }
      boton.disabled = false;
      boton.innerHTML = texto;
      return mostrarError(`${CONTENIDO.formulario.noEnviada} ${e.estado === 0 ? '' : `(${e.message})`}`.trim());
    }
    agregarRegistro(registro);
    irAPaso(pasosActivos().length, 'adelante');
  },
  // la pantalla final: cada día de su horario se despliega con todo
  verDia(boton) {
    const abierto = boton.getAttribute('aria-expanded') === 'true';
    document.querySelectorAll('#app .mh-dia.si').forEach((b) => b.setAttribute('aria-expanded', 'false'));
    const caja = document.getElementById('mh-detalle');
    caja.innerHTML = abierto ? '' : detalleDia(ultimoRegistro(), boton.dataset.dia);
    if (!abierto) boton.setAttribute('aria-expanded', 'true');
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
  const { sede, modalidad, grupo, edad, a } = boton.dataset;
  // ¿nueva o ya entrena? (data-tipo-atleta; "data-camino" es de los botones de Elige tu camino en Modalidades)
  const camino = boton.closest('.card-matricula') ? boton.dataset.tipoAtleta : undefined;

  if (sede) {
    if (state.sede !== sede) { state.grupo = null; state.camino = null; olvidarAdelante(); }
    state.sede = sede;
    return marcar(boton, 'data-sede');
  }
  if (modalidad) {
    if (state.modalidad !== modalidad) { state.grupo = null; state.camino = null; olvidarAdelante(); }
    state.modalidad = modalidad;
    return marcar(boton, 'data-modalidad');
  }
  if (camino) {
    if (state.camino !== camino) {
      // si viene de Horarios, el grupo se queda; si no, al cambiar de camino se vuelve a escoger
      if (!state.fijos.grupo) { state.grupo = null; state.dias = null; }
      olvidarAdelante();
    }
    state.camino = camino;
    // si viene de Horarios con un nivel, "es nueva" muestra un aviso: ahí sí se vuelve a pintar
    if (confirmaNivel()) return seleccionar(`[data-tipo-atleta="${camino}"]`);
    return marcar(boton, 'data-tipo-atleta');
  }
  if (edad != null && boton.closest('.edades-paso')) {
    const n = Number(edad);
    const g = getGrupo(state.grupo);
    if (g && (n < g.min || n > g.max)) { state.grupo = null; state.dias = null; }
    if (state.edad !== n) olvidarAdelante();
    state.edad = n;
    guardarEdad(n);
    return marcar(boton, 'data-edad');
  }
  if (grupo) {
    // cada opción de días es su propia tarjeta (data-dias: «mie», «vie» o «mie,vie»)
    const dias = boton.dataset.dias ? boton.dataset.dias.split(',') : null;
    if (state.grupo !== grupo || String(state.dias) !== String(dias)) olvidarAdelante();
    state.grupo = grupo;
    state.dias = dias;
    return seleccionar(`[data-grupo="${grupo}"]${dias ? `[data-dias="${dias.join(',')}"]` : ''}`);
  }
  acciones[a]?.(boton);
}

/** Vuelve a pintar los cuadritos de la fecha (y centra el carrusel en lo escogido). */
function pintarFecha(enfocar) {
  const caja = document.querySelector('#app [data-fecha-nac]');
  caja.innerHTML = fechaHTML();
  const ops = caja.querySelector('.rueda-ops');
  const centro = ops?.querySelector('[aria-selected=true], [data-centro]');
  if (ops && centro) ops.scrollLeft = centro.offsetLeft - (ops.clientWidth - centro.offsetWidth) / 2;
  const foco = enfocar ? caja.querySelector(enfocar) : centro ?? caja.querySelector('.fecha-caja:not(.llena)') ?? caja.querySelector('.fecha-caja');
  foco?.focus({ preventScroll: true });
  if (ops && !reducirMovimiento()) caja.querySelector('.rueda').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

/** La edad real según la fecha: el aviso y el botón de continuar (solo si calza con el grupo). */
function actualizarEdad(nac) {
  state.nac = nac;
  document.getElementById('edadAviso').innerHTML = avisoEdad(nac);
  document.querySelector('#app [data-a=datos]').disabled = !revisarEdad(nac).ok;
}

/** Los cuadritos de la cédula: cada número pasa solo al siguiente; se guarda con los guiones. */
function guardarCedula(grupo) {
  const id = grupo.querySelector('.ced-d').dataset.ced;
  const digitos = [...grupo.querySelectorAll('.ced-d')].map((i) => i.value).join('');
  grupo.closest('.campo-cedula').querySelector(`input[name="${id}"]`).value = formatoCedula(digitos);
}
function escribirCedula(input, texto) {
  const cajas = [...input.closest('.cedula').querySelectorAll('.ced-d')];
  let k = Number(input.dataset.k);
  for (const c of texto.replace(/\D/g, '')) {
    if (k > 8) break;
    cajas[k].value = c;
    k++;
  }
  input.value = input.value.replace(/\D/g, '').slice(-1);
  guardarCedula(input.closest('.cedula'));
  cajas[Math.min(k, 8)].focus();
  if (k <= 8) cajas[k].select();
}
function teclaCedula(e) {
  const t = e.target;
  if (!t.classList?.contains('ced-d')) return;
  const cajas = [...t.closest('.cedula').querySelectorAll('.ced-d')];
  const k = Number(t.dataset.k);
  if (e.key === 'Backspace' && !t.value && k > 0) {
    e.preventDefault();
    cajas[k - 1].value = '';
    cajas[k - 1].focus();
    guardarCedula(t.closest('.cedula'));
  } else if (e.key === 'ArrowLeft' && k > 0) cajas[k - 1].focus();
  else if (e.key === 'ArrowRight' && k < 8) cajas[k + 1].focus();
}
function pegarCedula(e) {
  if (!e.target.classList?.contains('ced-d')) return;
  e.preventDefault();
  escribirCedula(e.target, e.clipboardData.getData('text'));
}

async function cambiarComprobante(input) {
  const archivo = input.files?.[0];
  if (!archivo) return;
  if (!/^image\/|^application\/pdf$/.test(archivo.type) && !/\.(pdf|heic|heif)$/i.test(archivo.name)) return mostrarError(P.tipo);
  if (archivo.size > MAX_COMPROBANTE_MB * 2 ** 20 && !archivo.type.startsWith('image/')) {
    return mostrarError(P.grande.replace('{mb}', MAX_COMPROBANTE_MB));
  }
  const c = await leerComprobante(archivo);
  if (c.datos.length * 0.75 > MAX_COMPROBANTE_MB * 2 ** 20) return mostrarError(P.grande.replace('{mb}', MAX_COMPROBANTE_MB));
  state.comprobante = c;
  document.querySelector('#app [data-caja-comprobante]').innerHTML = cuadroComprobante();
  document.querySelector('#app [data-a=fin]').disabled = false;
  mostrarError('');
}

function onInput(e) {
  const t = e.target;
  // la cédula: un número por cuadrito
  if (t.classList.contains('ced-d')) {
    const v = t.value.replace(/\D/g, '');
    if (v.length > 1) return escribirCedula(t, v);
    t.value = v;
    guardarCedula(t.closest('.cedula'));
    if (v && Number(t.dataset.k) < 8) t.closest('.cedula').querySelectorAll('.ced-d')[Number(t.dataset.k) + 1].focus();
    return;
  }
  // Sí / No: con Sí se abre el espacio para el detalle
  if (t.dataset.sino) {
    const det = document.querySelector(`#app [data-detalle="${t.dataset.sino}"]`);
    det.hidden = t.value !== 'Sí';
    if (!det.hidden) det.querySelector('textarea').focus();
  }
}

function onChange(e) {
  const t = e.target;
  if (t.name === 'compromisos') {
    const todos = [...document.querySelectorAll('#app [name=compromisos]')];
    const n = todos.filter((c) => c.checked).length;
    const cuenta = document.querySelector('#app [data-cuenta]');
    cuenta.innerHTML = cuentaCompromisos(n);
    cuenta.classList.toggle('completo', n === todos.length);
    document.querySelector('#app [data-a=datos]').disabled = n < todos.length;
  }
  // el grupo de WhatsApp: con 2 marcadas, la otra no se puede marcar
  else if (t.name === 'whatsapp' && t.type === 'checkbox') {
    const todas = [...document.querySelectorAll('#app [name=whatsapp]')];
    const lleno = todas.filter((c) => c.checked).length >= MAX_WHATS;
    todas.forEach((c) => { c.disabled = !c.checked && lleno; });
  }
  else if (t.matches('[data-comprobante]')) cambiarComprobante(t);
  else if (t.matches('[data-doc]')) cambiarDocumento(t);
}

/* La nacionalidad o el tipo de documento: el paso se vuelve a pintar con el campo que toca (y el número
   escrito se borra, porque cada documento tiene su forma). */
function cambiarDocumento(input) {
  leerDatos();
  const ids = idsDoc(input.name.startsWith('resp') ? 'resp' : '');
  state.datos[ids.num] = '';
  if (input.name === ids.nac && input.value === 'Costarricense') state.datos[ids.tipo] = '';
  state.dir = 'quieto';
  render({ enfocar: `[name="${input.name}"][value="${input.value}"]` });
}

export function initEventos(app) {
  app.addEventListener('click', onClick);
  app.addEventListener('input', onInput);
  app.addEventListener('change', onChange);
  app.addEventListener('keydown', teclaCedula);
  app.addEventListener('paste', pegarCedula);
  app.addEventListener('focusin', (e) => { if (e.target.classList?.contains('ced-d')) e.target.select(); });
}
