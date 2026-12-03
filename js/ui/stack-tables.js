/**
 * Copia el texto del encabezado de cada columna a data-l en las celdas de
 * tablas .stack, para que el CSS móvil pueda mostrarlo como etiqueta.
 */
function etiquetarCeldas() {
  for (const celda of document.querySelectorAll('.stack td:not([data-l])')) {
    let col = 0;
    let prev = celda;
    while ((prev = prev.previousElementSibling)) col += prev.colSpan;
    celda.dataset.l = celda.closest('table').rows[0].cells[col]?.textContent || '';
  }
}

export function initStackTables() {
  new MutationObserver(etiquetarCeldas).observe(document.body, { childList: true, subtree: true });
}
