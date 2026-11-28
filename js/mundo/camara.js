/*
 * Cámara del mundo 2D: qué zoom usar, qué parte de la oficina encuadrar y cómo seguir a la
 * persona jugadora con suavidad. Todo en píxeles de pixel art; funciones puras (sin DOM),
 * probadas con Node en tests/camara.test.js.
 */
/* global JUEGO */
JUEGO.camara = (function (congelar) {
  'use strict';

  /** Casillas visibles, aproximadamente, en el lado más corto de la pantalla. */
  const CASILLAS_LADO_CORTO = 10;
  /** Rapidez con la que la cámara alcanza su meta (1/s): más alto, más pegada al personaje. */
  const SUAVIDAD = 7;
  /** Distancia (en píxeles de pixel art) a la que la cámara se considera en su meta. */
  const TOLERANCIA = 0.05;

  /**
   * Píxeles del dispositivo por píxel de pixel art. Es entero para que el pixel art se vea nítido.
   * @param {number} anchoDev  ancho del lienzo en píxeles del dispositivo
   * @param {number} altoDev
   * @param {number} tam       tamaño de una casilla en píxeles de pixel art
   */
  function escalaPara(anchoDev, altoDev, tam) {
    return Math.max(1, Math.round(Math.min(anchoDev, altoDev) / (tam * CASILLAS_LADO_CORTO)));
  }

  /**
   * Inicio de la vista en un eje para que el foco quede al centro del área libre, sin salirse del mundo.
   * Si el mundo cabe completo en el área libre, lo centra.
   * @param {number} foco    punto a seguir
   * @param {number} vista   tamaño de la vista
   * @param {number} mundo   tamaño del mundo
   * @param {number} margen  parte del final de la vista tapada por la interfaz (p. ej., la tarjeta del caso)
   */
  function encuadrar(foco, vista, mundo, margen) {
    const libre = Math.max(1, vista - (margen || 0));
    if (mundo <= libre) return (mundo - libre) / 2;
    return Math.min(Math.max(foco - libre / 2, 0), mundo - libre);
  }

  /** Acerca la cámara a su meta con un suavizado exponencial (independiente de los cuadros por segundo). */
  function seguir(actual, meta, dt) {
    const siguiente = actual + (meta - actual) * (1 - Math.exp(-SUAVIDAD * dt));
    return Math.abs(meta - siguiente) < TOLERANCIA ? meta : siguiente;
  }

  /**
   * Dónde dibujar el indicador de un punto fuera de la vista: el punto llevado al borde interior
   * de la caja y el ángulo hacia el que debe apuntar. Devuelve null si el punto ya se ve.
   * @param {{x: number, y: number}} punto
   * @param {{x: number, y: number, ancho: number, alto: number}} caja
   * @param {number} margen  separación del indicador respecto al borde
   */
  function puntoEnBorde(punto, caja, margen) {
    const minX = caja.x + margen;
    const minY = caja.y + margen;
    const maxX = caja.x + caja.ancho - margen;
    const maxY = caja.y + caja.alto - margen;
    if (punto.x >= minX && punto.x <= maxX && punto.y >= minY && punto.y <= maxY) return null;
    const x = Math.min(Math.max(punto.x, minX), maxX);
    const y = Math.min(Math.max(punto.y, minY), maxY);
    return { x: x, y: y, angulo: Math.atan2(punto.y - y, punto.x - x) };
  }

  return congelar({
    escalaPara: escalaPara,
    encuadrar: encuadrar,
    seguir: seguir,
    puntoEnBorde: puntoEnBorde,
  });
})(JUEGO.congelar);
