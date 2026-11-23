/*
 * Configuración general del juego: espacio de nombres, indicadores,
 * calificaciones, unidades del temario y finales.
 * Se carga primero desde index.html; el resto de los scripts usa JUEGO.
 */
// eslint-disable-next-line no-var
var JUEGO = { actos: [] };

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
    etica: { puntaje: 1, icono: '✅', decision: 'Decisión ética y legal', dictamen: 'Dictamen impecable' },
    parcial: { puntaje: 0.5, icono: '⚠️', decision: 'Decisión parcial', dictamen: 'Dictamen con errores' },
    riesgosa: { puntaje: 0, icono: '❌', decision: 'Decisión riesgosa', dictamen: 'Dictamen incorrecto' },
  },

  /** Al cerrar cada acto: finanzas += (confianza - referencia) / divisor. */
  ingresosPorConfianza: { referencia: 50, divisor: 2 },

  /** Al reintentar un acto tras una crisis, los indicadores por debajo de este valor suben hasta él. */
  umbralRescate: 30,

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
