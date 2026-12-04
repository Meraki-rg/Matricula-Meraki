import { conMouse, reducirMovimiento } from './movimiento.js';

/*
 * La cinta del hero, dibujada como una banda de satín de ancho constante (como una cinta real:
 * lisa y recta, sin ondas), con un brillo que se desliza a lo largo de la tela.
 *
 * La cinta es el rastro de su "cabeza" (donde está la varilla): siempre mide lo mismo y nunca
 * aparece ni desaparece de golpe.
 *
 * Tres modos:
 *  - intro: un solo trazo continuo con inicio, desarrollo y final. La cinta entra desde fuera de
 *    la pantalla girando en remolino hacia el centro (el centro gira más rápido, como el agua),
 *    se calma, y vuelve a abrirse en espiral: al abrirse descubre la página que tapaba el velo
 *    morado y termina acomodándose como marco de la información.
 *  - marco: la cinta rodea la tarjeta de información y la recorre despacio (en celular, siempre).
 *  - raton: en computadora la cinta es la estela del mouse; si el mouse se queda quieto, vuelve
 *    a enmarcar.
 * Con movimiento reducido o en pausa, la cinta queda quieta como marco.
 */

const N = 110; // puntos de la cinta
const VEL_MARCO = 55; // px/s recorriendo el marco (con calma)
// remolino de la intro
const T_ENTRA = 4; // s: de fuera de la pantalla al centro (con calma, para que se luzca)
const T_ABRE = 2; // s: del centro hasta el marco
const K_ENTRA = 0.2; // qué tan cerradas son las vueltas al entrar (espiral logarítmica)
const K_ABRE = 0.28; // y al abrirse

