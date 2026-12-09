# Meraki · Academia de Gimnasia Rítmica

Sitio de matrícula para las familias de la academia (sedes **Naranjo** y **San Ramón**). No es la página de marketing: es para quienes ya las conocen en persona o por redes. Reemplaza el link de Canva que hoy se envía por WhatsApp. Está pensado primero para el celular.

## Recorrido

| Ruta | Pantalla |
|---|---|
| `#inicio` | Portada: bienvenida tipo ojo de huracán (la cinta gira y descubre la página), la cinta queda enmarcando la información (en computadora sigue al mouse), noche estrellada y una pelotita que salta sobre los botones |
| `#sedes` | Escoger sede |
| `#sede/naranjo` | Menú de la sede: Ubicación, Modalidades, Horarios y Matricular |
| `#sede/:id/ubicacion` | Dirección, botones a Google Maps / Waze / WhatsApp y mapa a pedido |
| `#sede/:id/horarios?modalidad=competitiva` | Grupos por modalidad, filtros por edad y día, cupos |
| `#sede/:id/modalidades` · `#modalidades` | Recreativa vs Competitiva + mini test "¿No sabe cuál escoger?" |
| `#sede/:id/matricula` | Matrícula con la sede ya escogida (pasos: modalidad → edad con Kiki → grupo → correo → reglamento → sus datos → grupal (solo Competitiva) → su grupo → atleta → familia → fotos → pago). Desde Horarios (`?grupo=…&dias=…`) se salta hasta «correo» |
| `#matricula` | Matrícula completa, empezando por la sede |
| `#cupos` | Vista interna de la academia: cupos y matrículas guardadas en este navegador |
| `admin.html` | **Administración de matrículas** (con usuario y contraseña): ver, filtrar, revisar el comprobante, confirmar o anular, notas y **Descargar Excel**. Ver [`supabase/LEEME.md`](supabase/LEEME.md) |

## Dónde se cambia cada cosa

- **Textos:** `js/data/contenido.js` (todo lo marcado `TODO` está pendiente de confirmar).
- **Sedes:** `js/data/sedes.js` (dirección, enlaces de mapas).
- **Modalidades:** `js/data/modalidades.js`.
- **Grupos, horarios, precios y cupos:** `js/data/grupos.js`.
- **Precio de matrícula, conexión a Supabase (`SUPABASE`) y número de SINPE (`PAGO`):** `js/config/constants.js`.
- **Códigos para el detalle del SINPE:** `cod` de cada sede (`js/data/sedes.js`) y de cada grupo (`js/data/grupos.js`). El código queda como «SRR1 VictoriaC Matricula».
- **Preguntas del formulario y reglamento:** `js/data/contenido.js` (`formulario`); columnas del Excel en `js/services/envio.js` (`filaDeMatricula`).
- **Colores y fuentes:** `css/base/variables.css` y `css/base/typography.css`.

## Estructura

```
├── index.html
├── admin.html            # administración de matrículas (js/admin/, css/admin.css)
├── supabase/migrations/  # base de datos, reglas de acceso y almacenamiento de comprobantes
├── tools/precargas.mjs   # precarga de CSS/JS en index.html (correrlo al agregar o renombrar archivos)
├── assets/
│   ├── img/      # logos, aparatos y fotos del equipo (WebP optimizado)
│   └── fonts/    # Mont, Mont Heavy, Mont ExtraLight y Eyeful (woff2, recortadas)
├── css/
│   ├── main.css          # importa todo en orden
│   ├── base/             # variables de marca, reset, tipografía
│   ├── layout/           # barra, contenedor, hero
│   ├── components/       # botones, tarjetas, chips, opciones, horarios, ubicación…
│   └── utilities/        # animaciones (todas respetan prefers-reduced-motion)
└── js/
    ├── main.js · router.js   # rutas por #hash con transiciones entre pantallas
    ├── config/ data/ services/ state/ utils/
    ├── views/                # una vista por pantalla + steps/ de la matrícula
    ├── events/               # clics e inputs de la matrícula
    └── ui/                   # cinta animada, pelotita de los botones, revelar al hacer scroll, toques, celebración
```

Sin dependencias ni paso de compilación: HTML, CSS y JavaScript con módulos ES.

## Cómo probarlo

Hay que abrirlo desde un servidor local (los módulos ES no funcionan con `file://`):

```bash
npx serve .
```

O con la extensión **Live Server** de VS Code (clic derecho en `index.html` → *Open with Live Server*).

## Accesibilidad y movimiento

- Botones de al menos 44 px, foco visible y contraste revisado (texto blanco solo sobre morado).
- La animación de la portada se detiene sola fuera de pantalla. En computadora tiene un botón de pausa para que la cinta deje de seguir el mouse (sigue recorriendo su marco). La bienvenida sale cada vez que se carga la página (no al volver al inicio desde otra pantalla).
- Con "reducir movimiento" activado en el teléfono o la computadora, todo queda quieto.

## Notas

- **Fuentes:** Mont Heavy y Mont ExtraLight son versiones *DEMO*; las letras con tilde, ñ, ¿ ¡ se muestran con la fuente del sistema. Para usar la tipografía completa hay que comprar la licencia.
- **Datos:** horarios y precios 2026 tomados del Canva; los cupos iniciales (`ocup` en `js/data/grupos.js`) todavía son de ejemplo y a eso se le suman las matrículas reales. Las matrículas y los comprobantes se guardan en **Supabase**: ver [`supabase/LEEME.md`](supabase/LEEME.md). Si `SUPABASE` queda vacío, solo se guardan en el navegador (`localStorage`).
- `recursos_meraki/` contiene los originales de marca (pesados); el sitio solo usa `assets/`.
