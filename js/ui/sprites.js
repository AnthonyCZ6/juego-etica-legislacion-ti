/*
 * Pixel art de los personajes, dibujado con código (sin imágenes de terceros).
 * Cada pose es una matriz de 16 × 16 letras; cada letra es un color de la apariencia.
 * Las figuras se pintan una sola vez en lienzos pequeños con contorno y luego solo se copian.
 */
/* global JUEGO */
JUEGO.sprites = (function () {
  'use strict';

  const LADO = 16;
  const MARGEN = 1; // espacio para el contorno
  const CONTORNO = '#182024';
  const COLORES_FIJOS = { e: '#1b1f22', z: '#2a2a2e', l: '#1e2428' };

  const FRENTE = [
    '................',
    '................',
    '.....hhhhhh.....',
    '....hhhhhhhh....',
    '....hhhhhhhh....',
    '....hssssssh....',
    '....sesssses....',
    '....ssssssss....',
    '......ssss......',
    '....cccaaccc....',
    '...cccccccccc...',
    '...sccccccccs...',
    '....cccccccc....',
    '....pppppppp....',
    '....ppp..ppp....',
    '....zzz..zzz....',
  ];

  const ESPALDA = [
    '................',
    '................',
    '.....hhhhhh.....',
    '....hhhhhhhh....',
    '....hhhhhhhh....',
    '....hhhhhhhh....',
    '....hhhhhhhh....',
    '....shhhhhhs....',
    '......ssss......',
    '....cccccccc....',
    '...cccccccccc...',
    '...sccccccccs...',
    '....cccccccc....',
    '....pppppppp....',
    '....ppp..ppp....',
    '....zzz..zzz....',
  ];

  /** Perfil mirando a la derecha; la izquierda es su reflejo. */
  const PERFIL = [
    '................',
    '................',
    '.....hhhhhh.....',
    '....hhhhhhhh....',
    '....hhhhhhhh....',
    '....hhhsssss....',
    '....hhsssses....',
    '....hssssssss...',
    '......ssss......',
    '.....ccaccc.....',
    '.....cccccc.....',
    '.....ccsccc.....',
    '.....cccccc.....',
    '.....pppppp.....',
    '......pppp......',
    '......zzzzz.....',
  ];

  /* Piernas al caminar: reemplazan las últimas filas de cada pose (cuadros 1 y 2). */
  const PIERNAS = {
    frente: [
      ['....ppp..zzz....', '....zzz.........'],
      ['....zzz..ppp....', '.........zzz....'],
    ],
    perfil: [
      ['.....pp..pp.....', '....zz....zzz...'],
      ['......pppp......', '.....zz.zzz.....'],
    ],
  };

  /* Peinados y lentes: casillas [x, y] que se pintan encima de la pose base. */
  function rango(desde, hasta) {
    const lista = [];
    for (let i = desde; i <= hasta; i += 1) lista.push(i);
    return lista;
  }
  function casillas(columnas, filas) {
    return columnas.flatMap(function (x) { return filas.map(function (y) { return [x, y]; }); });
  }

  const PEINADOS = {
    corto: { frente: [], espalda: [], perfil: [] },
    largo: {
      frente: casillas([3, 12], rango(4, 9)).concat(casillas([4, 11], rango(6, 8))),
      espalda: casillas([3, 12], rango(4, 9)).concat(casillas(rango(4, 11), rango(7, 10))),
      perfil: casillas([4, 5], rango(5, 10)).concat(casillas([3], rango(4, 9))),
    },
    chongo: {
      frente: [[7, 0], [8, 0], [6, 1], [7, 1], [8, 1], [9, 1]],
      espalda: [[7, 0], [8, 0], [6, 1], [7, 1], [8, 1], [9, 1]],
      perfil: [[2, 3], [3, 3], [2, 4], [3, 4], [3, 2]],
    },
  };
  const LENTES = {
    frente: [[4, 6], [6, 6], [9, 6], [11, 6], [5, 5], [10, 5]],
    perfil: [[9, 6], [11, 6], [10, 5]],
  };

  /** Copia una pose como matriz editable de letras. */
  function matriz(filas) {
    return filas.map(function (fila) { return fila.split(''); });
  }

  function pintarCasillas(m, lista, letra) {
    lista.forEach(function (c) { m[c[1]][c[0]] = letra; });
  }

  function reemplazarFilasFinales(m, filas) {
    filas.forEach(function (fila, i) { m[LADO - filas.length + i] = fila.split(''); });
  }

  /** Construye la matriz de una pose ('frente' | 'espalda' | 'perfil') y un cuadro de animación (0, 1 o 2). */
  function construirPose(pose, cuadro, apariencia) {
    const base = { frente: FRENTE, espalda: ESPALDA, perfil: PERFIL }[pose];
    const m = matriz(base);
    if (cuadro > 0) reemplazarFilasFinales(m, PIERNAS[pose === 'perfil' ? 'perfil' : 'frente'][cuadro - 1]);
    const peinado = PEINADOS[apariencia.cabello] || PEINADOS.corto;
    pintarCasillas(m, peinado[pose], 'h');
    if (apariencia.lentes && LENTES[pose]) pintarCasillas(m, LENTES[pose], 'l');
    if (pose === 'frente' && apariencia.lentes) pintarCasillas(m, [[5, 6], [10, 6]], 'e');
    return m;
  }

  function colorDe(letra, apariencia) {
    const colores = { h: apariencia.colorCabello, s: apariencia.piel, c: apariencia.camisa, a: apariencia.acento, p: apariencia.pantalon };
    return colores[letra] || COLORES_FIJOS[letra] || null;
  }

  /** Pinta la matriz con contorno en un lienzo nuevo de (16 + 2) × (16 + 2) píxeles. */
  function rasterizar(m, apariencia, reflejar) {
    const lienzo = document.createElement('canvas');
    lienzo.width = LADO + MARGEN * 2;
    lienzo.height = LADO + MARGEN * 2;
    const ctx = lienzo.getContext('2d');
    const opaco = function (x, y) { return y >= 0 && y < LADO && x >= 0 && x < LADO && m[y][x] !== '.'; };
    for (let y = -MARGEN; y < LADO + MARGEN; y += 1) {
      for (let x = -MARGEN; x < LADO + MARGEN; x += 1) {
        let color = opaco(x, y) ? colorDe(m[y][x], apariencia) : null;
        if (!color && (opaco(x - 1, y) || opaco(x + 1, y) || opaco(x, y - 1) || opaco(x, y + 1))) color = CONTORNO;
        if (!color) continue;
        ctx.fillStyle = color;
        ctx.fillRect((reflejar ? LADO - 1 - x : x) + MARGEN, y + MARGEN, 1, 1);
      }
    }
    return lienzo;
  }

  const POSE_POR_DIRECCION = { abajo: 'frente', arriba: 'espalda', derecha: 'perfil', izquierda: 'perfil' };

  /**
   * Crea un personaje con todas sus poses precalculadas.
   * @param {{ cabello: string, colorCabello: string, piel: string, camisa: string, acento: string, pantalon: string, lentes?: boolean }} apariencia
   * @returns {{ dibujar: (ctx: CanvasRenderingContext2D, dir: string, cuadro: number, x: number, y: number) => void }}
   */
  function crearPersonaje(apariencia) {
    const cache = {};
    function lienzoDe(dir, cuadro) {
      const k = dir + cuadro;
      if (!cache[k]) cache[k] = rasterizar(construirPose(POSE_POR_DIRECCION[dir], cuadro, apariencia), apariencia, dir === 'izquierda');
      return cache[k];
    }
    return Object.freeze({
      dibujar: function (ctx, dir, cuadro, x, y) {
        ctx.drawImage(lienzoDe(dir, cuadro), Math.round(x) - MARGEN, Math.round(y) - MARGEN);
      },
    });
  }

  /** Apariencia de la persona jugadora: saco azul petróleo con gafete de Cumplimiento. */
  const APARIENCIA_JUGADOR = Object.freeze({
    cabello: 'corto', colorCabello: '#3b2a20', piel: '#d9a77c', camisa: '#1f4e5a', acento: '#f5b65c', pantalon: '#2e3a40',
  });

  return Object.freeze({
    crearPersonaje: crearPersonaje,
    APARIENCIA_JUGADOR: APARIENCIA_JUGADOR,
  });
})();
