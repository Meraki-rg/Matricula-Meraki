// ─────────────────────────────────────────────────────────────────────────────
// TEXTOS DEL SITIO
// Todo lo que dice "TODO" es texto de relleno: reemplácelo por el texto real.
// Los datos de sedes, grupos y modalidades están en sedes.js, grupos.js y modalidades.js.
//
// Nota tipográfica: los títulos usan Mont Heavy DEMO, que NO trae tildes ni ñ.
// Mientras no tengan la licencia completa, esas letras salen en la letra gruesa del
// sistema. Con la licencia basta reemplazar assets/fonts/mont-heavy.woff2.
// ─────────────────────────────────────────────────────────────────────────────

export const CONTENIDO = {
  contacto: {
    // WhatsApp de la academia (del Canva), con código de país y sin espacios.
    whatsapp: '50672796033',
    // TODO: enlace real de Instagram.
    instagram: 'https://www.instagram.com/',
    // TODO: enlace real de Facebook (o déjelo vacío para ocultarlo).
    facebook: '',
  },

  inicio: {
    saludo: 'hola!', // Eyeful DEMO: sin tildes ni ¡¿
    titulo: '¡Los esperamos para empezar esta aventura gimnástica!',
    texto: 'Muchas gracias por su interés en nuestra academia. Aquí encuentra la información de cada sede y modalidad para escoger la que mejor se adapte a sus necesidades.',
    ctaPrincipal: 'Escoger sede',
    ctaSecundario: 'Conocer modalidades',
    pistaMouse: 'Mueva el mouse: la cinta le sigue',
  },

  sedes: {
    kicker: 'Paso 1',
    titulo: 'Escoja su sede',
    texto: 'Tenemos dos sedes. Toque la suya para ver ubicación, modalidades, horarios y matrícula.',
    textoHorarios: 'Toque su sede para ver los horarios de esta modalidad.',
  },

  menuSede: {
    kicker: 'Meraki, sede',
    texto: '¿Qué quiere ver?', // TODO
    cambiar: 'Cambiar sede',
    ubicacion: { titulo: 'Ubicación', texto: 'Dirección, mapa y cómo llegar' },
    modalidades: { titulo: 'Modalidades', texto: 'Recreativa o competitiva' },
    horarios: { titulo: 'Horarios', texto: 'Días, horas y mensualidades' },
    matricular: { titulo: 'Matricular', texto: 'En menos de 3 minutos' },
  },

  ubicacion: {
    titulo: 'Cómo llegar',
    maps: 'Abrir en Google Maps',
    waze: 'Abrir en Waze',
    verMapa: 'Mostrar mapa aquí',
    foto: 'Foto de la sede pendiente', // TODO: foto de la fachada o del salón
    whatsapp: 'Escribir por WhatsApp',
  },

  horarios: {
    titulo: 'Horarios',
    texto: 'Escoja la modalidad y, si quiere, filtre por edad o por día.',
    textoSolo: 'Filtre por edad o por día, si quiere.',
    todas: 'Ver todas las modalidades',
    vacio: 'No hay grupos con esos filtros. Pruebe con otra edad u otro día.',
    nivel: 'Nivel asignado por la entrenadora',
    niveles: 'Todas inician en el Nivel 1',
  },

  modalidades: {
    titulo: 'Modalidades',
    texto: '«Creemos en el talento de cada atleta, y ofrecemos el camino ideal para desarrollarlo.»',
    // "Elige tu camino": los dos botones redondos de arriba (lo de cada modalidad está en modalidades.js)
    historia: {
      titulo: 'Elige tu camino',
      texto: 'Toque una modalidad para conocerla.',
      // la hoja de cada modalidad (como el Canva de la academia)
      gimnasia: 'Gimnasia rítmica',
      tarjetas: {
        objetivos: 'Objetivos',
        compromiso: 'Compromiso y responsabilidad',
        inversion: 'Inversión',
        actividades: 'Actividades que participan',
        perfil: 'Perfil ideal',
      },
      cierre: 'Para ver los horarios de esta modalidad',
      verHorarios: 'Ver horarios',
      cierreSinSede: 'Primero escoja su sede y le mostramos solo estos horarios.',
    },
    quiz: {
      titulo: '¿No sabe cuál escoger?',
      texto: 'Responda 3 preguntas rápidas y le sugerimos una.',
      preguntas: [
        { texto: '¿Qué buscan?', opciones: [['Divertirse y aprender', 'recreativa'], ['Entrenar para competir', 'competitiva']] },
        { texto: '¿Cuánto tiempo pueden dedicarle?', opciones: [['1 hora por semana', 'recreativa'], ['Varias horas y competencias', 'competitiva']] },
        { texto: '¿Tiene experiencia en gimnasia?', opciones: [['Todavía no', 'recreativa'], ['Sí, ya entrena', 'competitiva']] },
      ],
      resultado: 'Le sugerimos la modalidad',
    },
  },

  matricula: {
    nota: 'Horarios y precios 2026. Por ahora las matrículas de prueba solo se guardan en este navegador.',
  },

  precios: {
    iva: 'Los precios no incluyen I.V.A.',
  },
};
