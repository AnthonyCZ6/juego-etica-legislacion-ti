/*
 * Reglas de las investigaciones ocultas (js/datos/investigaciones1.js a investigaciones4.js): qué pistas se pueden encontrar
 * en cada lugar, cuándo una investigación está en curso y cómo se califica al cerrarla.
 * Funciones puras (sin DOM) sobre los datos y sobre estado.investigaciones; el motor (js/motor.js)
 * las usa para sus transiciones y las pruebas están en tests/investigacion.test.js.
 */
/* global JUEGO */
JUEGO.investigacion = (function (config) {
  'use strict';

  const reglas = config.investigaciones;

  /**
   * @typedef {{ objeto?: string, persona?: string }} Lugar
   * @typedef {{ pistas: string[], errores: number, acusaciones: string[], resultado: string|null, omitida?: boolean }} Progreso
   */

  /** @type {Progreso} */
  const SIN_EMPEZAR = Object.freeze({ pistas: Object.freeze([]), errores: 0, acusaciones: Object.freeze([]), resultado: null });

  /** Progreso de una investigación (las que aún no se descubren no tienen entrada en el estado). */
  function progresoDe(progresos, id) {
    return (progresos && progresos[id]) || SIN_EMPEZAR;
  }

  function descubierta(progreso) {
    return progreso.pistas.length > 0;
  }

  /** Descubierta y sin cerrar: la partida no termina mientras haya alguna. */
  function enCurso(progreso) {
    return descubierta(progreso) && !progreso.resultado;
  }

  function buscarPista(investigacion, id) {
    return investigacion.pistas.find(function (p) { return p.id === id; }) || null;
  }

  /** Una pista aparece cuando ya se encontró al menos una de las que requiere (o si no requiere ninguna). */
  function cumpleRequisitos(pista, encontradas) {
    return !pista.requiere || pista.requiere.some(function (id) { return encontradas.includes(id); });
  }

  function estaEn(pista, lugar) {
    if (lugar.objeto) return pista.donde.objeto === lugar.objeto;
    return Boolean(lugar.persona) && pista.donde.persona === lugar.persona;
  }

  /**
   * Pistas que se pueden encontrar ahora en un lugar: de investigaciones sin cerrar, aún no encontradas
   * y con sus requisitos cumplidos.
   * @param {object[]} investigaciones
   * @param {Record<string, Progreso>} progresos
   * @param {Lugar} lugar
   * @returns {Array<{ investigacion: object, pista: object }>}
   */
  function pistasDisponibles(investigaciones, progresos, lugar) {
    return investigaciones.flatMap(function (investigacion) {
      const progreso = progresoDe(progresos, investigacion.id);
      if (progreso.resultado) return [];
      return investigacion.pistas
        .filter(function (p) { return estaEn(p, lugar) && !progreso.pistas.includes(p.id) && cumpleRequisitos(p, progreso.pistas); })
        .map(function (p) { return { investigacion: investigacion, pista: p }; });
    });
  }

  /** Objetos de la oficina con algo por descubrir ahora (la oficina lo deja ver sin decir qué es). */
  function objetosConPistas(investigaciones, progresos) {
    const ids = new Set();
    investigaciones.forEach(function (investigacion) {
      const progreso = progresoDe(progresos, investigacion.id);
      if (progreso.resultado) return;
      investigacion.pistas.forEach(function (p) {
        if (p.donde.objeto && !progreso.pistas.includes(p.id) && cumpleRequisitos(p, progreso.pistas)) ids.add(p.donde.objeto);
      });
    });
    return Array.from(ids);
  }

  function pistasInvasivas(investigacion, progreso) {
    return progreso.pistas.filter(function (id) { return buscarPista(investigacion, id).invasiva; });
  }

  /** Si una pista desmiente la afirmación (las invasivas nunca cuentan como prueba). */
  function refuta(investigacion, afirmacion, pistaId) {
    const pista = buscarPista(investigacion, pistaId);
    return Boolean(pista) && !pista.invasiva && afirmacion.refuta.includes(pistaId);
  }

  /**
   * Retroalimentación de una prueba que no desmiente la excusa en curso: qué se presentó, por qué no
   * sirve (si era algo privado, por qué no vale como prueba) y qué haría falta demostrar.
   * @returns {{ presentada: string, motivo: string, ayuda: string }}
   */
  function explicarError(investigacion, afirmacion, pistaId) {
    const pista = buscarPista(investigacion, pistaId);
    return {
      presentada: pista ? pista.titulo : pistaId,
      motivo: pista && pista.invasiva ? reglas.explicaciones.invasiva : reglas.explicaciones.error,
      ayuda: afirmacion.ayuda || reglas.explicaciones.ayuda,
    };
  }

  /** Lo que responde alguien acusado sin razón. */
  function coartada(investigacion, personaId) {
    return (investigacion.coartadas && investigacion.coartadas[personaId]) || reglas.respuestas.coartada;
  }

  /** Si con este número de errores la confrontación fracasa. */
  function agotaErrores(errores) {
    return errores > reglas.erroresPermitidos;
  }

  /**
   * Factores que pesaron en el cierre.
   * @param {{ resuelta: boolean, aceptoPropuesta?: boolean, motivo?: 'fallida'|'archivada' }} cierre
   * @returns {string[]}  resuelta | fallida | archivada y, además, invasiva, acusacion, errores, propuesta
   */
  function motivos(investigacion, progreso, cierre) {
    const lista = [cierre.resuelta ? 'resuelta' : (cierre.motivo || 'fallida')];
    if (pistasInvasivas(investigacion, progreso).length > 0) lista.push('invasiva');
    if (progreso.acusaciones.length > 0) lista.push('acusacion');
    if (progreso.errores >= reglas.erroresParaParcial) lista.push('errores');
    if (cierre.aceptoPropuesta) lista.push('propuesta');
    return lista;
  }

  /**
   * Ética: resuelta con pruebas legítimas, sin acusar a inocentes ni ceder a la propuesta.
   * Parcial: resuelta, pero revisando algo privado, acusando sin pruebas o con varios errores.
   * Riesgosa: sin resolver (fracasó o se archivó) o resuelta aceptando la propuesta.
   */
  function calificar(investigacion, progreso, cierre) {
    const factores = motivos(investigacion, progreso, cierre);
    if (!cierre.resuelta || factores.includes('propuesta')) return 'riesgosa';
    if (factores.some(function (m) { return m === 'invasiva' || m === 'acusacion' || m === 'errores'; })) return 'parcial';
    return 'etica';
  }

  /**
   * Fundamentos que se aprenden al cerrar: los de la investigación, el que explica qué tipo de falta
   * fue (si la investigación lo dice) y los de las faltas que cometió la persona jugadora al investigar.
   */
  function fundamentosDe(investigacion, progreso) {
    const extra = [];
    if (investigacion.falta) extra.push(reglas.fundamentoFalta);
    if (pistasInvasivas(investigacion, progreso).length > 0) extra.push(reglas.fundamentoInvasiva);
    if (progreso.acusaciones.length > 0) extra.push(reglas.fundamentoAcusacion);
    return investigacion.fundamentos.concat(extra);
  }

  return Object.freeze({
    SIN_EMPEZAR: SIN_EMPEZAR,
    progresoDe: progresoDe,
    descubierta: descubierta,
    enCurso: enCurso,
    buscarPista: buscarPista,
    cumpleRequisitos: cumpleRequisitos,
    pistasDisponibles: pistasDisponibles,
    objetosConPistas: objetosConPistas,
    pistasInvasivas: pistasInvasivas,
    refuta: refuta,
    explicarError: explicarError,
    coartada: coartada,
    agotaErrores: agotaErrores,
    motivos: motivos,
    calificar: calificar,
    fundamentosDe: fundamentosDe,
  });
})(JUEGO.config);