/** Recorre puntos con curvas cuadráticas por los puntos medios. */
function curva(p, inicio) {
  let d = `${inicio} ${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
  for (let i = 1; i < p.length - 1; i++) {
    const mx = (p[i][0] + p[i + 1][0]) / 2;
    const my = (p[i][1] + p[i + 1][1]) / 2;
    d += ` Q${p[i][0].toFixed(1)} ${p[i][1].toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)}`;
  }
  const u = p.at(-1);
  return `${d} L${u[0].toFixed(1)} ${u[1].toFixed(1)}`;
}

export function crearCinta(hero, { intro = false, alTerminarIntro } = {}) {
  const svg = hero.querySelector('.hero-cinta');
  const cuerpo = svg.querySelector('.cinta');
  const brillo = svg.querySelector('.cinta-brillo');
  const grad = svg.querySelector('linearGradient');
  const varilla = svg.querySelector('.varilla');
  const velo = hero.querySelector('.hero-velo');
  const veloForma = velo?.querySelector('.velo-forma');
  const veloBorde = velo?.querySelector('.velo-borde');
  const veloTul = velo?.querySelector('.velo-tul');
  const veloGrad = velo?.querySelector('#gradVelo');
  const caja = hero.querySelector('.hero-texto');

  let w = 1;
  let h = 1;
  let grosor = 12;
  let escGrosor = intro ? 1.6 : 1; // un poco más ancha durante la bienvenida
  let largo = 600;
  let largoMeta = 600;
  let caida = 0; // la cola cae un poquito por su peso (estela del mouse)
  let caidaMeta = 0;
  let reloj = 0;
  let raf = 0;
  let antes = 0;
  let enPantalla = true;
  let pausada = false;
  let dormida = false; // en pausa y ya quieta en el marco: no hace falta animar
  let modo = intro ? 'intro' : 'marco';
  const cab = { x: 0, y: 0, vx: 0, vy: 0 };
  let rastro = []; // recorrido de la cabeza, de la cola a la cabeza
  let raton = { x: 0, y: 0 };
  let ratonHasta = 0;
  let dibujados = []; // últimos puntos dibujados (para los destellos sobre la cinta)

  // marco alrededor de la tarjeta
  let M = { x: 0, y: 0, w: 1, h: 1, r: 0 };
  let P = 1;
  let s = 0;
  let velMarco = VEL_MARCO;
  let enLinea = true;
  let impulso = 0;
  let enMarco = Infinity; // px recorridos sobre el marco desde que se enganchó (para saber si ya está toda puesta)

  // intro
  let ti = 0;
  // siempre el mismo recorrido: entra por arriba, desde fuera de la pantalla, girando en sentido horario
  // (el mismo sentido en que después recorre el marco, así se acomoda sin dar la vuelta)
  const ang0 = -Math.PI / 2;
  let R1 = 500; // radio de entrada (fuera de la pantalla)
  let R0 = 30; // radio más cerrado del remolino
  let R2 = 300; // radio final: las esquinas del marco


  function medir() {
    const r = hero.getBoundingClientRect();
    w = Math.max(1, r.width);
    h = Math.max(1, r.height);
    const vb = `0 0 ${w.toFixed(0)} ${h.toFixed(0)}`;
    svg.setAttribute('viewBox', vb);
    velo?.setAttribute('viewBox', vb);
    if (veloGrad) {
      veloGrad.setAttribute('cx', (w / 2).toFixed(0));
      veloGrad.setAttribute('cy', (h * 0.45).toFixed(0));
      veloGrad.setAttribute('r', (Math.max(w, h) * 0.75).toFixed(0));
    }
    grosor = Math.max(10, Math.min(15, Math.min(w, h) * 0.028));

    const c = caja.getBoundingClientRect();
    const pad = grosor * 0.8 + 7;
    M = { x: c.left - r.left - pad, y: c.top - r.top - pad, w: c.width + pad * 2, h: c.height + pad * 2 };
    M.r = Math.min(30 + pad, M.w / 2, M.h / 2);
    P = 2 * (M.w - 2 * M.r) + 2 * (M.h - 2 * M.r) + 2 * Math.PI * M.r;
    if (modo === 'marco' || modo === 'intro') largoMeta = P * 0.8;

    if (modo === 'intro' && ti === 0) {
      R1 = Math.max(w, h) / 2 + 120;
      R0 = Math.max(22, Math.min(w, h) * 0.07);
      const mx = M.x + M.w / 2 - w / 2;
      const my = M.y + M.h / 2 - h / 2;
      R2 = Math.hypot(M.w / 2 + Math.abs(mx), M.h / 2 + Math.abs(my));
    }
  }

  /** Punto del marco (rectángulo redondeado) a la distancia sv, en sentido horario. */
  function marco(sv) {
    const { x, y, r } = M;
    const a = M.w - 2 * r;
    const b = M.h - 2 * r;
    const q = (Math.PI * r) / 2;
    let d = ((sv % P) + P) % P;
    if (d < a) return [x + r + d, y];
    d -= a;
    if (d < q) { const t = d / r; return [x + M.w - r + r * Math.sin(t), y + r - r * Math.cos(t)]; }
    d -= q;
    if (d < b) return [x + M.w, y + r + d];
    d -= b;
    if (d < q) { const t = d / r; return [x + M.w - r + r * Math.cos(t), y + M.h - r + r * Math.sin(t)]; }
    d -= q;
    if (d < a) return [x + M.w - r - d, y + M.h];
    d -= a;
    if (d < q) { const t = d / r; return [x + r - r * Math.sin(t), y + M.h - r + r * Math.cos(t)]; }
    d -= q;
    if (d < b) return [x, y + M.h - r - d];
    d -= b;
    const t = d / r;
    return [x + r - r * Math.cos(t), y + r - r * Math.sin(t)];
  }

  function cercano() {
    let mejor = 0;
    let dMin = Infinity;
    for (let i = 0; i < 240; i++) {
      const sv = (i / 240) * P;
      const [mx, my] = marco(sv);
      const d = (mx - cab.x) ** 2 + (my - cab.y) ** 2;
      if (d < dMin) { dMin = d; mejor = sv; }
    }
    return mejor;
  }

  /** Cinta ya puesta como marco (al volver al inicio, en pausa o sin movimiento). */
  function armarMarco() {
    modo = 'marco';
    largo = largoMeta = P * 0.8;
    velMarco = VEL_MARCO;
    enLinea = true;
    escGrosor = 1;
    caida = caidaMeta = 0;
    rastro = [];
    for (let d = 0; d <= largo; d += 4) {
      const [px, py] = marco(s - largo + d);
      rastro.push({ x: px, y: py });
    }
    const [hx, hy] = marco(s);
    Object.assign(cab, { x: hx, y: hy, vx: 0, vy: 0 });
  }

  /** Desde donde esté, la cabeza vuela al marco y se engancha (el rastro sigue igual: sin cortes). */
  function irAlMarco(vueltaRapida) {
    modo = 'marco';
    s = cercano();
    enLinea = false;
    impulso = vueltaRapida;
    largoMeta = P * 0.8;
    caidaMeta = 0;
  }

  // ── intro: remolino ──
  /**
   * Lleva la espiral (redonda) a la pantalla: el centro queda redondo y las vueltas de afuera se
   * aprietan hacia los bordes, así en un celular vertical el remolino se ve entero desde el inicio.
   */
  const apretar = (r, c) => (r <= c ? r : c + (r - c) * 0.35);
  const lugar = (r, th) => [w / 2 + apretar(r, w / 2) * Math.cos(th), h / 2 + apretar(r, h / 2) * Math.sin(th)];

  // espirales logarítmicas: de fuera de la pantalla hasta el centro (R0) y de vuelta hacia afuera
  const cE = Math.sqrt(1 + K_ENTRA ** 2) / K_ENTRA;
  const cA = Math.sqrt(1 + K_ABRE ** 2) / K_ABRE;
  const fiFin = () => Math.log(R1 / R0) / K_ENTRA;

  /** Punto de la espiral de entrada a la distancia d recorrida (desde fuera hacia el centro). */
  function entrada(d) {
    const r = Math.max(R0, R1 - d / cE);
    const fi = Math.log(R1 / r) / K_ENTRA;
    return [...lugar(r, ang0 + fi), r, fi];
  }

  /** Punto de la espiral que se abre, a la distancia d recorrida desde el centro. */
  function salida(d) {
    const r = R0 + d / cA;
    const psi = Math.log(r / R0) / K_ABRE;
    return [...lugar(r, ang0 + fiFin() + psi), r, ang0 + fiFin() + psi];
  }

  const largoEntrada = () => (R1 - R0) * cE;
  const largoSalida = () => (R2 - R0) * cA;

  /** Distancia recorrida por la cabeza en el tiempo t: entra parejo, se calma en el centro y se abre acelerando. */
  function recorrido(t) {
    if (t <= T_ENTRA) return { fase: 1, d: largoEntrada() * (1 - (1 - t / T_ENTRA) ** 1.6) };
    const p = Math.min(1, (t - T_ENTRA) / T_ABRE);
    return { fase: 2, d: largoSalida() * p ** 1.6, fin: p >= 1 };
  }

  /** Distancia sobre el marco del punto que está en la dirección th vista desde el centro. */
  function marcoEnAngulo(th) {
    let mejor = 0;
    let dMin = Infinity;
    for (let i = 0; i < 360; i++) {
      const sv = (i / 360) * P;
      const [mx, my] = marco(sv);
      let d = Math.atan2(my - h / 2, mx - w / 2) - th;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      if (Math.abs(d) < dMin) { dMin = Math.abs(d); mejor = sv; }
    }
    return mejor;
  }

  /** Posición de la cabeza en la intro; al final de la espiral se va fundiendo con el marco. */
  const puntoIntro = (t) => {
    const { fase, d } = recorrido(t);
    if (fase === 1) return entrada(d);
    const [x, y, r, th] = salida(d);
    const p = Math.min(1, (t - T_ENTRA) / T_ABRE);
    const u = Math.min(1, Math.max(0, (p - 0.3) / 0.7));
    const mezcla = u * u * (3 - 2 * u);
    if (mezcla <= 0) return [x, y, r];
    const sv = marcoEnAngulo(th);
    const [mx, my] = marco(sv);
    return [x + (mx - x) * mezcla, y + (my - y) * mezcla, r, sv];
  };

  /** Antes de empezar, la cinta entera está fuera de la pantalla, sobre la misma espiral. */
  function armarIntro() {
    largo = largoMeta = P * 0.8;
    rastro = [];
    const c = Math.sqrt(1 + K_ENTRA ** 2) / K_ENTRA;
    for (let d = -largo * 1.05; d <= 0; d += 4) {
      const r = R1 - d / c;
      const fi = Math.log(R1 / r) / K_ENTRA;
      const [x, y] = lugar(r, ang0 + fi);
      rastro.push({ x, y });
    }
    const [x, y] = entrada(0);
    Object.assign(cab, { x, y });
  }

  /**
   * El velo morado se recoge parejo alrededor del centro, con margen de sobra por fuera de la
   * varilla: la cinta pasa primero (sobre el morado) y la página se abre detrás. La orilla ondula
   * como slime morado. Por fuera lleva un margen de tul (morado translúcido) y ambos un hilo perla.
   * Cuando la cinta ya llegó al centro, lo que queda se recoge hasta desaparecer.
   */
  function recogerVelo(t) {
    if (!veloForma) return;
    const base = Math.min(w, h);
    let r = R0;
    let esc = 1;
    if (t <= T_ENTRA) r = entrada(recorrido(t).d)[2];
    else {
      const q = Math.min(1, Math.max(0, (t - T_ENTRA - 0.2) / 0.75)); // primero llega la cinta, luego se va
      esc = 1 - q * q * (3 - 2 * q);
    }
    const rc = (r * 1.45 + base * 0.1) * esc; // velo
    // el tul se va recogiendo y desvaneciendo a medida que la cinta llega al centro
    const k = t <= T_ENTRA ? Math.min(1, Math.max(0, (r - R0) / (base * 0.55))) : 0;
    const rt = rc * (1 + 0.12 * k) + base * 0.05 * k; // tul
    if (rt < 0.5) {
      veloForma.setAttribute('d', '');
      veloTul.setAttribute('d', '');
      veloBorde.setAttribute('d', '');
      return;
    }
    // silueta de slime: ondas suaves que se mueven alrededor de la orilla
    const forma = (rr, amp, fase) => {
      const pts = [];
      const n = 140;
      for (let i = 0; i <= n + 1; i++) {
        const th = (i / n) * Math.PI * 2;
        const onda = 0.55 * Math.sin(3 * th + 1.3 * t + fase) + 0.3 * Math.sin(5 * th - 2.1 * t + 1 + fase) + 0.15 * Math.sin(9 * th + 3.2 * t + 2 + fase);
        pts.push(lugar(rr * (1 + amp * onda), th));
      }
      return `${curva(pts, 'M')} Z`;
    };
    const velo = forma(rc, 0.075, 0);
    veloForma.setAttribute('d', velo);
    if (k > 0.02) {
      const tul = forma(rt, 0.09, 1.7);
      veloTul.setAttribute('d', tul);
      veloTul.style.opacity = (0.45 * k).toFixed(3);
      veloBorde.setAttribute('d', `${velo} ${tul}`);
    } else {
      veloTul.setAttribute('d', '');
      veloBorde.setAttribute('d', velo);
    }
  }




  function pasoIntro(dt) {
    const t0 = ti;
    ti += dt;
    // pasos intermedios cada pocos px para que las vueltas del centro salgan redondas
    const [ax, ay] = puntoIntro(t0);
    const [bx, by] = puntoIntro(ti);
    const pasos = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / 3));
    for (let i = 1; i <= pasos; i++) {
      const [x, y] = puntoIntro(t0 + ((ti - t0) * i) / pasos);
      rastro.push({ x, y });
    }
    cab.vx = (bx - cab.x) / Math.max(dt, 0.001);
    cab.vy = (by - cab.y) / Math.max(dt, 0.001);
    cab.x = bx;
    cab.y = by;
    registrar();

    // la cinta va recogiendo el velo: al llegar al centro la página ya está destapada
    const { fin } = recorrido(ti);
    recogerVelo(ti);
    if (fin) {
      // ya está sobre el marco: sigue de largo por él, sin vuelos ni latigazos
      modo = 'marco';
      s = puntoIntro(ti)[3] ?? cercano();
      enLinea = true;
      enMarco = 0;
      velMarco = Math.min(700, Math.hypot(cab.vx, cab.vy));
      largoMeta = P * 0.8;
      alTerminarIntro?.();
    }
    return muestrear();
  }

  // ── marco ──
  function pasoMarco(dt) {
    if (enLinea) {
      // pegada al marco: la cabeza va exactamente sobre el recorrido (con puntos intermedios en las curvas)
      if (pausada) {
        // en pausa: termina de acomodarse (toda la cinta sobre el marco) y frena suavecito justo ahí
        const falta = Math.max(0, largo * 1.02 - enMarco);
        const meta = Math.min(320, Math.sqrt(2 * 260 * falta));
        velMarco += (meta - velMarco) * Math.min(1, dt * 4);
        if (falta <= 0 && velMarco < 1.5) dormida = true;
      } else {
        // mientras parte de la cinta siga fuera del marco va a paso medio; ya toda puesta, se calma
        const falta = Math.max(0, largo * 1.02 - enMarco);
        const meta = falta > 0 ? Math.max(VEL_MARCO, Math.min(560, Math.sqrt(2 * 220 * falta) + VEL_MARCO)) : VEL_MARCO;
        velMarco += (meta - velMarco) * Math.min(1, dt * 2.2);
      }
      enMarco += velMarco * dt;
      const s0 = s;
      s += velMarco * dt;
      for (let d = s0 + 5; d < s; d += 5) {
        const [ix, iy] = marco(d);
        rastro.push({ x: ix, y: iy });
      }
      const [mx, my] = marco(s);
      cab.x = mx;
      cab.y = my;
    } else {
      // vuela hacia un punto del marco y al llegar se engancha
      const [mx, my] = marco(s);
      const pasos = 4;
      for (let i = 0; i < pasos; i++) {
        const h2 = dt / pasos;
        cab.vx += ((mx - cab.x) * 120 - cab.vx * 18) * h2;
        cab.vy += ((my - cab.y) * 120 - cab.vy * 18) * h2;
        cab.x += cab.vx * h2;
        cab.y += cab.vy * h2;
        rastro.push({ x: cab.x, y: cab.y });
      }
      if (Math.hypot(mx - cab.x, my - cab.y) < 30) {
        enLinea = true;
        enMarco = 0;
        velMarco = Math.max(velMarco, impulso);
      }
    }
    registrar();
    return muestrear();
  }

  // ── ratón: estela del mouse ──
  function pasoRaton(dt) {
    if (performance.now() > ratonHasta) {
      irAlMarco(380);
      return pasoMarco(dt);
    }
    // la varilla sigue al mouse con un resorte suave; pasos chicos para una estela redondita
    const pasos = 4;
    for (let i = 0; i < pasos; i++) {
      const h2 = dt / pasos;
      cab.vx += ((raton.x - cab.x) * 85 - cab.vx * 12) * h2;
      cab.vy += ((raton.y - cab.y) * 85 - cab.vy * 12) * h2;
      cab.x += cab.vx * h2;
      cab.y += cab.vy * h2;
      rastro.push({ x: cab.x, y: cab.y });
    }
    registrar();
    return muestrear();
  }

  function registrar() {
    const u = rastro.at(-1);
    if (!u || Math.hypot(cab.x - u.x, cab.y - u.y) >= 0.6) rastro.push({ x: cab.x, y: cab.y });
    let acum = 0;
    for (let i = rastro.length - 1; i > 0; i--) {
      acum += Math.hypot(rastro[i].x - rastro[i - 1].x, rastro[i].y - rastro[i - 1].y);
      if (acum > largo * 1.05) {
        rastro = rastro.slice(i - 1);
        break;
      }
    }
  }

  /** Puntos equidistantes a lo largo del rastro, desde la cabeza hacia la cola. */
  function muestrear() {
    const pts = [];
    if (rastro.length < 2) return pts;
    const paso = largo / (N - 1);
    let i = rastro.length - 1;
    let px = rastro[i].x;
    let py = rastro[i].y;
    pts.push([px, py]);
    i--;
    let falta = paso;
    while (i >= 0 && pts.length < N) {
      const bx = rastro[i].x;
      const by = rastro[i].y;
      const d = Math.hypot(bx - px, by - py);
      if (d >= falta && d > 0) {
        const f = falta / d;
        px += (bx - px) * f;
        py += (by - py) * f;
        pts.push([px, py]);
        falta = paso;
      } else {
        falta -= d;
        px = bx;
        py = by;
        i--;
      }
    }
    // la cola cae un poquito por su peso (solo en la estela del mouse)
    if (caida > 0.001) {
      const peso = Math.min(w, h) * 0.12 * caida;
      for (let k = 1; k < pts.length; k++) pts[k][1] += peso * (k / (N - 1)) ** 2;
    }
    return pts;
  }

  const normal = (p, k) => {
    const a = p[Math.max(0, k - 1)];
    const b = p[Math.min(p.length - 1, k + 1)];
    const tx = b[0] - a[0];
    const ty = b[1] - a[1];
    const l = Math.hypot(tx, ty) || 1;
    return [-ty / l, tx / l];
  };

  /** Banda de satín de ancho constante; el brillo se desliza por la tela como la luz. */
  function dibujar(c) {
    dibujados = c;
    const n = c.length;
    if (n < 4) {
      cuerpo.setAttribute('d', '');
      brillo.setAttribute('d', '');
      varilla.setAttribute('opacity', '0');
      return;
    }
    const a = (grosor * escGrosor) / 2;
    const izq = [];
    const der = [];
    const bi = [];
    const bd = [];
    for (let k = 0; k < n; k++) {
      const [nx, ny] = normal(c, k);
      // las puntas se afinan apenas, como la tela al final de la cinta
      const ak = a * Math.min(1, 0.55 + (n - 1 - k) * 0.12);
      izq.push([c[k][0] + nx * ak, c[k][1] + ny * ak]);
      der.push([c[k][0] - nx * ak, c[k][1] - ny * ak]);
      const centro = ak * 0.4 * Math.sin(k * 0.03 - reloj * 1.4);
      const ancho = ak * 0.22;
      bi.push([c[k][0] + nx * (centro + ancho), c[k][1] + ny * (centro + ancho)]);
      bd.push([c[k][0] + nx * (centro - ancho), c[k][1] + ny * (centro - ancho)]);
    }
    cuerpo.setAttribute('d', `${curva(izq, 'M')} ${curva(der.reverse(), 'L')} Z`);
    brillo.setAttribute('d', `${curva(bi, 'M')} ${curva(bd.reverse(), 'L')} Z`);

    const cola = c.at(-1);
    grad.setAttribute('x1', c[0][0].toFixed(1));
    grad.setAttribute('y1', c[0][1].toFixed(1));
    grad.setAttribute('x2', cola[0].toFixed(1));
    grad.setAttribute('y2', cola[1].toFixed(1));

    // varilla: sale de la cabeza en la dirección contraria a la cinta
    const [hx, hy] = c[0];
    const [qx, qy] = c[Math.min(5, n - 1)];
    const l = Math.hypot(hx - qx, hy - qy) || 1;
    const lv = Math.max(30, Math.min(62, Math.min(w, h) * 0.085));
    varilla.setAttribute('x1', hx.toFixed(1));
    varilla.setAttribute('y1', hy.toFixed(1));
    varilla.setAttribute('x2', (hx + ((hx - qx) / l) * lv).toFixed(1));
    varilla.setAttribute('y2', (hy + ((hy - qy) / l) * lv).toFixed(1));
    varilla.setAttribute('opacity', '1');
  }

  const activa = () => enPantalla && !dormida && !document.hidden && !reducirMovimiento();

  function cuadro(ahora) {
    raf = 0;
    const dt = Math.max(0, Math.min(0.05, (ahora - antes) / 1000 || 0.016)); // el primer cuadro puede venir "antes"
    antes = ahora;
    reloj += dt;
    largo += (largoMeta - largo) * Math.min(1, dt * 1.6);
    caida += (caidaMeta - caida) * Math.min(1, dt * 2.5);
    if (modo !== 'intro') escGrosor += (1 - escGrosor) * Math.min(1, dt * 1.5);
    let pts;
    if (modo === 'intro') pts = pasoIntro(dt);
    else if (modo === 'raton') pts = pasoRaton(dt);
    else pts = pasoMarco(dt);
    dibujar(pts);
    if (activa()) raf = requestAnimationFrame(cuadro);
  }

  function arrancar() {
    if (raf || !activa()) return;
    antes = performance.now();
    raf = requestAnimationFrame(cuadro);
  }

  /** Sin animación: la intro se salta y la cinta queda dibujada como marco. */
  function quieta() {
    if (modo === 'intro') alTerminarIntro?.();
    reloj = 0;
    armarMarco();
    dibujar(muestrear());
  }

  // ── interacción (solo computadora: en celular la cinta enmarca) ──
  const alMover = (e) => {
    if (e.pointerType !== 'mouse' || modo === 'intro' || pausada || !conMouse()) return;
    const r = hero.getBoundingClientRect();
    raton = { x: e.clientX - r.left, y: e.clientY - r.top };
    ratonHasta = performance.now() + 1300;
    if (modo !== 'raton') {
      modo = 'raton';
      largoMeta = Math.min(w, h) * 1.4;
      caidaMeta = 0.6;
    }
    arrancar();
  };
  const alSalir = () => { ratonHasta = 0; };
  const alVisibilidad = () => arrancar();

  hero.addEventListener('pointermove', alMover, { passive: true });
  hero.addEventListener('pointerleave', alSalir);
  document.addEventListener('visibilitychange', alVisibilidad);

  const io = new IntersectionObserver(([e]) => {
    enPantalla = e.isIntersecting;
    arrancar();
  });
  io.observe(hero);

  const ro = new ResizeObserver(() => {
    medir();
    if (!activa() && modo !== 'intro') quieta();
  });
  ro.observe(hero);
  ro.observe(caja);

  medir();
  if (modo === 'intro') armarIntro();
  else armarMarco();
  if (reducirMovimiento()) quieta();
  else {
    dibujar(muestrear());
    arrancar();
  }

  return {
    /** Un punto al azar sobre la cinta, en fracciones del hero (para los destellos de la cinta). */
    puntoCinta() {
      const dentro = dibujados.filter(([x, y]) => x > 8 && y > 8 && x < w - 8 && y < h - 8);
      if (!dentro.length) return null;
      const [x, y] = dentro[Math.floor(Math.random() * dentro.length)];
      return { x: x / w, y: y / h };
    },
    /** Pausa la cinta: si está siguiendo al mouse, vuelve volando a su marco, se acomoda y se queda quieta. */
    pausar(valor) {
      pausada = valor;
      dormida = false;
      if (valor && modo === 'raton') irAlMarco(0);
      arrancar();
    },
    destruir() {
      cancelAnimationFrame(raf);
      raf = 0;
      io.disconnect();
      ro.disconnect();
      hero.removeEventListener('pointermove', alMover);
      hero.removeEventListener('pointerleave', alSalir);
      document.removeEventListener('visibilitychange', alVisibilidad);
    },
  };
}
