/*
 * Configuración general del juego: espacio de nombres, indicadores,
 * calificaciones, unidades del temario y finales.
 * Se carga primero desde index.html; el resto de los scripts usa JUEGO.
 */
// eslint-disable-next-line no-var
var JUEGO = { actos: [], clientes: [], investigaciones: [] };

/** Congela un objeto y todos sus objetos anidados para que el contenido sea inmutable. */
JUEGO.congelar = function congelar(objeto) {
  Object.values(objeto).forEach(function (valor) {
    if (valor && typeof valor === 'object' && !Object.isFrozen(valor)) {
      congelar(valor);
    }
  });
  return Object.freeze(objeto);
};

/** Registra un acto del juego (lo usan los archivos js/datos/actoN.js). */
JUEGO.registrarActo = function registrarActo(acto) {
  JUEGO.actos.push(JUEGO.congelar(acto));
};

/** Registra una reunión con un cliente (la usa js/datos/clientes.js). */
JUEGO.registrarCliente = function registrarCliente(caso) {
  JUEGO.clientes.push(JUEGO.congelar(caso));
};

/** Registra una investigación oculta en la oficina (la usa js/datos/investigaciones1.js y investigaciones2.js). */
JUEGO.registrarInvestigacion = function registrarInvestigacion(investigacion) {
  JUEGO.investigaciones.push(JUEGO.congelar(investigacion));
};

