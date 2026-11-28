/*
 * Caminante: posición en casillas con avance animado de una casilla a la siguiente.
 * Lo usan la persona jugadora (js/ui/mundo.js) y el resto de los personajes (js/ui/personajes.js).
 * Es estado del ciclo de animación: estas funciones lo actualizan en su lugar, cuadro por cuadro.
 */
/* global JUEGO */
JUEGO.caminante = (function (oficina) {
  'use strict';

  const T = oficina.TAM;

  /** @returns {{ x: number, y: number, desdeX: number, desdeY: number, avance: number, dir: string, velocidad: number,
   *   ruta: Array<[number, number]>, alLlegar: Function|null, areaDestino: Array|null, dirFinal: string|null, pasos: number }} */
  function crear(x, y, dir, velocidad) {
    return { x: x, y: y, desdeX: x, desdeY: y, avance: 1, dir: dir, velocidad: velocidad, ruta: [], alLlegar: null, areaDestino: null, dirFinal: null, pasos: 0 };
  }

  function enMovimiento(c) { return c.avance < 1; }

  /** Posición en píxeles de pixel art, interpolada durante el paso. */
  function posicionPx(c) {
    return {
      x: (c.desdeX + (c.x - c.desdeX) * c.avance) * T,
      y: (c.desdeY + (c.y - c.desdeY) * c.avance) * T,
    };
  }

  function iniciarPaso(c, x, y) {
    c.dir = oficina.direccionHacia([c.x, c.y], [x, y]);
    c.desdeX = c.x;
    c.desdeY = c.y;
    c.x = x;
    c.y = y;
    c.avance = 0;
    c.pasos += 1;
  }

  function avanzarPaso(c, dt) {
    c.avance = Math.min(1, c.avance + dt * c.velocidad);
  }

  /** Coloca al caminante en una casilla, quieto y sin ruta. */
  function colocar(c, x, y, dir) {
    c.x = x;
    c.y = y;
    c.desdeX = x;
    c.desdeY = y;
    c.avance = 1;
    c.ruta = [];
    c.alLlegar = null;
    c.areaDestino = null;
    c.dirFinal = null;
    if (dir) c.dir = dir;
  }

  /** Cuadro de animación: piernas alternadas en la primera mitad de cada paso. */
  function cuadroDe(c) {
    if (!enMovimiento(c) || c.avance > 0.5) return 0;
    return c.pasos % 2 ? 1 : 2;
  }

  return Object.freeze({
    crear: crear,
    enMovimiento: enMovimiento,
    posicionPx: posicionPx,
    iniciarPaso: iniciarPaso,
    avanzarPaso: avanzarPaso,
    colocar: colocar,
    cuadroDe: cuadroDe,
  });
})(JUEGO.oficina);
