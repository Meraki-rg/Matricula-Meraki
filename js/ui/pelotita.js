import { reducirMovimiento } from './movimiento.js';

/*
 * La pelotita que salta sobre los botones del inicio para invitar a explorar:
 * entra cayendo desde arriba, grande (como si viniera hacia la pantalla) y se achica al llegar;
 * da unos saltitos sobre "Conocer modalidades", brinca a "Escoger sede", rebota ahí, descansa y
 * vuelve a empezar. Al tocar un botón, antes de cambiar de pantalla, salta a ese botón, rebota y
 * revienta como una gotita de agua que pinta el botón de celeste; recién entonces navega.
 *
 * Es decorativa (aria-hidden). Con movimiento reducido no aparece y los botones navegan normal.
 */

const D = 32; // diámetro de la pelotita (la pelota de la marca)
const APLASTE = 0.22; // segundos que dura el aplastón al caer
const GRANDE = 2.4; // qué tan grande entra cayendo

export function crearPelotita(ctas) {
  const [sede, modalidades] = ctas.querySelectorAll('a.btn');
  const bola = document.createElement('span');
  const sombra = document.createElement('span');
  bola.className = 'pelotita';
  sombra.className = 'pelotita-sombra';
  bola.setAttribute('aria-hidden', 'true');
  sombra.setAttribute('aria-hidden', 'true');

  let pos = null; // { x, y } base de la pelotita, relativa a .hero-ctas
  let cola = []; // movimientos pendientes
  let mov = null;
  let t = 0;
  let aplaste = 0;
  let raf = 0;
  let antes = 0;
  let pausada = false;
  let yendo = false; // ya se tocó un botón: la pelotita va a llevar a la siguiente pantalla
  let iniciada = false;

  /** Superficie (borde de arriba) de un botón, de punta a punta sin las curvas. */
  function superficie(btn, f) {
    const c = ctas.getBoundingClientRect();
    const r = btn.getBoundingClientRect();
    const x0 = r.left - c.left + r.height / 2 + 4;
    const x1 = r.right - c.left - r.height / 2 - 4;
    return { x: x0 + (x1 - x0) * f, y: r.top - c.top };
  }

  const salto = (btn, f, alto, dur) => ({ tipo: 'salto', btn, f, alto, dur });
  const espera = (dur) => ({ tipo: 'espera', dur });

  /** Una vuelta del paseo: saltitos en modalidades, brinco a sede, saltitos y descanso. */
  function paseo() {
    return [
      salto(modalidades, 0.22, 14, 0.55),
      salto(modalidades, 0.5, 16, 0.58),
      salto(modalidades, 0.78, 14, 0.55),
      espera(0.6),
      salto(sede, 0.7, 44, 0.9),
      salto(sede, 0.45, 15, 0.56),
      salto(sede, 0.2, 12, 0.52),
      espera(3.2),
      salto(modalidades, 0.1, 28, 0.75),
    ];
  }

  function siguiente() {
    if (!cola.length) cola = paseo();
    mov = cola.shift();
    t = 0;
    if (mov.tipo === 'salto') {
      mov.a = { ...pos };
      mov.b = superficie(mov.btn, mov.f);
    }
  }

  /** El botón se hunde un poquito cuando la pelotita cae encima. */
  function pisar(btn, fuerte) {
    btn.animate(
      [{ translate: '0 0' }, { translate: `0 ${fuerte ? 4 : 2}px`, offset: 0.35 }, { translate: '0 0' }],
      { duration: fuerte ? 320 : 240, easing: 'ease-out' },
    );
  }

  function pintar(alturaSombra) {
    const q = aplaste > 0 ? Math.sin((1 - aplaste / APLASTE) * Math.PI) : 0;
    let sx = 1 + q * (mov?.fuerte ? 0.45 : 0.28);
    let sy = 1 - q * (mov?.fuerte ? 0.4 : 0.25);
    if (mov?.tipo === 'salto' && t < mov.dur) {
      const p = t / mov.dur;
      // se estira un poquito al despegar y al caer
      const e = 0.12 * Math.abs(1 - 2 * p);
      sx *= 1 - e * 0.5;
      sy *= 1 + e;
      // en lo alto de cada salto se ve un poquito más grande (más cerca de la pantalla)
      const cerca = mov.caida ? 0 : 0.3 * Math.min(1, mov.alto / 50) * 4 * p * (1 - p);
      // al entrar cae grande y se encoge durante el primer rebote
      const e0 = mov.escA ?? 1;
      const e1 = mov.escB ?? e0;
      const q = p * p * (3 - 2 * p);
      const esc = (e0 + (e1 - e0) * q) * (1 + cerca);
      sx *= esc;
      sy *= esc;
    } else if (mov?.esc) {
      sx *= mov.esc;
      sy *= mov.esc;
    }
    bola.style.transform = `translate(${(pos.x - D / 2).toFixed(1)}px, ${(pos.y - D).toFixed(1)}px) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
    const k = Math.max(0, 1 - alturaSombra / 90);
    sombra.style.transform = `translate(${(pos.x - D / 2).toFixed(1)}px, ${(pos.y + alturaSombra - 3).toFixed(1)}px) scale(${(0.45 + 0.55 * k).toFixed(3)})`;
    sombra.style.opacity = (0.15 + 0.4 * k).toFixed(2);
  }

  function cuadro(ahora) {
    raf = 0;
    const dt = Math.max(0, Math.min(0.05, (ahora - antes) / 1000));
    antes = ahora;
    t += dt;
    aplaste = Math.max(0, aplaste - dt);
    let alturaSombra = 0;

    if (mov.tipo === 'salto') {
      const p = Math.min(1, t / mov.dur);
      const { a, b } = mov;
      // tiro parabólico: avanza parejo y sube/baja con gravedad (la entrada es una caída libre)
      const y = mov.caida ? a.y + (b.y - a.y) * p * p : a.y + (b.y - a.y) * p - 4 * mov.alto * p * (1 - p);
      pos = { x: a.x + (b.x - a.x) * p, y };
      alturaSombra = (p < 0.5 ? a.y : b.y) - pos.y; // la sombra queda sobre el botón de abajo
      if (p >= 1) {
        pos = { ...b };
        aplaste = APLASTE;
        pisar(mov.btn, mov.fuerte);
        if (mov.alLlegar) {
          const fin = mov.alLlegar;
          mov = { tipo: 'espera', dur: Infinity, fuerte: true };
          t = 0;
          pintar(0);
          fin();
          if (mov.tipo === 'salto') raf = requestAnimationFrame(cuadro); // siguió con otro salto
          return;
        }
        siguiente();
      }
    } else if (t >= mov.dur) {
      siguiente();
    }
    pintar(Math.max(0, alturaSombra));
    if (!pausada && !document.hidden) raf = requestAnimationFrame(cuadro);
  }

  function arrancar() {
    if (raf || pausada || !iniciada) return;
    antes = performance.now();
    raf = requestAnimationFrame(cuadro);
  }

  const alVisibilidad = () => arrancar();
  document.addEventListener('visibilitychange', alVisibilidad);

  /** La pelotita revienta como una gotita de agua y pinta el botón de celeste desde donde cayó. */
  function reventar(btn, alTerminar) {
    const c = ctas.getBoundingClientRect();
    const r = btn.getBoundingClientRect();
    const x = pos.x;
    const y = pos.y - D * 0.35;
    // la gotita: se infla un poquito y desaparece
    bola.animate([{ scale: '1', opacity: 1 }, { scale: '1.45', opacity: 0 }], { duration: 260, easing: 'ease-out', fill: 'forwards' });
    sombra.animate([{ opacity: sombra.style.opacity || 0.4 }, { opacity: 0 }], { duration: 150, fill: 'forwards' });
    // salpicaduras delicadas
    for (let i = 0; i < 12; i++) {
      const g = document.createElement('span');
      g.className = 'gotita';
      const t0 = 4 + Math.random() * 5;
      g.style.cssText = `left:${x}px;top:${y}px;width:${t0}px;height:${t0}px`;
      ctas.append(g);
      const ang = Math.PI + (i / 11) * Math.PI + (Math.random() - 0.5) * 0.35; // hacia arriba y a los lados
      const d = 18 + Math.random() * 26;
      const dx = Math.cos(ang) * d;
      const dy = Math.sin(ang) * d;
      g.animate(
        [
          { transform: 'translate(-50%, -50%) scale(1)', opacity: 1 },
          { transform: `translate(calc(-50% + ${dx * 0.8}px), calc(-50% + ${dy * 0.8}px)) scale(.9)`, opacity: 1, offset: 0.55 },
          { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy + 14}px)) scale(.3)`, opacity: 0 },
        ],
        { duration: 700 + Math.random() * 220, easing: 'cubic-bezier(.2,.7,.4,1)' },
      ).onfinish = () => g.remove();
    }
    // el celeste se extiende por el botón desde el punto donde cayó la gotita
    const p = document.createElement('span');
    p.className = 'pintura';
    const lado = Math.hypot(r.width, r.height) * 2.1;
    p.style.cssText = `left:${x - (r.left - c.left)}px;top:${y - (r.top - c.top)}px;width:${lado}px;height:${lado}px`;
    btn.append(p);
    btn.classList.add('pintado');
    p.animate([{ transform: 'translate(-50%, -50%) scale(0)' }, { transform: 'translate(-50%, -50%) scale(1)' }], {
      duration: 650,
      easing: 'cubic-bezier(.3,.7,.3,1)',
      fill: 'forwards',
    }).onfinish = alTerminar;
  }

  // al tocar un botón: la pelotita salta encima, rebota, revienta pintándolo y recién ahí cambia de pantalla
  const alClic = (e) => {
    const btn = e.target.closest('a.btn');
    if (!btn || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (!iniciada || reducirMovimiento()) return; // navega normal
    e.preventDefault();
    if (yendo) return;
    yendo = true;
    ctas.classList.add('yendo');
    cola = [];
    const ya = mov?.tipo === 'espera' || (mov?.btn === btn && t >= mov.dur);
    const destino = superficie(btn, 0.5);
    mov = {
      tipo: 'salto',
      btn,
      f: 0.5,
      alto: ya ? 24 : 46,
      dur: ya ? 0.5 : 0.62,
      fuerte: true,
      a: { ...pos },
      b: destino,
      alLlegar() {
        // un rebotito más y ¡plop!
        mov = {
          tipo: 'salto',
          btn,
          alto: 18,
          dur: 0.36,
          a: { ...pos },
          b: { ...pos },
          alLlegar() {
            reventar(btn, () => { location.hash = btn.getAttribute('href'); });
          },
        };
        t = 0;
      },
    };
    t = 0;
    arrancar();
  };
  ctas.addEventListener('click', alClic);

  return {
    /** Entra cayendo desde arriba sobre "Conocer modalidades". */
    iniciar() {
      if (iniciada || reducirMovimiento()) return;
      iniciada = true;
      ctas.append(sombra, bola);
      const b = superficie(modalidades, 0.1);
      if (pausada) {
        // con la animación en pausa queda quietecita sobre el botón
        pos = b;
        mov = espera(0);
        t = 0;
        pintar(0);
        return;
      }
      const arriba = ctas.getBoundingClientRect().top - ctas.closest('[data-hero]').getBoundingClientRect().top;
      pos = { x: b.x, y: -arriba + 40 }; // desde lo alto de la pantalla
      bola.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, fill: 'both' });
      cola = [
        { ...salto(modalidades, 0.1, 0, 1.3), caida: true, escA: GRANDE },
        { ...salto(modalidades, 0.18, 52, 1.05), escA: GRANDE, escB: 1 },
      ];
      siguiente();
      arrancar();
    },
    pausar(valor) {
      pausada = valor;
      if (!valor) arrancar();
    },
    destruir() {
      cancelAnimationFrame(raf);
      raf = 0;
      ctas.removeEventListener('click', alClic);
      document.removeEventListener('visibilitychange', alVisibilidad);
    },
  };
}
