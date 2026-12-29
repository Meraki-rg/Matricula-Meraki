import { MAX_COMPROBANTE_MB } from '../config/constants.js';
import { CONTENIDO } from '../data/contenido.js';
import { guardarEdad } from '../services/eleccion.js';
import { guardarBorrador, irALoQueFalta } from '../services/borrador.js';
import { archivoComprobante, enviarMatricula, leerComprobante } from '../services/envio.js';
import { cargarOcupacion, getGrupo, libres } from '../services/grupos.js';
import { cargarPromocion, limpiarCodigo, validarCodigo } from '../services/promocion.js';
import { agregarRegistro, ultimosRegistros } from '../services/storage.js';
import { detalleDia } from '../views/steps/exito.js';
import { abrirAtleta, agregarAtleta, atletas, confirmaNivel, datosFamilia, indicePaso, pasoActual, pasosActivos, ponerCodigo, quitarAtleta, state } from '../state/store.js';
import { render } from '../router.js';
import { ROLES, abrirRueda, avisoEdad, cuentaCompromisos, escogerLugar, escogerParte, familia, fechaHTML, MAX_WHATS, quienesWhats, formatoCedula, idsDoc, leerDatos, revisarEdad, validarDatos } from '../views/steps/datos.js';
import { reducirMovimiento } from '../ui/movimiento.js';
import { codigoPago, codigoSinpe, cuadroComprobante } from '../views/steps/pago.js';
import { diasQueViene, montosFamilia } from '../views/steps/su-grupo.js';
import { crc } from '../utils/format.js';

const P = CONTENIDO.formulario.pago;
const H = CONTENIDO.formulario.hermanas;
const K = CONTENIDO.formulario.codigo;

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
  state.canje = false;
  guardarBorrador();
  render();
  // antes de que pague, se confirman los descuentos de hoy (si ya adjuntó el comprobante, el monto no se mueve)
  const conMontos = () => ['cuenta', 'pago'].includes(pasoActual()) && !state.comprobante && !state.canje;
  if (conMontos()) {
    // y que todavía haya campo, para que nadie pague por un grupo lleno
    Promise.all([cargarPromocion(), cargarOcupacion()]).then(([cambio]) => {
      if (!conMontos()) return;
      if (cambio) {
        state.dir = 'quieto';
        render();
      }
      avisarSinCampo();
    });
  }
}

/** Revisa los datos del paso (y que dos hermanas no lleven el mismo documento). */
function revisarDatos() {
  const paso = pasoActual();
  leerDatos();
  const error = validarDatos(paso, state.datos);
  if (error || paso !== 'atleta') return error;
  const doc = (d) => String(d.cedula).replace(/[\s-]/g, '').toUpperCase();
  const otra = atletas().find((a, i) => i !== state.cual && doc(a.datos) === doc(state.datos));
  return otra ? H.mismaCedula.replace('{nombre}', otra.datos.nombre) : null;
}

/** ¿Hay campo para todas? (dos hermanas pueden ir al mismo grupo). Devuelve un mensaje de error, o null. */
function revisarCampos() {
  // ya tocó «Terminar»: puede que el campo ocupado sea el suyo. Lo decide la base de datos
  if (state.envio) return null;
  const lista = atletas().map((a) => getGrupo(a.grupo)).filter(Boolean);
  const lleno = lista.find((g) => libres(g) < lista.filter((x) => x === g).length);
  if (!lleno) return null;
  return lista.length > 1 ? H.sinCampo.replace('{grupo}', lleno.nombre) : 'Este grupo se llenó. Vuelva atrás y escoja otro.';
}

/** En la cuenta o el pago: si el grupo se llenó, se lo dice y baja hasta el mensaje. Devuelve true si no hay campo. */
function avisarSinCampo() {
  const error = revisarCampos();
  if (!error || !document.getElementById('err')) return false;
  mostrarError(`${error} ${state.comprobante ? P.llenoPagado : P.llenoSinPagar}`);
  document.getElementById('err').scrollIntoView({ block: 'center' });
  return true;
}

/** Los códigos canjeados que ya no sirven (se apagaron, vencieron o alguien usó el último) se quitan. */
async function revisarCodigos() {
  await Promise.all(atletas().map(async (a, i) => {
    if (a.codigo) ponerCodigo(i, await validarCodigo(a.codigo.codigo).catch(() => a.codigo));
  }));
}

/** Un botón que borra algo pide que lo toquen otra vez. Devuelve true si ya lo confirmó. */
function confirmado(boton) {
  if (boton.dataset.seguro) return true;
  const antes = boton.innerHTML;
  boton.dataset.seguro = '1';
  boton.textContent = H.seguro;
  setTimeout(() => { if (boton.isConnected) { delete boton.dataset.seguro; boton.innerHTML = antes; } }, 4000);
  return false;
}

