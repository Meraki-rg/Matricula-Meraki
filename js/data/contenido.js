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
    texto: 'Muchas gracias por su interés en nuestra academia. Para guiarle por el camino correcto, cuéntenos:',
    pregunta: '¿Ya forma parte de la familia Meraki?',
    ctaPrincipal: 'Ya soy parte del equipo', // → escoger modalidad → escoger sede → sus horarios
    ctaSecundario: 'Es mi primera vez', // → conocer las modalidades → escoger sede → menú de la sede
    pistaMouse: 'Mueva el mouse: la cinta le sigue',
  },

  // El recorrido que se muestra arriba de cada pantalla, según lo que se contestó en el inicio
  // (los enlaces de cada paso se arman en components.js, con la modalidad que escogió)
  guia: {
    nombre: 'Su recorrido',
    nuevo: [['modalidades', 'Conocer'], ['elegida', 'Elegir'], ['sedes', 'Sede'], ['edad', 'Edad'], ['dia', 'Día'], ['horarios', 'Horario'], ['matricula', 'Matrícula']],
    equipo: [['elegida', 'Modalidad'], ['sedes', 'Sede'], ['edad', 'Edad'], ['dia', 'Día'], ['horarios', 'Horario'], ['matricula', 'Matrícula']],
  },

  // "¡Excelente elección!": la página que confirma la modalidad escogida
  elegida: {
    kicker: 'Su modalidad',
    titulo: '¡Excelente elección!',
    texto: 'Ya guardamos su modalidad. Ahora le ayudamos a encontrar su lugar y su horario.',
    tiempo: 'Tiempo',
    ideal: 'Ideal para',
    actividades: 'Actividades',
    guardada: 'Guardada en este dispositivo',
    sigueKicker: 'Su siguiente paso',
    sigueTitulo: 'Vamos a encontrar su espacio',
    paso1: 'Escoja la sede que le quede mejor',
    paso2: 'Vea los horarios de {horarios} y escoja el suyo',
    paso3: 'Matricule en menos de 3 minutos',
    boton: 'Escoger mi sede',
    cambiar: '¿Lo pensó mejor? Ver {otra}',
    cambiarEquipo: 'Escoger otra modalidad',
    // quien ya es parte de Meraki: sin festejo, directo al grano
    tituloEquipo: '¡Perfecto!',
    textoEquipo: 'Escoja su sede y le mostramos sus horarios.',
    // abajo, solo la primera vez
    esperaKicker: 'Lo que le espera',
    esperaTitulo: 'Así se vive {modalidad}',
    consultaTitulo: '¿Le ayudamos a decidir?',
    consultaBoton: '¿Le ayudamos a decidir?', // el botón que despliega la tarjeta naranja
    // quien ya es parte de Meraki: escoge su modalidad antes de ir a la sede
    escogerKicker: '¡Qué gusto verle de nuevo!',
    escogerTitulo: '¿Cuál es su modalidad?',
    escogerTexto: 'Escójala y, con su sede, le llevamos directo a sus horarios.',
    actual: 'La que escogió antes',
    consultaTexto: 'Repase las dos modalidades antes de escoger.',
    consultar: 'Consultar modalidades',
  },

  // el botón de arriba a la derecha: lleva al menú de la sede (o a escoger sede si todavía no tiene)
  barra: { menu: 'Menú', desbloqueo: '¡Desbloqueó el menú!', desbloqueoTexto: 'Desde aquí puede ver las modalidades, la ubicación y los horarios de su sede.', desbloqueoSeguir: 'Toque la pantalla para continuar', aria: 'Ir al menú de la sede {sede}', ariaSinSede: 'Escoger sede' },

  sedes: {
    kicker: 'Meraki',
    titulo: 'Escoja su sede',
    texto: 'Tenemos dos sedes. Toque la suya para ver ubicación, modalidades, horarios y matrícula.',
    textoHorarios: 'Toque su sede y le mostramos los horarios de {horarios}.',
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
    verMapaTexto: 'Con la ruta desde donde usted está hasta la sede',
    buscando: 'Buscando dónde está…',
    sinUbicacion: 'No pudimos ver dónde está: le mostramos la sede en el mapa.',
    conRuta: 'La ruta desde donde está usted hasta la sede.',
    foto: 'Foto de la sede pendiente', // TODO: foto de la fachada o del salón
    whatsapp: 'Escribir por WhatsApp',
  },

  // después de la sede: la edad, su confirmación y el día (los títulos van en la letra DEMO: sin tildes)
  edadDia: {
    edadTitulo: 'Escoja la edad',
    edadTexto: 'Toque la edad de su atleta y le mostramos los grupos que son para ella.',
    todas: 'Ver todas las edades',
    desliza: 'Deslice para ver las demás edades',
    okTitulo: '¡Perfecto!',
    okTexto: 'Ya guardamos la edad. Ahora escojamos el día.',
    okGrupos: 'Hay {n} de {modalidad} para {edad} en la sede de {sede}.',
    okDias: 'Días con clase esta semana',
    okSigue: 'Su semana de clases',
    okBoton: 'Escoger el día',
    okCambiar: 'Cambiar la edad',
    okGuardada: 'Guardada en esta visita',
    diaTitulo: 'Su semana de clases',
    diaTexto: 'Toque el día que mejor le acomoda.',
    todasEdades: 'Todas las edades',
    estaSemana: 'Esta semana',
    hoy: 'Hoy',
    sinClases: 'Sin clases este día',
    cualquiera: 'Cualquier día me sirve',
  },

  horarios: {
    titulo: 'Horarios',
    texto: 'Escoja la modalidad y, si quiere, filtre por edad o por día.',
    textoSolo: 'Filtre por edad o por día, si quiere.',
    todas: 'Ver todas las modalidades',
    edadTitulo: 'Escoja la edad', // en la letra de títulos (sin tildes ni ¿)
    edadTodas: 'Todas las edades',
    diaTitulo: '¿Qué día le queda mejor?',
    busqueda: 'Su búsqueda',
    edad: 'Edad',
    dia: 'Día',
    diaCualquiera: 'Cualquier día',
    quitar: 'Quitar',
    hoy: 'Hoy',
    sinClases: 'Sin clases',
    verDia: 'Ver',
    queDias: '¿Qué días viene?',
    opcional: 'opcional',
    estaSemana: 'Esta semana',
    conClase: 'Días con clase',
    // el menú de abajo (con una modalidad escogida): para ver lo demás de la sede
    menu: 'Más de la sede',
    menuTitulo: 'Sede {sede}',
    menuModalidades: ['Modalidades', 'Recreativa y competitiva'],
    menuUbicacion: ['Ubicación', 'Mapa y cómo llegar'],
    menuTodos: ['Todos los horarios', 'De las dos modalidades'],
    cerrar: 'Cerrar',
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
      // al final de la página: el siguiente paso del recorrido
      siguiente: 'Toque la modalidad que más le guste y, al final de su ficha, escójala como la suya.',
      siguienteElegida: 'Ya escogió {modalidad}. ¡Sigamos con la sede!', // si ya había escogido una
      siguienteBoton: 'Escoger sede',
      // la hoja de cada modalidad (como el Canva de la academia)
      gimnasia: 'Gimnasia rítmica',
      tarjetas: {
        objetivos: 'Objetivos',
        compromiso: 'Compromiso y responsabilidad',
        inversion: 'Inversión',
        actividades: 'Actividades que participan',
        perfil: 'Perfil ideal',
      },
      cierre: 'Descubra los horarios que tenemos para esta modalidad', // con sede
      verHorarios: 'Ver horarios', // con sede: va directo a los horarios de esta modalidad en esa sede
      // si ya escogió modalidad (el texto va en Eyeful: sin tildes)
      cierreEsLaSuya: '¡Esta es su modalidad!',
      cierreCambiar: '¿Prefiere esta modalidad? Puede cambiarse cuando quiera',
      seguirMatricula: 'Seguir con la matrícula',
      seguirSede: 'Seguir: escoger sede',
      cambiarA: 'Cambiarme a {modalidad}',
      verOtra: 'Ver', // a la par de "Ver sedes": "Ver Competitiva" o "Ver Recreativa"
      quedarme: '¡Me quedo con {modalidad}!', // sin sede: la escoge como su modalidad (y sigue a escoger la sede)
      cierreSinSede: '¿Es la suya? Escoja esta modalidad y le ayudamos con el siguiente paso', // va en Eyeful: sin tildes // sin sede, antes de "¡Me quedo con…!"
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
    nota: 'Horarios y precios 2026.',
    notaSinHoja: 'Horarios y precios 2026. Por ahora las matrículas de prueba solo se guardan en este navegador.',
  },

  // Las preguntas de la matrícula (las mismas del formulario de Google de San Ramón 2025).
  // TODO: confirmar si Naranjo usa el mismo reglamento y la misma hoja de aceptación.
  formulario: {
    atleta: { titulo: 'La atleta', texto: 'Los datos de la niña o el niño que se matricula. Los campos con * son obligatorios.' },
    familia: { titulo: 'La familia', texto: 'Al menos una persona con nombre y teléfono. Los campos con * son obligatorios.' },
    reglamento: {
      titulo: 'Reglamento',
      texto: 'Antes de terminar, lea con atención el reglamento interno de la academia.',
      leer: 'Leer el reglamento',
      enlace: 'https://drive.google.com/file/d/1QRCVPi8EP5gcq4lVfNtdDy7sas7WQXQ2/view?usp=sharing',
      pregunta: 'He leído y comprendido el reglamento y con seguridad puedo indicar que:',
      compromisos: [
        'Tengo claras las fechas estipuladas para el pago de la mensualidad.',
        'Me queda claro que los días feriados no hay clase, y las fechas de salida y entrada de vacaciones.',
        'Soy consciente de cómo debe ir la atleta a sus clases y qué debe llevar.',
        'Me comprometo a llevar a la atleta a tiempo y sin falta a sus entrenamientos.',
        'Leí y comprendí el reglamento y el código ético, y sé que si los incumplimos no podremos asistir más a la academia.',
        'Me comprometo a llevar la hoja de aceptación firmada a la academia en un plazo no mayor a 15 días después de iniciar los entrenamientos.',
      ],
      todos: 'Marcar todos',
      grupal: '¿Desea que la atleta sea tomada en cuenta para la modalidad grupal? (solo indica el interés, no asegura su participación)',
      fotosTitulo: 'Autorización para publicar imágenes de la atleta',
      fotosTexto: 'La academia solicita su consentimiento para publicar fotos o videos de la atleta en entrenamientos, competencias y otras actividades, con fines publicitarios, informativos o pedagógicos, en sus redes sociales.',
    },
    hojaAceptacion: 'https://drive.google.com/file/d/1c3oN9e_59XB8EGEaKVfg2rmiedVro8EN/view?usp=sharing',
    hojaAceptacionTexto: 'Descargar la hoja de aceptación',
    enviando: 'Enviando…',
    noEnviada: 'No pudimos enviar la matrícula a la academia (revise el internet). Envíe el mensaje por WhatsApp para que no se pierda.',
  },

  precios: {
    iva: 'Los precios no incluyen I.V.A.',
  },
};
