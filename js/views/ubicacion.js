import { CONTENIDO } from '../data/contenido.js';
import { enlacesMapa, getSede } from '../services/grupos.js';
import { esc, whatsapp } from '../utils/format.js';
import { encabezado } from './components.js';
import { icono } from './icons.js';

const U = CONTENIDO.ubicacion;

export const vistaUbicacion = {
  id: 'ubicacion',
  nivel: 3,
  titulo: ({ sede }) => `Ubicación · Sede ${getSede(sede).nombre}`,
  padre: ({ sede }) => [`#sede/${sede}`, `Sede ${getSede(sede).nombre}`],
  html({ sede }) {
    const s = getSede(sede);
    const m = enlacesMapa(s);
    const msg = `Hola, quisiera saber cómo llegar a la sede de ${s.nombre}.`;
    return `
      <div class="pagina">
        ${encabezado({ kicker: `Sede ${s.nombre}`, titulo: U.titulo })}
        <div class="ubicacion">
          <section class="card dir-card" data-reveal>
            <span class="dir-pin">${icono('pin')}</span>
            <p class="kicker">${esc(s.lugar)}</p>
            <p class="dir-texto">${esc(s.dir)}</p>
            <div class="dir-botones">
              <a class="btn" href="${m.maps}" target="_blank" rel="noopener">${icono('mapa')} ${esc(U.maps)}</a>
              <a class="btn btn-turquesa" href="${m.waze}" target="_blank" rel="noopener">${icono('auto')} ${esc(U.waze)}</a>
              <a class="btn ghost" href="${whatsapp(CONTENIDO.contacto.whatsapp, msg)}" target="_blank" rel="noopener">${icono('whatsapp')} ${esc(U.whatsapp)}</a>
            </div>
          </section>

          <section class="mapa" data-reveal style="--i:1" aria-label="Mapa">
            <button class="mapa-boton" type="button" data-mapa>
              <span class="mapa-pin">${icono('pin')}</span>
              <span class="mapa-boton-txt"><b>${esc(U.verMapa)}</b><small>${esc(U.verMapaTexto)}</small></span>
            </button>
          </section>
          <p class="mapa-nota" data-mapa-nota aria-live="polite" hidden></p>

          <figure class="foto-pendiente" data-reveal style="--i:2">
            <!-- TODO: texto real → foto de la sede (assets/img/sede-${s.id}.webp) -->
            <span>${esc(U.foto)}</span>
          </figure>
        </div>
      </div>`;
  },
  montar(root, { sede }) {
    const m = enlacesMapa(getSede(sede));
    const nota = root.querySelector('[data-mapa-nota]');
    let vivo = true;
    // el mapa solo se carga si lo piden (ahorra datos y tiempo de carga). Con el permiso de ubicación
    // sale la ruta desde donde está la persona hasta la sede; si no, la sede marcada en el mapa.
    root.querySelector('[data-mapa]')?.addEventListener('click', (e) => {
      const b = e.currentTarget;
      if (b.disabled) return;
      b.disabled = true;
      b.querySelector('b').textContent = U.buscando;
      const poner = (src, texto) => {
        if (!vivo || !b.isConnected) return;
        const f = document.createElement('iframe');
        f.src = src;
        f.title = 'Mapa de la sede';
        f.referrerPolicy = 'no-referrer-when-downgrade';
        f.allowFullscreen = true;
        b.replaceWith(f);
        nota.textContent = texto;
        nota.hidden = false;
      };
      if (!navigator.geolocation) { poner(m.embed, U.sinUbicacion); return; }
      navigator.geolocation.getCurrentPosition(
        ({ coords }) => poner(m.ruta(coords.latitude.toFixed(5), coords.longitude.toFixed(5)), U.conRuta),
        () => poner(m.embed, U.sinUbicacion),
        { enableHighAccuracy: false, timeout: 9000, maximumAge: 300000 },
      );
    });
    return () => { vivo = false; };
  },
};
