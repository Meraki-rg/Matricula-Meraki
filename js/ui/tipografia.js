/*
 * Las letras de títulos (Mont Heavy, Mont ExtraLight y Eyeful) son versiones DEMO: no traen tildes,
 * ¿ ni ¡, y esas letras salían con la letra del sistema (se notaba el cambio de tipografía).
 * Mientras no se compre la licencia, en todo lo que va con esas letras:
 *   - se quitan el ¿ y el ¡ de adelante,
 *   - las vocales con tilde (y la ü) se escriben sin tilde,
 *   - la raya (– —) pasa a guion, los puntos suspensivos (…) a tres puntos y las comillas « » a "".
 * La ñ se deja (sin ella cambiarían palabras como "año").
 * Todo lo demás (textos normales, formularios) queda con su ortografía completa.
 * TODO: con la licencia completa, quitar initTipografia() de main.js (y los unicode-range de typography.css).
 */

const LETRAS_DEMO = /^\s*["']?(Mont Heavy|Mont Light|Eyeful)\b/;
const RARAS = /[¿¡áéíóúÁÉÍÓÚüÜ–—…«»]/;
const CAMBIOS = {
  á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u', Á: 'A', É: 'E', Í: 'I', Ó: 'O', Ú: 'U', ü: 'u', Ü: 'U',
  '–': '-', '—': '-', '…': '...', '«': '"', '»': '"',
};
const SALTAR = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'SELECT', 'OPTION', 'TITLE']);

/** El texto como se escribe en las letras DEMO. */
export const sinTildes = (t) => t.replace(/[¿¡]\s?/g, '').replace(/[áéíóúÁÉÍÓÚüÜ–—…«»]/g, (c) => CAMBIOS[c]);

function arreglar(nodo) {
  const p = nodo.parentElement;
  if (!p || SALTAR.has(p.tagName) || !RARAS.test(nodo.data)) return;
  if (!LETRAS_DEMO.test(getComputedStyle(p).fontFamily)) return;
  const nuevo = sinTildes(nodo.data);
  if (nuevo !== nodo.data) nodo.data = nuevo;
}

function recorrer(raiz) {
  if (raiz.nodeType === Node.TEXT_NODE) { arreglar(raiz); return; }
  if (raiz.nodeType !== Node.ELEMENT_NODE || SALTAR.has(raiz.tagName)) return;
  const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) arreglar(n);
}

export function initTipografia() {
  recorrer(document.body);
  // todo lo que se pinta después (cada pantalla, las hojas, los pasos de la matrícula)
  let pendientes = new Set();
  let agendado = false;
  const obs = new MutationObserver((cambios) => {
    for (const c of cambios) {
      if (c.type === 'characterData') pendientes.add(c.target);
      else c.addedNodes.forEach((n) => pendientes.add(n));
    }
    if (agendado) return;
    agendado = true;
    queueMicrotask(() => {
      const lote = pendientes;
      pendientes = new Set();
      agendado = false;
      lote.forEach((n) => { if (n.isConnected) recorrer(n); });
    });
  });
  obs.observe(document.body, { childList: true, subtree: true, characterData: true });
}
