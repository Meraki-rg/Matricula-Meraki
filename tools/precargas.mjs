/**
 * Pone en index.html la lista de todos los archivos de la página para que el navegador los baje de
 * una sola vez, en paralelo (sin esto, los baja por niveles: main.js, luego lo que importa main.js,
 * luego lo que importan esos… y en un cel o una tablet con internet lento eso se nota).
 *
 *   - CSS: un <link rel="stylesheet"> por archivo, en el orden de css/main.css (en vez de los @import,
 *     que se descubren hasta que llega main.css).
 *   - JS: un <link rel="modulepreload"> por cada módulo que se importa desde js/main.js.
 *
 * Correrlo después de agregar, quitar o renombrar un archivo .js o .css:
 *   node tools/precargas.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, posix, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const rel = (p) => relative(raiz, p).split('\\').join('/');

// los módulos JS, siguiendo los import desde main.js
const modulos = [];
const visitar = (archivo) => {
  const r = rel(archivo);
  if (modulos.includes(r)) return;
  modulos.push(r);
  const codigo = readFileSync(archivo, 'utf8');
  for (const [, ruta] of codigo.matchAll(/^\s*(?:import|export)\s[^'"]*?from\s+['"](\.{1,2}\/[^'"]+)['"]/gm)) {
    visitar(join(dirname(archivo), ruta));
  }
};
visitar(join(raiz, 'js/main.js'));

// las hojas de estilo, en el orden de main.css
const css = [...readFileSync(join(raiz, 'css/main.css'), 'utf8').matchAll(/@import\s+url\("([^"]+)"\)/g)]
  .map(([, r]) => posix.join('css', r));

const sangria = '  ';
const bloque = [
  '<!-- precargas:inicio (lo escribe tools/precargas.mjs; no editar a mano) -->',
  ...css.map((h) => `<link rel="stylesheet" href="${h}">`),
  ...modulos.slice(1).map((m) => `<link rel="modulepreload" href="${m}">`),
  '<!-- precargas:fin -->',
].map((l) => sangria + l).join('\n');

const ruta = join(raiz, 'index.html');
let html = readFileSync(ruta, 'utf8');
const crlf = html.includes('\r\n');
html = html.replace(/\r\n/g, '\n');
const marcas = /[ \t]*<!-- precargas:inicio[\s\S]*?<!-- precargas:fin -->/;
if (marcas.test(html)) html = html.replace(marcas, bloque);
else if (html.includes('  <link rel="stylesheet" href="css/main.css">')) html = html.replace('  <link rel="stylesheet" href="css/main.css">', bloque);
else throw new Error('No encontré dónde poner las precargas en index.html');
writeFileSync(ruta, crlf ? html.replace(/\n/g, '\r\n') : html);
console.log(`Listo: ${css.length} hojas de estilo y ${modulos.length - 1} módulos.`);