/** Revisa el paso actual antes de dejarlo hacia adelante. Devuelve un mensaje de error, o null. */
function revisarPaso() {
  const paso = pasoActual();
  if (DE_DATOS.includes(paso)) return revisarDatos();
  if (paso === 'sede' && !state.sede) return 'Escoja la sede.';
  if (paso === 'modalidad' && !state.modalidad) return 'Escoja la modalidad.';
  if (paso === 'nivel' && !state.camino) return 'Escoja una opción.';
  if (paso === 'nivel' && state.camino !== 'nivel' && state.fijos.grupo) return 'Las atletas nuevas escogen su grupo en Horarios.';
  if (paso === 'edad' && state.edad == null) return 'Escoja la edad.';
  if (paso === 'grupo') return state.grupo ? revisarCampos() : 'Escoja el grupo.';
  if (paso === 'su-grupo' && !diasQueViene().length) return 'Marque al menos un día.';
  if (paso === 'cuenta') return revisarCampos();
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
    // de un borrador recuperado: antes de la cuenta, lo que le falte a cualquiera de las atletas
    if (['otra', 'resumen', 'cuenta'].includes(pasoActual()) && irALoQueFalta()) return irAPaso(state.paso, 'atras');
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
    const error = revisarDatos();
    if (error) return mostrarError(error);
    irAPaso(state.paso + 1, 'adelante');
  },
  suGrupo() {
    if (!diasQueViene().length) return mostrarError('Marque al menos un día.');
    const error = state.atletas.length > 1 ? revisarCampos() : null;
    if (error) return mostrarError(error);
    irAPaso(state.paso + 1, 'adelante');
  },

  // varias hermanas en la misma matrícula
  otraAtleta() {
    agregarAtleta();
    irAPaso(state.paso, 'adelante');
  },
  editarAtleta(boton) {
    abrirAtleta(Number(boton.dataset.i));
    irAPaso(state.paso, 'atras');
  },
  quitarAtleta(boton) {
    const i = Number(boton.dataset.i);
    // si todavía no ha escrito nada de ella, no hay nada que confirmar
    if (atletas()[i].datos.nombre && !confirmado(boton)) return;
    quitarAtleta(i);
    irAPaso(state.paso, 'atras');
  },
  otroGrupo() {
    irAPaso(indicePaso('grupo'), 'atras');
  },

  // becas y ofertas con código: su propia pantalla, dentro de la cuenta
  abrirCodigo() {
    Object.assign(state, { canje: true, dir: 'adelante' });
    render();
  },
  cerrarCodigo() {
    Object.assign(state, { canje: false, dir: 'atras' });
    render();
  },
  async canjear() {
    const boton = document.querySelector('#app [data-a=canjear]');
    if (boton.disabled) return;
    const codigo = limpiarCodigo(document.getElementById('codigoDesc').value);
    if (!codigo) return mostrarError(K.falta);
    const i = Number(document.querySelector('#app [name=codigoPara]:checked')?.value ?? 0);
    const texto = boton.innerHTML;
    mostrarError('');
    boton.disabled = true;
    boton.textContent = K.revisando;
    let c = null;
    let error = '';
    try {
      c = await validarCodigo(codigo);
      if (!c) error = K.noSirve;
    } catch { error = K.sinRed; }
    if (!boton.isConnected) return; // se fue de la pantalla mientras se revisaba
    if (c) {
      const lista = atletas();
      const enOtras = lista.filter((a, k) => k !== i && a.codigo?.codigo === c.codigo).length;
      if (c.quedan != null && enOtras >= c.quedan) error = K.noAlcanza;
      else {
        ponerCodigo(i, c);
        if (montosFamilia().lista[i].enCodigo) return acciones.cerrarCodigo();
        ponerCodigo(i, lista[i].codigo); // no le conviene: queda como estaba
        error = K.sinMejora;
      }
    }
    boton.disabled = false;
    boton.innerHTML = texto;
    mostrarError(error);
  },
  quitarCodigo(boton) {
    ponerCodigo(Number(boton.dataset.i), null);
    seleccionar('[data-a=abrirCodigo]');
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
    // sale abajo, entre las opciones del grupo de WhatsApp
    document.querySelector(`#app [name=whatsapp][value=${boton.dataset.rol}]`)?.parentElement.classList.add('recien');
  },
  quitarFam(boton) {
    leerDatos();
    const fam = familia().filter((r) => r !== boton.dataset.rol);
    state.datos.familia = fam;
    state.datos.whatsapp = quienesWhats(); // sin la persona que se quitó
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
    if (avisarSinCampo()) return;
    if (!state.comprobante && montosFamilia().total > 0) return mostrarError('Adjunte el comprobante del SINPE.');
    if (boton.disabled) return;
    const { _trampa, ...deLaFamilia } = datosFamilia();
    const pagos = montosFamilia().lista;
    const cod = 'M-' + String(Date.now()).slice(-5);
    // un registro por atleta: lo de la familia es igual en todas
    const registros = atletas().map((a, i) => {
      const datos = { ...deLaFamilia, ...a.datos };
      const { mensual, total, promo, beca, codigo } = pagos[i];
      return {
        cod,
        lote: pagos.length > 1 ? cod : null,
        sede: a.sede,
        modalidad: a.modalidad,
        camino: a.camino,
        grupo: a.grupo,
        dias: diasQueViene(getGrupo(a.grupo), a.dias),
        ...datos,
        codigoPago: codigoPago({ sede: a.sede, grupo: a.grupo, nombre: a.datos.nombre }),
        codigoSinpe: codigoSinpe(),
        mensual,
        total,
        beca,
        promocion: promo?.id ?? null,
        promocionNombre: promo?.nombre ?? '',
        codigo: codigo?.codigo ?? null,
        fecha: new Date().toLocaleString('es-CR'),
      };
    });
    // a la academia (Supabase); quedan también en memoria (nada en el dispositivo) para la pantalla final
    state.envio ??= crypto.randomUUID();
    guardarBorrador();
    const texto = boton.innerHTML;
    boton.disabled = true;
    boton.textContent = CONTENIDO.formulario.enviando;
    try {
      const enviada = await enviarMatricula(registros, state.comprobante, _trampa, state.envio);
      registros.forEach((r) => { r.enviada = enviada; });
    } catch (e) {
      if (['PR001', 'PR002'].includes(e.codigo)) {
        // un descuento terminó o cambió mientras llenaba: se pone el monto de ahora y se le explica
        await Promise.all([cargarPromocion(), revisarCodigos()]);
        state.dir = 'quieto';
        render();
        mostrarError(P.promoCambio.replace('{total}', crc(montosFamilia().total)));
        // al pintar de nuevo la página queda arriba: se baja hasta el mensaje para que lo vea
        return document.getElementById('err').scrollIntoView({ block: 'center' });
      }
      boton.disabled = false;
      boton.innerHTML = texto;
      if (['PR005', '23505'].includes(e.codigo)) return mostrarError(CONTENIDO.formulario.yaRecibida);
      if (e.codigo === 'PR004') return mostrarError(CONTENIDO.formulario.otrosPrecios);
      if (e.codigo === 'PR003') {
        state.envio = null; // no se guardó
        // otra familia tomó el último campo mientras llenaba
        await cargarOcupacion();
        if (avisarSinCampo()) return;
      }
      return mostrarError(`${CONTENIDO.formulario.noEnviada} ${e.estado === 0 ? '' : `(${e.message})`}`.trim());
    }
    registros.forEach(agregarRegistro);
    irAPaso(pasosActivos().length, 'adelante');
  },
  // la pantalla final: el comprobante se manda por WhatsApp, después del mensaje
  async compartirComprobante() {
    const C = CONTENIDO.formulario.porWhatsapp;
    const nota = document.getElementById('notaComprobante');
    try {
      await navigator.share({ files: [archivoComprobante(state.comprobante, ultimosRegistros()[0].nombre)] });
      nota.textContent = C.listo;
    } catch (e) {
      if (e.name !== 'AbortError') nota.textContent = C.error; // AbortError: cerró la ventanita sin escoger
    }
  },
  // la pantalla final: cada día de su horario se despliega con todo
  verDia(boton) {
    const abierto = boton.getAttribute('aria-expanded') === 'true';
    const { r, dia } = boton.dataset;
    boton.closest('.mh-semana').querySelectorAll('.mh-dia.si').forEach((b) => b.setAttribute('aria-expanded', 'false'));
    const caja = document.getElementById(`mh-detalle-${r}`);
    caja.innerHTML = abierto ? '' : detalleDia(ultimosRegistros()[r], dia);
    if (!abierto) boton.setAttribute('aria-expanded', 'true');
  },
  copiar(boton) {
    navigator.clipboard.writeText(document.getElementById('msg').textContent).then(
      () => { boton.textContent = '¡Copiado!'; },
      () => { boton.textContent = 'Seleccione y copie el texto'; },
    );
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
    if (state.modalidad !== modalidad) {
      state.grupo = null;
      if (!state.fijos.camino) state.camino = null;
      olvidarAdelante();
    }
    state.modalidad = modalidad;
    return acciones.next();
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
  // el nombre de cada familiar se va escribiendo también en su opción del grupo de WhatsApp
  const enWhats = document.querySelector(`#app [data-whats-nombre="${t.name}"]`);
  if (enWhats) enWhats.textContent = t.value.trim() ? ` · ${t.value.trim()}` : '';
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
  else if (t.matches('[data-lugar]')) escogerLugar(t);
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
  app.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.id === 'codigoDesc') acciones.canjear(); });
  app.addEventListener('paste', pegarCedula);
  app.addEventListener('focusin', (e) => { if (e.target.classList?.contains('ced-d')) e.target.select(); });
}
