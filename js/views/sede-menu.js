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
const cajon = (s, clave, n, cosa) => `
  <a class="casillero cs-${clave}" href="#sede/${s.id}/${clave}" style="--i:${n}" aria-label="${esc(M[clave].titulo)}: ${esc(M[clave].texto)}">
    ${placa(esc(M[clave].titulo))}
    <span class="cs-hueco">${fondoCajon()}${cosa}</span>
  </a>`;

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
        <span class="sede-menu-deco" aria-hidden="true">${imagen(s.aparato, { lazy: false })}</span>
        ${guia('sede')}
        ${encabezado({ kicker: M.kicker, titulo: s.nombre, texto: M.texto, extra: cambiar })}
        <!-- el mueble de madera pintada: cada opción es un cajón; los de las niñas en clase solo adornan;
             Matrícula, el botón dentro del cajón de la esquina -->
        <nav class="casilleros" aria-label="Opciones de la sede ${esc(s.nombre)}">
          <span class="cs-corona" aria-hidden="true"></span>
          ${cajon(s, 'ubicacion', 0, folleto(s.id))}
          ${cajon(s, 'modalidades', 1, medallaYTrofeo())}
          ${deNina('ninaA', 2)}
          ${cajon(s, 'horarios', 3, relojYMecate())}
          ${deNina('ninaB', 4)}
          <div class="casillero cs-cajon-matricula" style="--i:5">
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

    // el reloj marca la hora de verdad
    const reloj = root.querySelector('.cs-horarios .cj-dibujo');
    const tic = () => reloj && ponerHora(reloj);
    tic();
    const cadaSegundo = setInterval(tic, 1000);
    return () => {
      root.removeEventListener('click', alTocar);
      clearInterval(cadaSegundo);
    };
  },
};
