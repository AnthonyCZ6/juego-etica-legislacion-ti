/*
 * "Carga" de la oficina: cada zona empieza oculta bajo una retícula oscura y, cuando la persona
 * jugadora se acerca, aparece con una onda de casillas que parte de la puerta por la que entra.
 * Se dibuja encima del mundo en píxeles de pixel art (el lienzo ya tiene aplicada la cámara).
 */
/* global JUEGO */
JUEGO.niebla = (function (oficina, zonas) {
  'use strict';

  const T = oficina.TAM;
  const ALCANCE = 3; // casillas: qué tan cerca hay que estar de una zona para que cargue
  const RETRASO_POR_CASILLA = 0.035; // segundos entre una casilla y la siguiente en la onda
  const FUNDIDO = 0.35; // segundos que tarda cada casilla en aparecer
  const VACIO = '#0f181c'; // también en css/mundo.css (--mundo-vacio)
  const RETICULA = 'rgba(134, 192, 203, 0.09)';
  const BRILLO_RGB = '134, 192, 203';
  const BRILLO_MAXIMO = 0.45;
  const VECINOS_8 = [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]];

  function limitar(valor) {
    return Math.min(1, Math.max(0, valor));
  }

  function crear() {
    const reveladas = new Map(); // índice de zona → { t0, origen }

    /**
     * Revela las zonas al alcance de una casilla.
     * @returns {string[]} nombres de las zonas recién reveladas, de la más cercana a la más lejana
     */
    function revelar(x, y, t, sinAnimacion) {
      return zonas.zonasAlAlcance(x, y, ALCANCE)
        .filter(function (z) { return !reveladas.has(z.zona); })
        .map(function (z) {
          reveladas.set(z.zona, { t0: sinAnimacion ? -Infinity : t, origen: z.origen });
          return zonas.ZONAS[z.zona].nombre;
        });
    }

    /** Si la zona de una casilla ya cargó (los muros no tienen zona: cuentan como cargados). */
    function revelada(x, y) {
      const zona = zonas.zonaDe(x, y);
      return zona === -1 || reveladas.has(zona);
    }

    /** Qué tanto tapa la niebla una casilla con zona: 1 = oculta, 0 = a la vista. */
    function coberturaDeZona(zona, x, y, t) {
      const revelado = reveladas.get(zona);
      if (!revelado) return 1;
      const distancia = Math.abs(x - revelado.origen[0]) + Math.abs(y - revelado.origen[1]);
      return limitar(1 - (t - revelado.t0 - distancia * RETRASO_POR_CASILLA) / FUNDIDO);
    }

    /** Los muros se ven en cuanto se ve cualquiera de las casillas que los rodean. */
    function cobertura(x, y, t) {
      if (x < 0 || y < 0 || x >= oficina.ANCHO || y >= oficina.ALTO) return 1;
      const zona = zonas.zonaDe(x, y);
      if (zona !== -1) return coberturaDeZona(zona, x, y, t);
      return VECINOS_8.reduce(function (minima, d) {
        const vecina = zonas.zonaDe(x + d[0], y + d[1]);
        return vecina === -1 ? minima : Math.min(minima, coberturaDeZona(vecina, x + d[0], y + d[1], t));
      }, 1);
    }

    function dibujarCasilla(ctx, px, py, tapa) {
      ctx.globalAlpha = tapa;
      ctx.fillStyle = VACIO;
      ctx.fillRect(px, py, T, T);
      ctx.fillStyle = RETICULA;
      ctx.fillRect(px, py, T, 1);
      ctx.fillRect(px, py, 1, T);
      ctx.globalAlpha = 1;
      if (tapa < 1) { // el frente de la onda brilla mientras la casilla aparece
        ctx.fillStyle = 'rgba(' + BRILLO_RGB + ', ' + (Math.sin(Math.PI * tapa) * BRILLO_MAXIMO).toFixed(3) + ')';
        ctx.fillRect(px, py, T, T);
      }
    }

    /**
     * Tapa las casillas que aún no cargan dentro del rango visible (incluye lo que queda fuera del mapa).
     * @param {{ x0: number, y0: number, x1: number, y1: number }} rango  casillas visibles
     */
    function dibujar(ctx, rango, t) {
      for (let y = rango.y0; y <= rango.y1; y += 1) {
        for (let x = rango.x0; x <= rango.x1; x += 1) {
          const tapa = cobertura(x, y, t);
          if (tapa > 0) dibujarCasilla(ctx, x * T, y * T, tapa);
        }
      }
    }

    /** Vuelve a ocultar todo menos lo que se ve desde una casilla (sin animación). */
    function reiniciar(x, y) {
      reveladas.clear();
      revelar(x, y, 0, true);
    }

    return Object.freeze({ revelar: revelar, revelada: revelada, cobertura: cobertura, dibujar: dibujar, reiniciar: reiniciar });
  }

  return Object.freeze({ crear: crear, VACIO: VACIO });
})(JUEGO.oficina, JUEGO.zonas);
