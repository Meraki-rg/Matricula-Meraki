# Matrícula de gimnasia

Prototipo de página web para que una academia de gimnasia con dos sedes reciba matrículas en línea. La idea es reemplazar el link de Canva que hoy se envía por WhatsApp.

## Cómo funciona

La página está pensada para usarse en el celular y lleva a los padres por cinco pasos:

1. **Sede:** se escoge entre Sede 1 y Sede 2.
2. **Edad:** con la fecha de nacimiento se calcula la edad y solo se muestran los grupos de ese rango.
3. **Grupo:** cada grupo muestra su horario, la mensualidad y los cupos disponibles. Los grupos llenos aparecen bloqueados.
4. **Datos:** información del alumno y del encargado, contacto de emergencia, condiciones de salud y aceptación del reglamento.
5. **Confirmación:** resumen con el total a pagar, un código de matrícula y un mensaje listo para copiar y enviar por WhatsApp.

Además incluye una vista **Cupos (academia)** con los espacios ocupados y libres de cada grupo y la lista de matrículas registradas.

## Estructura

```
├── index.html              # Solo el marcado; carga css/main.css y js/main.js
├── css/
│   ├── main.css            # Punto de entrada: importa todo en orden
│   ├── base/               # Variables (colores, fuentes), reset, tipografía
│   ├── layout/             # Encabezado y contenedor principal
│   ├── components/         # Stepper, opciones, formularios, botones, tablas…
│   └── utilities/          # Animaciones y clases auxiliares
└── js/
    ├── main.js             # Punto de entrada
    ├── router.js           # Decide qué vista mostrar según el #hash
    ├── config/             # Constantes (precio de matrícula, pasos, clave de storage)
    ├── data/               # Datos de sedes y grupos
    ├── services/           # Lógica de negocio (cupos) y persistencia (localStorage)
    ├── state/              # Estado del asistente
    ├── utils/              # Formato de moneda, escape de HTML, fechas
    ├── views/              # Plantillas HTML: componentes, cupos y cada paso (steps/)
    ├── events/             # Manejadores de clics e inputs
    └── ui/                 # Comportamientos de interfaz (tablas apilables en móvil)
```

## Cómo probarlo

Usa módulos ES (`type="module"`), así que hay que abrirlo desde un servidor local (el navegador bloquea módulos con `file://`). Cualquiera de estas opciones sirve:

```bash
npx serve .
# o
python -m http.server 8000
```

O con la extensión **Live Server** de VS Code.

## Estado

Es una versión de demostración: los grupos, horarios y precios son de ejemplo, y las matrículas solo se guardan en el navegador (`localStorage`). Lo siguiente sería conectarla a una base de datos (por ejemplo, Supabase) y cargar la información real de la academia.
