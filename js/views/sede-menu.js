import { CONTENIDO } from '../data/contenido.js';
import { getSede, abierto, gruposDeSede, libres } from '../services/grupos.js';
import { reducirMovimiento } from '../ui/movimiento.js';
import { esc } from '../utils/format.js';
import { cosasDeNina, folleto, fondoCajon, medallaYTrofeo, ponerHora, relojYMecate } from './casilleros.js';
import { encabezado, guia, imagen } from './components.js';
import { icono } from './icons.js';

const M = CONTENIDO.menuSede;

/** La plaquita con el nombre, atornillada arriba del cajón. */
const placa = (texto) => `<span class="cs-placa"><i class="cs-tornillo"></i><b>${texto}</b><i class="cs-tornillo"></i></span>`;

/** Un cajón abierto (sin puerta): su nombre arriba y, adentro, lo suyo. */
const cajon = (s, clave, n, neon, cosa) => `
  <a class="casillero cs-${clave}" data-neon="${neon}" href="#sede/${s.id}/${clave}" style="--i:${n}" aria-label="${esc(M[clave].titulo)}: ${esc(M[clave].texto)}">
    ${placa(esc(M[clave].titulo))}
    <span class="cs-hueco">${fondoCajon()}${cosa}<span class="cs-ir" aria-hidden="true">${icono('derecha')}</span></span>
  </a>`;

/** El aro de la decoración (San Ramón): morado, con rayitas de colores que dan vueltas. */
const aroDeco = () => `
  <svg class="deco-aro" viewBox="0 0 100 100" aria-hidden="true">
    <circle cx="50" cy="50" r="45" fill="none" stroke="#5E348B" stroke-width="6.5"/>
    <g class="deco-aro-rayas" fill="none" stroke-width="6.6">
      <circle cx="50" cy="50" r="45" stroke="#C3D86F" stroke-dasharray="7 21.27"/>
      <circle cx="50" cy="50" r="45" stroke="#50BBB8" stroke-dasharray="7 21.27" stroke-dashoffset="-14.14"/>
    </g>
    <circle cx="50" cy="50" r="45" fill="none" stroke="#FFFFFF" stroke-width="1.4" opacity=".35" transform="translate(-.8 -.8)"/>
  </svg>`;

/** El cajón de una niña que está en clase (solo adorna, sin nombre). */
const deNina = (clave, n) => `
  <div class="casillero cs-nina cs-${clave}" style="--i:${n}" aria-hidden="true">
    <span class="cs-hueco">${fondoCajon()}${cosasDeNina(clave)}</span>
  </div>`;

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
        <span class="sede-menu-deco" data-aparato="${s.aparato}" aria-hidden="true">${s.aparato === 'aro' ? aroDeco() : s.aparato === 'pelota' ? '<span class="deco-bola"></span>' : imagen(s.aparato, { lazy: false })}</span>
        ${guia('sede')}
        ${encabezado({ kicker: M.kicker, titulo: s.nombre, texto: M.texto, extra: cambiar })}
        <!-- el mueble de madera pintada: cada opción es un cajón; los de las niñas en clase solo adornan;
             Matrícula, el botón dentro del cajón de la esquina -->
        <nav class="casilleros" aria-label="Opciones de la sede ${esc(s.nombre)}">
          <span class="cs-corona" aria-hidden="true"></span>
          ${cajon(s, 'ubicacion', 0, 'verde', folleto(s.id))}
          ${cajon(s, 'modalidades', 1, 'morado', medallaYTrofeo())}
          ${deNina('ninaA', 2)}
          ${cajon(s, 'horarios', 3, 'verde', relojYMecate())}
          ${deNina('ninaB', 4)}
          <div class="casillero cs-cajon-matricula" data-neon="morado" style="--i:5">
            <span class="cs-hueco">${fondoCajon()}
              <a class="cs-matricula" href="#sede/${s.id}/matricula">
                <span class="cs-m-texto">${esc(M.matricular.titulo)} ${icono('derecha')}</span>
                <small>${conEspacio} grupos con espacio</small>
              </a>
            </span>
          </div>
          <span class="cs-patas" aria-hidden="true"><i></i><i></i></span>
        </nav>
      </div>`;
  },
  montar(root) {
    const sinMovimiento = reducirMovimiento();
    // al tocar un cajón, lo de adentro reacciona (el folleto se abre, etc.) y luego entra a la opción
    const alTocar = (e) => {
      const a = e.target.closest('a.casillero, a.cs-matricula');
      if (!a || e.defaultPrevented || e.button > 0 || e.metaKey || e.ctrlKey || e.shiftKey || sinMovimiento) return;
      e.preventDefault();
      a.classList.add('abriendo');
      setTimeout(() => { location.hash = a.getAttribute('href'); }, a.classList.contains('cs-ubicacion') ? 900 : 450);
    };
    root.addEventListener('click', alTocar);

    // al tocar un cajón de las niñas (que no lleva a ningún lado), los cajones con botón brincan y prenden su neón
    const mueble = root.querySelector('.casilleros');
    let despierta = 0;
    const alTocarVacio = (e) => {
      if (!e.target.closest('.cs-nina') || !mueble) return;
      mueble.classList.remove('despierta');
      void mueble.offsetWidth; // para que la animación vuelva a empezar
      mueble.classList.add('despierta');
      clearTimeout(despierta);
      clearTimeout(tBaila);
      clearTimeout(tSalta);
      despierta = setTimeout(() => mueble.classList.remove('despierta'), 1400);
    };
    mueble?.addEventListener('click', alTocarVacio);

    // la coreografía: los cajones con botón saltan, luego todas las animaciones arrancan juntas, descansan y otra vez
    const TODOS_JUNTOS = 2400; // espera a que las cosas terminen de caer al entrar
    const DESPUES_DEL_SALTO = 1300; // las animaciones arrancan cuando el salto ya terminó
    const VUELTA = 11500; // cada cuánto arranca la coreografía (incluye el descanso)
    let tBaila = 0;
    let tSalta = 0;
    const reinicia = (clase) => { mueble.classList.remove(clase); void mueble.offsetWidth; mueble.classList.add(clase); };
    const baila = () => {
      mueble.classList.remove('baila');
      reinicia('salta');
      tSalta = setTimeout(() => reinicia('baila'), DESPUES_DEL_SALTO);
      tBaila = setTimeout(baila, VUELTA);
    };
    if (mueble && !sinMovimiento) tBaila = setTimeout(baila, TODOS_JUNTOS);

    // el reloj marca la hora de verdad
    const reloj = root.querySelector('.cs-horarios .cj-dibujo');
    const tic = () => reloj && ponerHora(reloj);
    tic();
    const cadaSegundo = setInterval(tic, 1000);
    return () => {
      root.removeEventListener('click', alTocar);
      clearInterval(cadaSegundo);
      clearTimeout(despierta);
      clearTimeout(tBaila);
      clearTimeout(tSalta);
      mueble?.removeEventListener('click', alTocarVacio);
    };
  },
};
