/*
 * Reglas de las reuniones con clientes (js/datos/clientes.js): el cliente pide cosas una por una y la
 * persona jugadora responde con un fundamento de su expediente legal. Funciones puras (sin DOM);
 * el motor (js/motor.js) las usa para sus transiciones y las pruebas están en tests/negociacion.test.js.
 */
/* global JUEGO */
JUEGO.negociacion = (function (config) {
  'use strict';

  const reglas = config.negociaciones;

  function unir(lista, nuevos) {
    return nuevos.reduce(function (acumulado, id) {
      return acumulado.includes(id) ? acumulado : acumulado.concat([id]);
    }, lista.slice());
  }

  /**
   * Fundamentos con los que se puede responder: los del expediente, los que desmienten cada petición
   * (para que siempre se pueda negociar bien) y algunos distractores del caso.
   * @param {object} caso
   * @param {string[]} vistos  fundamentos que la persona jugadora ya conoce
   * @returns {string[]}
   */
  function argumentos(caso, vistos) {
    const necesarios = caso.peticiones.reduce(function (lista, p) { return unir(lista, p.refuta); }, []);
    return unir(unir(vistos.slice(), necesarios), caso.distractores || []);
  }

  /** Si un fundamento responde a la petición en curso. */
  function convence(caso, paso, fundamentoId) {
    const peticion = caso.peticiones[paso];
    return Boolean(peticion) && peticion.refuta.includes(fundamentoId);
  }

  /**
   * Retroalimentación de un argumento que no convence: qué fundamento se presentó, por qué no sirve y
   * qué idea responde de verdad a la petición en curso.
   * @param {{ titulo: string, referencia: string }} fundamento  el que se presentó
   * @returns {{ presentado: string, motivo: string, ayuda: string }}
   */
  function explicarError(caso, paso, fundamento) {
    const peticion = caso.peticiones[paso] || {};
    return {
      presentado: fundamento.referencia + ' · ' + fundamento.titulo,
      motivo: reglas.explicaciones.error,
      ayuda: peticion.ayuda || reglas.explicaciones.ayuda,
    };
  }

  /** Si con este número de argumentos fallidos el cliente se va. */
  function agotaErrores(errores) {
    return errores > reglas.erroresPermitidos;
  }

  /**
   * Ética: se respondieron todas las peticiones con pocos errores. Parcial: con varios errores, o el
   * cliente se fue sin contrato (no se hizo daño, pero no se supo explicar por qué). Riesgosa: se aceptó
   * lo que pedía.
   * @param {{ acepto?: boolean, abandono?: boolean }} cierre
   */
  function calificar(errores, cierre) {
    if (cierre.acepto) return 'riesgosa';
    if (cierre.abandono || errores >= reglas.erroresParaParcial) return 'parcial';
    return 'etica';
  }

  /** Fundamentos que se aprenden al cerrar la reunión, según cómo terminó. */
  function fundamentosDe(caso, calificacion) {
    return caso.resultados[calificacion].fundamentos;
  }

  return Object.freeze({
    argumentos: argumentos,
    convence: convence,
    explicarError: explicarError,
    agotaErrores: agotaErrores,
    calificar: calificar,
    fundamentosDe: fundamentosDe,
  });
})(JUEGO.config);
