/*
 * Economía de la oficina: monedas por decisión, mejoras y daños de cada oficina, prestigio y
 * nivel de los clientes que llegan. Funciones puras (sin DOM) sobre partes del estado del juego;
 * el motor (js/motor.js) las usa y las pruebas están en tests/economia.test.js.
 */
/* global JUEGO */
JUEGO.economia = (function (config) {
  'use strict';

  const reglas = config.economia;

  /**
   * @typedef {{ nivel: number, dano: number }} Oficina
   * @typedef {Record<string, Oficina>} Oficinas  id de zona → estado de esa oficina
   */

  /** @returns {Oficinas} */
  function oficinasIniciales() {
    return Object.fromEntries(reglas.oficinas.map(function (id) { return [id, { nivel: 0, dano: 0 }]; }));
  }

  function esMejorable(oficinas, id) {
    return reglas.oficinas.includes(id) && Boolean(oficinas[id]);
  }

  function exigirMejorable(oficinas, id) {
    if (!esMejorable(oficinas, id)) throw new Error('La oficina "' + id + '" no se puede mejorar');
  }

  /** Copia las oficinas con los cambios de una sola. */
  function cambiar(oficinas, id, cambios) {
    const copia = Object.assign({}, oficinas);
    copia[id] = Object.assign({}, oficinas[id], cambios);
    return copia;
  }

  /** Suma de los niveles de mejora menos los daños, sin bajar de 0. */
  function prestigio(oficinas) {
    const total = Object.values(oficinas).reduce(function (suma, o) { return suma + o.nivel - o.dano; }, 0);
    return Math.max(0, total);
  }

  /** Nivel (1 a 3) de los clientes que atrae la oficina según su prestigio. */
  function nivelClientes(oficinas) {
    const puntos = prestigio(oficinas);
    return reglas.prestigioPorNivelCliente.reduce(function (nivel, minimo, i) {
      return puntos >= minimo ? i + 1 : nivel;
    }, 1);
  }

  /** Monedas que gana una decisión: los clientes pagan según su nivel; las consecuencias no pagan. */
  function recompensa(caso, calificacion) {
    if (!calificacion) return 0;
    if (caso.canal === 'cliente') return reglas.pagoClientes[caso.nivel][calificacion];
    return reglas.monedasPorCalificacion[calificacion];
  }

  /** Costo del siguiente nivel de una oficina, o null si ya está en el máximo. */
  function costoMejora(oficinas, id) {
    exigirMejorable(oficinas, id);
    const nivel = oficinas[id].nivel;
    return nivel >= reglas.nivelMaximo ? null : reglas.costoMejora[nivel];
  }

  function mejorar(oficinas, id) {
    exigirMejorable(oficinas, id);
    if (oficinas[id].nivel >= reglas.nivelMaximo) throw new Error('La oficina "' + id + '" ya está en el nivel máximo');
    return cambiar(oficinas, id, { nivel: oficinas[id].nivel + 1 });
  }

  /** Una mala decisión deja huella en la oficina donde ocurrió (si es una oficina mejorable). */
  function danar(oficinas, id) {
    if (!esMejorable(oficinas, id)) return oficinas;
    return cambiar(oficinas, id, { dano: Math.min(reglas.danoMaximo, oficinas[id].dano + 1) });
  }

  function reparar(oficinas, id) {
    exigirMejorable(oficinas, id);
    if (oficinas[id].dano === 0) throw new Error('La oficina "' + id + '" no tiene daños');
    return cambiar(oficinas, id, { dano: oficinas[id].dano - 1 });
  }

  /**
   * El mejor cliente sin atender que permite el nivel de la oficina: primero los de su nivel, luego
   * los de niveles más bajos. Nunca llega uno de nivel superior (para eso hay que mejorar las oficinas).
   * Devuelve null si no queda ninguno disponible.
   */
  function elegirCliente(clientes, nivel, atendidos) {
    const disponibles = clientes.filter(function (c) { return !atendidos.includes(c.id) && c.nivel <= nivel; });
    if (disponibles.length === 0) return null;
    return disponibles.slice().sort(function (a, b) { return b.nivel - a.nivel; })[0];
  }

  return Object.freeze({
    oficinasIniciales: oficinasIniciales,
    prestigio: prestigio,
    nivelClientes: nivelClientes,
    recompensa: recompensa,
    costoMejora: costoMejora,
    mejorar: mejorar,
    danar: danar,
    reparar: reparar,
    elegirCliente: elegirCliente,
  });
})(JUEGO.config);