JUEGO.config = JUEGO.congelar({
  valorInicial: 50,
  minimo: 0,
  maximo: 100,

  indicadores: [
    {
      id: 'legalidad', nombre: 'Cumplimiento legal', icono: '⚖️',
      crisis: 'Las autoridades suspendieron las operaciones de Ajolote Labs por incumplimientos graves a la ley.',
    },
    {
      id: 'reputacion', nombre: 'Reputación', icono: '⭐',
      crisis: 'Un escándalo mediático hizo que socios, clientes y talento se alejaran de la empresa.',
    },
    {
      id: 'confianza', nombre: 'Confianza de usuarios', icono: '🤝',
      crisis: 'Las personas usuarias abandonaron la plataforma de forma masiva: ya no confían en la empresa.',
    },
    {
      id: 'finanzas', nombre: 'Finanzas', icono: '💰',
      crisis: 'La empresa se quedó sin recursos para operar.',
    },
  ],

  calificaciones: {
    etica: { puntaje: 1, icono: '✅', decision: 'Decisión ética y legal', dictamen: 'Dictamen impecable', investigacion: 'Investigación impecable', negociacion: 'Acuerdo ético y legal' },
    parcial: { puntaje: 0.5, icono: '⚠️', decision: 'Decisión parcial', dictamen: 'Dictamen con errores', investigacion: 'Investigación con fallas', negociacion: 'Acuerdo a medias' },
    riesgosa: { puntaje: 0, icono: '❌', decision: 'Decisión riesgosa', dictamen: 'Dictamen incorrecto', investigacion: 'Investigación fallida', negociacion: 'Aceptaste lo que pedía' },
  },

  /** En cada cierre de mes: finanzas += (confianza - referencia) / divisor. */
  ingresosPorConfianza: { referencia: 50, divisor: 2 },

  /** Tras una crisis, el fondo de rescate sube hasta este valor los indicadores que estén por debajo. */
  umbralRescate: 30,

  /**
   * Economía de la oficina: las buenas decisiones dan monedas; con ellas se mejoran o reparan las
   * oficinas, y el prestigio (niveles de mejora menos daños) atrae a clientes de mejor nivel.
   */
  economia: {
    /** Zonas del mapa (js/mundo/zonas.js) que se pueden mejorar y que se dañan con las malas decisiones. */
    oficinas: ['recepcion', 'juntas', 'cumplimiento', 'equipo', 'direccion', 'soporte', 'servidores'],
    monedasPorCalificacion: { etica: 30, parcial: 10, riesgosa: 0 },
    pagoClientes: {
      1: { etica: 45, parcial: 15, riesgosa: 0 },
      2: { etica: 75, parcial: 25, riesgosa: 0 },
      3: { etica: 120, parcial: 40, riesgosa: 0 },
    },
    /** Costo de pasar al nivel 1, 2 y 3. */
    costoMejora: [50, 90, 140],
    costoReparacion: 25,
    nivelMaximo: 3,
    danoMaximo: 3,
    /** Prestigio mínimo para recibir clientes de nivel 1, 2 y 3. */
    prestigioPorNivelCliente: [0, 4, 9],
    /**
     * Cada cuántos asuntos cerrados llega un cliente nuevo a la sala de juntas
     * (cuentan los casos de la empresa y las investigaciones cerradas).
     */
    casosPorCliente: 3,
    /** Cada cuántos asuntos resueltos hay un cierre de mes (ingresos según la confianza). */
    casosPorCierre: 6,
  },

  /** Fundamentos que la persona jugadora conoce desde el primer día (se presentan en la introducción). */
  fundamentosIniciales: ['modelo-decision'],

  /**
   * Reuniones con clientes: el cliente pide cosas una por una y la persona jugadora responde con un
   * fundamento de su expediente. También puede aceptar lo que pide (riesgoso).
   */
  negociaciones: {
    /** Argumentos que no convencen y se toleran; con uno más, el cliente se va sin contrato. */
    erroresPermitidos: 2,
    /** Con cuántos argumentos fallidos (o más) el acuerdo queda como parcial. */
    erroresParaParcial: 2,
    respuestas: {
      error: '—Eso no me convence. ¿Por qué tendría que cambiar lo que pedí?',
    },
    /** Retroalimentación cuando un argumento no convence (la ayuda propia de cada petición va en js/datos/clientes.js). */
    explicaciones: {
      error: 'Ese fundamento existe, pero no contesta lo que pide el cliente, así que no le da ninguna razón para cambiar de idea.',
      ayuda: 'Vuelve a leer lo que pide y busca en tu expediente el fundamento que lo contradice.',
    },
  },

  /**
   * Investigaciones ocultas: nadie las anuncia. Se descubren al revisar objetos y hablar con la gente,
   * y se resuelven confrontando a la persona responsable con la prueba que desmiente cada excusa.
   */
  investigaciones: {
    /** Pruebas equivocadas que se toleran en una confrontación; con una más, la confrontación fracasa. */
    erroresPermitidos: 2,
    /** Con cuántos errores (o más) una investigación resuelta queda como parcial. */
    erroresParaParcial: 2,
    monedas: { etica: 60, parcial: 20, riesgosa: 0 },
    efectos: {
      etica: { legalidad: 10, reputacion: 6, confianza: 8 },
      parcial: { legalidad: 2, reputacion: 1, confianza: 2 },
      riesgosa: { legalidad: -12, reputacion: -8, confianza: -10 },
    },
    /** Acusar a alguien sin pruebas: el clima laboral y la reputación lo resienten de inmediato. */
    efectosAcusacionFalsa: { reputacion: -3, confianza: -2 },
    /** Fundamento que se cita cuando se revisaron comunicaciones o pertenencias privadas. */
    fundamentoInvasiva: 'cpeum-16-comunicaciones',
    /** Fundamento que se cita cuando se acusó a alguien sin pruebas. */
    fundamentoAcusacion: 'investigacion-interna',
    /** Fundamento que explica qué tipo de falta fue (moral, ética o ley; falta, infracción o delito). */
    fundamentoFalta: 'conceptos-moral-etica-derecho',
    /** Tipos de falta: al cerrar cada investigación se explica cuál fue y por qué. */
    tiposFalta: {
      etica: { nombre: 'Falta ética', descripcion: 'Va contra principios y valores profesionales. La sanciona la propia organización, no el Estado.' },
      infraccion: { nombre: 'Infracción administrativa', descripcion: 'Viola una ley o un reglamento. La autoridad puede imponer multas u órdenes, pero no prisión.' },
      delito: { nombre: 'Delito', descripcion: 'Conducta que la ley penal castiga con prisión y multa.' },
    },
    /** Respuestas cuando la investigación no trae una propia. */
    respuestas: {
      coartada: '—¿Yo? No sé de qué me hablas. Antes de acusar a alguien, asegúrate de tener pruebas.',
      error: '—Eso no prueba nada. ¿Es todo lo que tienes?',
      invasiva: '—¿Revisaste mis cosas personales? Eso no cuenta como prueba, y no tenías derecho a hacerlo.',
    },
    /** Retroalimentación cuando una prueba no desmiente la excusa (la ayuda propia de cada excusa va en js/datos/investigacionesN.js). */
    explicaciones: {
      error: 'Esa prueba es real, pero no contradice lo que acaba de decir: su excusa sigue en pie.',
      invasiva: 'La conseguiste revisando algo privado. Las comunicaciones privadas son inviolables (art. 16 constitucional): no vale como prueba y revisarla fue otra falta.',
      ayuda: 'Vuelve a leer la excusa y busca en tu libreta algo que demuestre lo contrario.',
    },
  },

  nivelesCliente: {
    1: 'Negocio local',
    2: 'Institución',
    3: 'Cliente corporativo',
  },

  unidades: {
    I: 'Fundamentos de la ética en TIC',
    II: 'Datos personales y derecho de la propiedad',
    III: 'Delitos informáticos',
    IV: 'Aplicaciones de la ética y la legislación en TIC',
  },

  canales: {
    correo: { icono: '📧', nombre: 'Correo' },
    chat: { icono: '💬', nombre: 'Chat interno' },
    ticket: { icono: '🎫', nombre: 'Ticket' },
    llamada: { icono: '📞', nombre: 'Llamada' },
    reunion: { icono: '👥', nombre: 'Reunión' },
    alerta: { icono: '🚨', nombre: 'Alerta' },
    cliente: { icono: '💼', nombre: 'Reunión con cliente' },
  },

  categoriasFundamentos: {
    mexico: 'Constitución y leyes mexicanas',
    internacional: 'Marcos internacionales',
    etica: 'Ética y buenas prácticas profesionales',
  },

  /** Se elige el primer final cuyas condiciones se cumplan (orden de mayor a menor). */
  finales: [
    {
      id: 'referente',
      icono: '🏆',
      titulo: 'Referente de integridad',
      descripcion:
        'Ajolote Labs se vuelve un ejemplo de que la tecnología puede crecer con ética. Tus decisiones protegieron a las personas, cumplieron la ley y mantuvieron a la empresa a flote.',
      minIntegridad: 85,
      minIndicador: 40,
      maxRescates: 0,
    },
    {
      id: 'responsable',
      icono: '👍',
      titulo: 'Profesional responsable',
      descripcion:
        'Tomaste buenas decisiones en la mayoría de los casos. Hubo tropiezos, pero la empresa aprendió de ellos. Revisa en tu reporte las unidades con menor puntaje.',
      minIntegridad: 65,
      minIndicador: 0,
    },
    {
      id: 'aprendiz',
      icono: '📚',
      titulo: 'Aprendiz en riesgo',
      descripcion:
        'Varias decisiones pusieron en riesgo a las personas y a la empresa. Repasa el expediente legal y vuelve a jugar para encontrar mejores caminos.',
      minIntegridad: 40,
      minIndicador: 0,
    },
    {
      id: 'escandalo',
      icono: '📰',
      titulo: 'Escándalo corporativo',
      descripcion:
        'Ajolote Labs aparece en las noticias por violar los derechos de sus usuarios. Lo que parecía conveniente a corto plazo terminó por destruir la confianza. Vuelve a intentarlo.',
      minIntegridad: 0,
      minIndicador: 0,
    },
  ],
});
