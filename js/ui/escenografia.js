/*
 * Escenografía de la oficina en pixel art, dibujada con rectángulos (sin imágenes de terceros).
 * - crearCapaFija: pisos, paredes, sillas y el aspecto de cada oficina (sus mejoras y sus daños),
 *   pintados en un lienzo aparte que solo se rehace cuando cambian la hora del día o las oficinas.
 * - dibujarMueble: muebles con animaciones (LEDs, pantallas, ajolote) y las pistas de los casos
 *   pendientes (teléfono que suena, correo en la pantalla, ticket, alerta); se dibujan en cada
 *   cuadro, ordenados por profundidad junto con los personajes. Los detalles de las
 *   investigaciones ocultas (y la impresora y el bote de basura) están en js/ui/utileria.js.
 */
/* global JUEGO */
JUEGO.escenografia = (function (oficina, zonas, config, utileria) {
  'use strict';

  const T = oficina.TAM;
  /** Hora del día según el avance de la partida: mañana, mediodía, tarde y atardecer. */
  const CIELO_POR_MOMENTO = ['#a9dcef', '#8fd0ee', '#9cc6e4', '#f2b07c'];
  const TINTE_POR_MOMENTO = [null, 'rgba(255, 236, 190, 0.07)', 'rgba(255, 214, 150, 0.08)', 'rgba(255, 140, 60, 0.13)'];
  const ESCRITORIO = oficina.LUGARES.escritorio.marca; // tu computadora: ahí llegan los correos
  const LIBROS = ['#c0563f', '#1f4e5a', '#e6c46a', '#3f8f5a', '#e9dfcc', '#6b2d3a', '#5b4b9a'];
  const SOMBRA = 'rgba(0, 0, 0, 0.2)';

  function rect(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }

  function letra(x, y) { return oficina.letra(x, y); }
  function esPiso(l) { return Boolean(oficina.LEYENDA[l].piso); }
  function esMuro(l) { return l === '#' || l === 'W' || l === 'p'; }
  function esEscritorio(l) { return l === 'c' || l === 'b' || l === 'd'; }

  /** Piso que se ve debajo de un mueble o de la entrada: el de sus vecinos. */
  function pisoBajo(x, y) {
    const vecinos = [[x, y + 1], [x - 1, y], [x + 1, y], [x, y - 1]];
    const piso = vecinos.map(function (v) { return letra(v[0], v[1]); }).find(esPiso);
    return piso || '.';
  }

  // ── Pisos ──────────────────────────────────────────────────────────────────
  const PISOS = {
    '.': function (ctx, px, py, x, y) { // alfombra de oficina
      rect(ctx, px, py, T, T, (x + y) % 2 ? '#6d8f89' : '#6a8b85');
      rect(ctx, px + 3, py + 4, 1, 1, '#7c9e97');
      rect(ctx, px + 11, py + 12, 1, 1, '#7c9e97');
      rect(ctx, px + 12, py + 3, 1, 1, '#5f7f79');
      rect(ctx, px + 5, py + 11, 1, 1, '#5f7f79');
    },
    ',': function (ctx, px, py, x, y) { // duela de madera
      rect(ctx, px, py, T, T, '#c08b57');
      for (let fila = 0; fila < 4; fila += 1) {
        rect(ctx, px, py + fila * 4 + 3, T, 1, '#a6743f');
        rect(ctx, px + ((x * 7 + (y * 4 + fila) * 5) % T), py + fila * 4, 1, 3, '#a6743f');
        rect(ctx, px, py + fila * 4, T, 1, '#c99662');
      }
    },
    ':': function (ctx, px, py) { // piso técnico del cuarto de servidores
      rect(ctx, px, py, T, T, '#5b6670');
      rect(ctx, px, py, T, 1, '#4d5760');
      rect(ctx, px, py, 1, T, '#4d5760');
      rect(ctx, px + 1, py + 1, T - 1, 1, '#66717b');
      [[3, 3], [12, 3], [3, 12], [12, 12]].forEach(function (c) { rect(ctx, px + c[0], py + c[1], 1, 1, '#78838c'); });
    },
    _: function (ctx, px, py) { // loseta de recepción
      rect(ctx, px, py, T, T, '#eadfca');
      rect(ctx, px, py, T, 1, '#dacdb3');
      rect(ctx, px, py + 8, T, 1, '#dacdb3');
      rect(ctx, px, py, 1, T, '#dacdb3');
      rect(ctx, px + 8, py, 1, T, '#dacdb3');
      rect(ctx, px + 2, py + 2, 2, 1, '#f3ebdb');
    },
    '-': function (ctx, px, py) { // pasillo
      rect(ctx, px, py, T, T, '#d8ccb4');
      rect(ctx, px, py + T - 1, T, 1, '#c8bb9f');
      rect(ctx, px + T - 1, py, 1, T, '#c8bb9f');
      rect(ctx, px + 4, py + 6, 1, 1, '#cbbfa5');
      rect(ctx, px + 10, py + 11, 1, 1, '#e3d8c3');
    },
  };

  // ── Paredes ────────────────────────────────────────────────────────────────
  function ventana(ctx, px, py, momento) {
    rect(ctx, px + 1, py + 5, 14, 6, CIELO_POR_MOMENTO[momento] || CIELO_POR_MOMENTO[0]);
    rect(ctx, px + 1, py + 5, 14, 1, '#5d7883');
    rect(ctx, px + 8, py + 5, 1, 6, '#5d7883');
    rect(ctx, px + 3, py + 7, 2, 1, 'rgba(255, 255, 255, 0.6)');
    rect(ctx, px + 10, py + 8, 3, 1, 'rgba(255, 255, 255, 0.35)');
    rect(ctx, px, py + 11, T, 1, '#cfc3ad');
  }

  function pizarron(ctx, px, py, x) {
    const tintas = ['#1f4e5a', '#c0563f', '#3f8f5a'];
    rect(ctx, px, py + 5, T, 7, '#f6f5ef');
    rect(ctx, px, py + 5, T, 1, '#9aa5aa');
    rect(ctx, px, py + 11, T, 1, '#9aa5aa');
    rect(ctx, px + 2, py + 7, 7 + (x % 2) * 3, 1, tintas[x % 3]);
    rect(ctx, px + 3, py + 9, 5, 1, tintas[(x + 1) % 3]);
    rect(ctx, px + 12, py + 8, 2, 1, tintas[(x + 2) % 3]);
    rect(ctx, px + 13, py + 7, 1, 3, tintas[(x + 2) % 3]);
  }

  function dibujarMuro(ctx, l, px, py, x, y, momento) {
    if (esMuro(letra(x, y + 1))) { // vista desde arriba: solo el remate
      rect(ctx, px, py, T, T, '#34424a');
      rect(ctx, px, py, T, 1, '#43525a');
      return;
    }
    rect(ctx, px, py, T, T, '#e4d9c5');
    rect(ctx, px, py, T, 4, '#34424a');
    rect(ctx, px, py + 4, T, 1, '#f1e9da');
    rect(ctx, px, py + 12, T, 4, '#b5a68c');
    rect(ctx, px, py + 12, T, 1, '#9c8e75');
    if (l === 'W') ventana(ctx, px, py, momento);
    if (l === 'p') pizarron(ctx, px, py, x);
    if (!esMuro(letra(x - 1, y))) rect(ctx, px, py + 4, 1, 12, '#9c8e75');
    if (!esMuro(letra(x + 1, y))) rect(ctx, px + T - 1, py + 4, 1, 12, '#9c8e75');
  }

  function entrada(ctx, px, py, x) {
    rect(ctx, px + 1, py, 14, 9, '#8a3b2e');
    rect(ctx, px + 1, py + 2, 14, 1, '#7a3226');
    rect(ctx, px + 1, py + 5, 14, 1, '#7a3226');
    rect(ctx, px, py + 10, T, 6, '#9fd4e0');
    rect(ctx, px, py + 10, T, 1, '#5d7883');
    rect(ctx, letra(x - 1, 15) === 'E' ? px : px + T - 1, py + 10, 1, 6, '#5d7883');
    rect(ctx, px + 4, py + 12, 1, 2, 'rgba(255, 255, 255, 0.6)');
  }

  function dibujarSilla(ctx, px, py, dir) {
    rect(ctx, px + 3, py + 7, 10, 6, '#2f3b40');
    rect(ctx, px + 4, py + 8, 8, 4, '#3d4b51');
    if (dir === 'abajo') rect(ctx, px + 3, py + 2, 10, 5, '#263035');
    else rect(ctx, px + 3, py + 12, 10, 3, '#263035');
  }

  // ── Mejoras y daños de las oficinas ────────────────────────────────────────
  const ALFOMBRAS = {
    recepcion: '#8a3b2e', juntas: '#1f4e5a', cumplimiento: '#5b4b9a', equipo: '#2f6e45',
    direccion: '#6b2d3a', soporte: '#2f80a0', servidores: '#34495e',
  };
  const CUADROS = ['#c0563f', '#3f8f5a', '#e6c46a', '#5b4b9a', '#2f80a0'];
  const DISTANCIA_A_LETRERO = 1.6; // casillas: los cuadros no tapan los letreros de las puertas

  function tapaLetrero(x, y) {
    return oficina.LETREROS.some(function (l) { return l.y === y && Math.abs(l.x - (x + 0.5)) < DISTANCIA_A_LETRERO; });
  }

  /** Para cada oficina mejorable: sus casillas, las de piso libre y las caras de muro donde colgar cuadros. */
  const LUGARES_DECORACION = (function () {
    const resultado = {};
    config.economia.oficinas.forEach(function (id) {
      const indice = zonas.ZONAS.findIndex(function (z) { return z.id === id; });
      const lugar = { todas: [], piso: [], paredes: [] };
      for (let y = 0; y < oficina.ALTO; y += 1) {
        for (let x = 0; x < oficina.ANCHO; x += 1) {
          if (zonas.zonaDe(x, y) !== indice) continue;
          lugar.todas.push([x, y]);
          if (esPiso(letra(x, y))) lugar.piso.push([x, y]);
          if (letra(x, y - 1) === '#' && !tapaLetrero(x, y - 1)) lugar.paredes.push({ x: x, y: y - 1, libre: esPiso(letra(x, y)) });
        }
      }
      // Primero las paredes con piso libre debajo: ahí ningún mueble alto tapa el cuadro.
      lugar.paredes.sort(function (a, b) { return Number(b.libre) - Number(a.libre); });
      resultado[id] = lugar;
    });
    return resultado;
  })();

  function esPisoDe(lugar, x, y) {
    return lugar.piso.some(function (c) { return c[0] === x && c[1] === y; });
  }

  /** Bloque de 3×2 (o menor) de piso libre lo más cerca posible del centro de la oficina. */
  function lugarDeAlfombra(lugar) {
    const cx = lugar.todas.reduce(function (s, c) { return s + c[0]; }, 0) / lugar.todas.length;
    const cy = lugar.todas.reduce(function (s, c) { return s + c[1]; }, 0) / lugar.todas.length;
    const tamanos = [[3, 2], [2, 2], [2, 1]];
    for (let i = 0; i < tamanos.length; i += 1) {
      const ancho = tamanos[i][0];
      const alto = tamanos[i][1];
      const candidatos = lugar.piso.filter(function (c) {
        for (let dy = 0; dy < alto; dy += 1) {
          for (let dx = 0; dx < ancho; dx += 1) if (!esPisoDe(lugar, c[0] + dx, c[1] + dy)) return false;
        }
        return true;
      });
      if (candidatos.length > 0) {
        const distancia = function (c) { return Math.abs(c[0] + ancho / 2 - cx) + Math.abs(c[1] + alto / 2 - cy); };
        const mejor = candidatos.sort(function (a, b) { return distancia(a) - distancia(b); })[0];
        return { x: mejor[0], y: mejor[1], ancho: ancho, alto: alto };
      }
    }
    return null;
  }

  /** Casillas de piso repartidas por la oficina (siempre las mismas para el mismo número). */
  function casillasRepartidas(lugar, cuantas) {
    const elegidas = [];
    for (let k = 0; elegidas.length < Math.min(cuantas, lugar.piso.length); k += 1) {
      const c = lugar.piso[(k * 7 + 3) % lugar.piso.length];
      if (!elegidas.includes(c)) elegidas.push(c);
      if (k > lugar.piso.length * 2) break;
    }
    return elegidas;
  }

  function cubrir(ctx, casillas, color) {
    casillas.forEach(function (c) { rect(ctx, c[0] * T, c[1] * T, T, T, color); });
  }

  function alfombra(ctx, zona, color) {
    if (!zona) return;
    const x = zona.x * T + 2;
    const y = zona.y * T + 2;
    const w = zona.ancho * T - 4;
    const h = zona.alto * T - 4;
    rect(ctx, x, y + h, w, 1, 'rgba(0, 0, 0, 0.18)');
    rect(ctx, x, y, w, h, color);
    rect(ctx, x + 2, y + 2, w - 4, 1, 'rgba(255, 255, 255, 0.35)');
    rect(ctx, x + 2, y + h - 3, w - 4, 1, 'rgba(255, 255, 255, 0.35)');
    rect(ctx, x + 2, y + 2, 1, h - 4, 'rgba(255, 255, 255, 0.35)');
    rect(ctx, x + w - 3, y + 2, 1, h - 4, 'rgba(255, 255, 255, 0.35)');
    for (let i = 6; i < w - 6; i += 6) rect(ctx, x + i, y + h / 2 - 1, 2, 2, 'rgba(255, 255, 255, 0.25)');
  }

  function cuadro(ctx, pared, color, dorado) {
    const px = pared.x * T;
    const py = pared.y * T;
    rect(ctx, px + 3, py + 4, 10, 8, dorado ? '#c9a24a' : '#5a3b24');
    rect(ctx, px + 4, py + 5, 8, 6, dorado ? '#fff4cc' : '#f6f3ec');
    rect(ctx, px + 5, py + 8, 6, 2, color);
    rect(ctx, px + 7, py + 6, 3, 3, dorado ? '#e6c46a' : color);
    rect(ctx, px + 3, py + 12, 10, 1, 'rgba(0, 0, 0, 0.15)');
  }

  function papeles(ctx, c, variante) {
    const px = c[0] * T;
    const py = c[1] * T;
    rect(ctx, px + 2 + variante, py + 5, 6, 4, '#f6f3ec');
    rect(ctx, px + 3 + variante, py + 6, 4, 1, '#c9c4b8');
    rect(ctx, px + 8, py + 9 - variante, 5, 4, '#ece6d8');
    rect(ctx, px + 9, py + 10 - variante, 3, 1, '#c9c4b8');
  }

  function mancha(ctx, c) {
    const px = c[0] * T;
    const py = c[1] * T;
    rect(ctx, px + 4, py + 6, 8, 4, 'rgba(110, 70, 40, 0.4)');
    rect(ctx, px + 5, py + 5, 6, 6, 'rgba(110, 70, 40, 0.3)');
  }

  function grieta(ctx, pared) {
    const px = pared.x * T;
    const py = pared.y * T;
    [[6, 5, 1, 2], [7, 7, 1, 2], [6, 9, 1, 2], [8, 8, 2, 1], [5, 11, 1, 1]].forEach(function (r) {
      rect(ctx, px + r[0], py + r[1], r[2], r[3], '#6f6352');
    });
  }

  /** Nivel 1: alfombra · nivel 2: piso pulido y un cuadro · nivel 3: luz cálida y una placa dorada. */
  function dibujarMejoras(ctx, id, lugar, nivel) {
    if (nivel >= 1) alfombra(ctx, lugarDeAlfombra(lugar), ALFOMBRAS[id] || '#1f4e5a');
    if (nivel >= 2) {
      cubrir(ctx, lugar.piso, 'rgba(255, 255, 255, 0.05)');
      if (lugar.paredes[0]) cuadro(ctx, lugar.paredes[0], CUADROS[id.length % CUADROS.length], false);
    }
    if (nivel >= 3) {
      cubrir(ctx, lugar.todas, 'rgba(255, 214, 140, 0.1)');
      const pared = lugar.paredes[1] || lugar.paredes[0];
      if (pared) cuadro(ctx, pared, '#e6c46a', true);
    }
  }

  /** Daño 1: papeles tirados · 2: más papeles, una mancha y una grieta · 3: además, todo se ve sucio. */
  function dibujarDanos(ctx, lugar, dano) {
    if (dano <= 0) return;
    const casillas = casillasRepartidas(lugar, dano * 2 + 1);
    casillas.slice(0, dano * 2).forEach(function (c, i) { papeles(ctx, c, i % 2); });
    if (dano >= 2) {
      mancha(ctx, casillas[casillas.length - 1]);
      if (lugar.paredes[0]) grieta(ctx, lugar.paredes[lugar.paredes.length - 1]);
    }
    if (dano >= 3) cubrir(ctx, lugar.todas, 'rgba(70, 52, 35, 0.16)');
  }

  function decorarOficinas(ctx, oficinas) {
    if (!oficinas) return;
    Object.keys(LUGARES_DECORACION).forEach(function (id) {
      const estado = oficinas[id];
      if (!estado) return;
      dibujarMejoras(ctx, id, LUGARES_DECORACION[id], estado.nivel);
      dibujarDanos(ctx, LUGARES_DECORACION[id], estado.dano);
    });
  }

  function oficinaDe(x, y, oficinas) {
    const indice = zonas.zonaDe(x, y);
    return oficinas && indice !== -1 ? oficinas[zonas.ZONAS[indice].id] || null : null;
  }

  /**
   * Pinta pisos, paredes, sillas y el aspecto de cada oficina en un lienzo del tamaño del mapa.
   * @param {number} momento  hora del día (cambia el cielo de las ventanas)
   * @param {Record<string, {nivel: number, dano: number}>|null} oficinas  mejoras y daños (js/economia.js)
   */
  function crearCapaFija(momento, oficinas) {
    const capa = document.createElement('canvas');
    capa.width = oficina.ANCHO * T;
    capa.height = oficina.ALTO * T;
    const ctx = capa.getContext('2d');
    for (let y = 0; y < oficina.ALTO; y += 1) {
      for (let x = 0; x < oficina.ANCHO; x += 1) {
        const l = letra(x, y);
        if (esMuro(l)) {
          dibujarMuro(ctx, l, x * T, y * T, x, y, momento);
          continue;
        }
        PISOS[esPiso(l) ? l : pisoBajo(x, y)](ctx, x * T, y * T, x, y);
        if (l === 'E') entrada(ctx, x * T, y * T, x);
      }
    }
    decorarOficinas(ctx, oficinas);
    // Sombra de las paredes sobre el piso.
    for (let y = 0; y < oficina.ALTO - 1; y += 1) {
      for (let x = 0; x < oficina.ANCHO; x += 1) {
        if (esMuro(letra(x, y)) && !esMuro(letra(x, y + 1))) rect(ctx, x * T, (y + 1) * T, T, 2, 'rgba(0, 0, 0, 0.12)');
      }
    }
    const sillas = oficina.PERSONAS.map(function (p) { return { x: p.x, y: p.y, dir: p.dir }; })
      .concat([oficina.SILLA_PROPIA])
      .concat([2, 3, 5, 6].map(function (x) { return { x: x, y: 1, dir: 'abajo' }; }))
      .concat([2, 3, 4, 5, 6].map(function (x) { return { x: x, y: 4, dir: 'arriba' }; }));
    sillas.filter(function (s) { return letra(s.x, s.y) !== 'L'; })
      .forEach(function (s) { dibujarSilla(ctx, s.x * T, s.y * T, s.dir); });
    return capa;
  }

  // ── Muebles ────────────────────────────────────────────────────────────────
  function cubierta(ctx, px, py, x, y) {
    rect(ctx, px, py + 15, T, 2, SOMBRA);
    rect(ctx, px, py + 3, T, 10, '#c99c6b');
    rect(ctx, px, py + 3, T, 1, '#dcb487');
    rect(ctx, px, py + 13, T, 3, '#9a6e46');
    if (!esEscritorio(letra(x - 1, y))) rect(ctx, px, py + 3, 1, 13, '#7d5636');
    if (!esEscritorio(letra(x + 1, y))) rect(ctx, px + T - 1, py + 3, 1, 13, '#7d5636');
  }

  function pantallaEncendida(ctx, px, py, escena, x) {
    const fila = escena.reducido ? 0 : Math.floor(escena.t * 1.5 + x) % 3;
    rect(ctx, px + 2, py - 3, 12, 9, '#222b30');
    rect(ctx, px + 3, py - 2, 10, 7, '#5fb8c9');
    [[4, -1, 5], [4, 1, 7], [6, 3, 4]].forEach(function (l, i) {
      rect(ctx, px + l[0], py + l[1], l[2], 1, i === fila ? '#ffffff' : '#c8eef4');
    });
    rect(ctx, px + 7, py + 6, 2, 2, '#222b30');
    rect(ctx, px + 4, py + 9, 8, 2, '#e3e6e6');
    rect(ctx, px + 4, py + 9, 8, 1, '#f4f6f6');
    rect(ctx, px + 13, py + 9, 1, 2, '#e3e6e6');
  }

  function cosasDeEscritorio(ctx, px, py, x, y) {
    const variante = (x + y) % 3;
    if (variante === 0) {
      rect(ctx, px + 3, py + 5, 7, 6, '#f6f3ec');
      rect(ctx, px + 4, py + 7, 5, 1, '#c9c4b8');
      rect(ctx, px + 4, py + 9, 4, 1, '#c9c4b8');
      rect(ctx, px + 11, py + 6, 3, 3, '#c0563f');
      rect(ctx, px + 11, py + 6, 3, 1, '#5a3a2a');
    } else if (variante === 1) {
      rect(ctx, px + 2, py + 5, 6, 5, '#1f4e5a');
      rect(ctx, px + 10, py + 7, 4, 4, '#b5523c');
      rect(ctx, px + 9, py + 3, 6, 4, '#4c9e68');
    } else {
      rect(ctx, px + 3, py + 5, 8, 5, '#e6c46a');
      rect(ctx, px + 3, py + 5, 8, 1, '#d1ab4d');
      rect(ctx, px + 12, py + 5, 1, 5, '#1f4e5a');
    }
  }

  function mesa(ctx, px, py, x, y) {
    const es = function (dx, dy) { return letra(x + dx, y + dy) === 'T'; };
    rect(ctx, px, py, T, T, '#7b5334');
    rect(ctx, px + 2, py + 5, 9, 1, '#71492c');
    rect(ctx, px + 6, py + 10, 8, 1, '#71492c');
    if (!es(0, -1)) rect(ctx, px, py, T, 2, '#946644');
    if (!es(0, 1)) {
      rect(ctx, px, py + 12, T, 4, '#5a3b24');
      rect(ctx, px, py + 16, T, 2, SOMBRA);
    }
    if (!es(-1, 0)) rect(ctx, px, py, 2, T, '#5a3b24');
    if (!es(1, 0)) rect(ctx, px + T - 2, py, 2, T, '#5a3b24');
    if (x === 3 && y === 2) { rect(ctx, px + 3, py + 4, 9, 6, '#cfd6da'); rect(ctx, px + 4, py + 5, 7, 4, '#5fb8c9'); }
    if (x === 5 && y === 3) { rect(ctx, px + 3, py + 2, 6, 7, '#f6f3ec'); rect(ctx, px + 4, py + 4, 4, 1, '#c9c4b8'); }
    if ((x === 2 && y === 3) || (x === 6 && y === 2)) rect(ctx, px + 6, py + 6, 3, 3, '#f6f3ec');
  }

  function rack(ctx, px, py, x, escena) {
    rect(ctx, px, py + 14, T, 3, 'rgba(0, 0, 0, 0.25)');
    rect(ctx, px + 1, py - 8, 14, 23, '#262d33');
    rect(ctx, px + 1, py - 8, 14, 2, '#3a444b');
    rect(ctx, px + 1, py - 8, 1, 23, '#323a41');
    for (let i = 0; i < 6; i += 1) {
      const uy = py - 5 + i * 3;
      rect(ctx, px + 3, uy, 10, 2, '#1a2025');
      rect(ctx, px + 4, uy + 1, 5, 1, '#2c353c');
      const fase = (escena.t * (1.5 + (i % 3) * 0.7) + x * 1.3 + i * 0.9) % 1;
      const ataque = escena.alerta && i % 2 === 0; // durante una alerta, los LEDs se ponen en rojo
      const color = ataque ? '#ff5a4a' : (i % 3 === 0 ? '#f5b65c' : '#5fe08a');
      if (escena.reducido || fase > 0.25) rect(ctx, px + 11, uy, 1, 1, color);
    }
  }

  function monitores(ctx, px, py, x, escena) {
    rect(ctx, px, py + 14, T, 2, SOMBRA);
    rect(ctx, px, py + 4, T, 10, '#3a4550');
    rect(ctx, px, py + 4, T, 1, '#4b5864');
    rect(ctx, px, py + 12, T, 2, '#2a333c');
    rect(ctx, px + 1, py - 6, 14, 10, '#0e1418');
    if (escena.alerta) {
      const encendida = escena.reducido || Math.floor(escena.t * 3) % 2 === 0;
      rect(ctx, px + 2, py - 5, 12, 8, encendida ? '#b3261e' : '#4a1210');
      rect(ctx, px + 7, py - 4, 2, 4, '#ffd9d4');
      rect(ctx, px + 7, py + 1, 2, 1, '#ffd9d4');
    } else {
      rect(ctx, px + 2, py - 5, 12, 8, '#0f2c38');
      const desfase = escena.reducido ? 0 : Math.floor(escena.t * 2);
      for (let k = 0; k < 5; k += 1) {
        const alto = 1 + ((x * 3 + k * 5 + desfase) % 5);
        rect(ctx, px + 3 + k * 2, py + 2 - alto, 1, alto, '#5fe08a');
      }
    }
    rect(ctx, px + 7, py + 4, 2, 1, '#0e1418');
  }

  const HOJAS_VERDES = ['#3d8a56', '#4c9e68', '#357c4c', '#5cb57b', '#6cc58b'];
  const HOJAS_SECAS = ['#8a6a3a', '#a07c45', '#7a5c32', '#b8925a', '#c4a06a'];

  /** Planta en maceta; en una oficina muy dañada, sus hojas se secan. */
  function planta(ctx, px, py, seca) {
    const h = seca ? HOJAS_SECAS : HOJAS_VERDES;
    rect(ctx, px + 3, py + 15, 10, 2, SOMBRA);
    rect(ctx, px + 4, py + 9, 8, 7, '#b5523c');
    rect(ctx, px + 3, py + 8, 10, 2, '#cc6a51');
    rect(ctx, px + 5, py + 10, 1, 5, '#c96650');
    rect(ctx, px + 6, py - 5 + (seca ? 3 : 0), 4, seca ? 11 : 14, h[0]);
    rect(ctx, px + 2, py - 1 + (seca ? 3 : 0), 5, seca ? 6 : 8, h[1]);
    rect(ctx, px + 9, py - 3 + (seca ? 3 : 0), 5, seca ? 7 : 9, h[2]);
    rect(ctx, px + 1, py + 2 + (seca ? 3 : 0), 2, 3, h[1]);
    rect(ctx, px + 13, py + (seca ? 4 : 0), 2, 4, h[2]);
    rect(ctx, px + 4, py - 3 + (seca ? 3 : 0), 3, 4, h[3]);
    rect(ctx, px + 10, py - 1 + (seca ? 3 : 0), 2, 3, h[3]);
    rect(ctx, px + 7, py - 4 + (seca ? 3 : 0), 1, 3, h[4]);
    if (seca) rect(ctx, px + 5, py + 7, 3, 1, h[2]); // hojas caídas sobre la maceta
  }

  /** Sobre en la pantalla de tu computadora: llegó un correo. */
  function avisoCorreo(ctx, px, py, escena) {
    const encendido = escena.reducido || Math.floor(escena.t * 2) % 2 === 0;
    if (!encendido) return;
    rect(ctx, px + 4, py - 1, 8, 5, '#fffdf8');
    [[5, 0], [6, 1], [7, 2], [8, 2], [9, 1], [10, 0]].forEach(function (p) { rect(ctx, px + p[0], py + p[1], 1, 1, '#c0563f'); });
    rect(ctx, px + 12, py - 4, 3, 3, '#ff5a4a');
  }

  /** Nota amarilla pegada al monitor de soporte: hay un ticket nuevo. */
  function avisoTicket(ctx, px, py, escena) {
    rect(ctx, px + 10, py - 7, 5, 5, '#f5e7a8');
    rect(ctx, px + 11, py - 6, 3, 1, '#b39a4a');
    rect(ctx, px + 11, py - 4, 2, 1, '#b39a4a');
    if (escena.reducido || Math.floor(escena.t * 2) % 2 === 0) rect(ctx, px + 14, py - 8, 2, 2, '#ff5a4a');
  }

  function ajolote(ctx, x, y, derecha) {
    const ANCHO = 11;
    const p = function (dx, dy, w, h, color) { rect(ctx, derecha ? x + dx : x + ANCHO - dx - w, y + dy, w, h, color); };
    const piel = '#f5a9bc';
    const sombra = '#e48aa1';
    const branquia = '#d9476b';
    p(0, 2, 3, 1, sombra);
    p(2, 1, 6, 3, piel);
    p(3, 3, 4, 1, sombra);
    p(7, 0, 4, 4, piel);
    p(9, 1, 1, 1, '#1b1f22');
    p(10, 3, 1, 1, sombra);
    p(6, -1, 1, 1, branquia);
    p(7, -2, 1, 1, branquia);
    p(9, -2, 1, 1, branquia);
    p(3, 4, 1, 1, sombra);
    p(6, 4, 1, 1, sombra);
  }

  function acuario(ctx, px, py, x, y, escena) {
    if (letra(x - 1, y) === 'A') return; // se dibuja completo desde la casilla izquierda
    const w = T * 2;
    rect(ctx, px, py + 15, w, 2, SOMBRA);
    rect(ctx, px, py + 8, w, 8, '#2f3b40');
    rect(ctx, px, py + 8, w, 1, '#41505a');
    rect(ctx, px + 1, py - 7, w - 2, 15, '#7cc9d8');
    rect(ctx, px + 1, py - 4, w - 2, 12, '#4fb0c6');
    rect(ctx, px + 1, py + 5, w - 2, 3, '#d9c39a');
    rect(ctx, px + 4, py - 1, 2, 7, '#3d8a56');
    rect(ctx, px + 5, py - 3, 1, 3, '#4c9e68');
    rect(ctx, px + 25, py - 2, 2, 8, '#3d8a56');
    rect(ctx, px + 26, py - 4, 1, 3, '#4c9e68');
    const fase = escena.reducido ? 0 : escena.t * 0.7;
    ajolote(ctx, px + 10 + Math.round(Math.sin(fase) * 6), py + 1 + Math.round(Math.sin(fase * 2.3)), Math.cos(fase) >= 0);
    if (!escena.reducido) {
      for (let k = 0; k < 3; k += 1) rect(ctx, px + 21 + (k % 2), Math.round(py + 4 - ((escena.t * 6 + k * 4) % 11)), 1, 1, '#e3f6fa');
    }
    rect(ctx, px, py - 8, w, 2, '#4a5d66');
    rect(ctx, px, py - 8, 1, 16, '#4a5d66');
    rect(ctx, px + w - 1, py - 8, 1, 16, '#4a5d66');
    rect(ctx, px + 3, py - 6, 1, 5, 'rgba(255, 255, 255, 0.45)');
  }

  function sofa(ctx, px, py, x, y) {
    if (letra(x - 1, y) === 'F') return;
    const w = T * 2;
    rect(ctx, px, py + 14, w, 3, SOMBRA);
    rect(ctx, px + 1, py, w - 2, 7, '#173f49');
    rect(ctx, px + 1, py + 6, w - 2, 8, '#1f4e5a');
    rect(ctx, px + 2, py + 6, w - 4, 1, '#2d6573');
    rect(ctx, px + 16, py + 6, 1, 7, '#173f49');
    rect(ctx, px, py + 2, 3, 12, '#173f49');
    rect(ctx, px + w - 3, py + 2, 3, 12, '#173f49');
    rect(ctx, px + 5, py + 2, 5, 4, '#e6c46a');
  }

  function cafetera(ctx, px, py, escena) {
    rect(ctx, px, py + 15, T, 2, SOMBRA);
    rect(ctx, px, py + 4, T, 11, '#d6ccba');
    rect(ctx, px, py + 4, T, 1, '#e8e0d2');
    rect(ctx, px, py + 13, T, 2, '#b4a78f');
    rect(ctx, px + 3, py - 5, 8, 11, '#35353a');
    rect(ctx, px + 4, py - 4, 6, 3, '#4a4a50');
    rect(ctx, px + 9, py - 3, 1, 1, '#ff6b5b');
    rect(ctx, px + 6, py + 1, 2, 2, '#1f1f22');
    rect(ctx, px + 5, py + 4, 4, 3, '#f6f3ec');
    rect(ctx, px + 12, py + 6, 3, 3, '#c0563f');
    if (!escena.reducido) {
      const k = Math.floor(escena.t * 4) % 4;
      rect(ctx, px + 6 + (k % 2), py + 1 - k, 1, 1, 'rgba(255, 255, 255, 0.7)');
    }
  }

  function librero(ctx, px, py, x, y) {
    const conLaptops = (oficina.objetoEn(x, y) || {}).id === 'laptops';
    rect(ctx, px, py + 15, T, 2, SOMBRA);
    rect(ctx, px + 1, py - 8, 14, 23, '#7f5434');
    rect(ctx, px + 2, py - 7, 12, 21, '#4f331f');
    for (let estante = 0; estante < 3; estante += 1) {
      const ey = py - 7 + estante * 7;
      rect(ctx, px + 2, ey + 6, 12, 1, '#7f5434');
      if (conLaptops) {
        [1, 3, 5].forEach(function (dy, i) { rect(ctx, px + 3, ey + dy, 10, 1, i % 2 ? '#6f777c' : '#a7b0b5'); });
        continue;
      }
      for (let bx = px + 2, k = 0; bx < px + 13; k += 1) {
        const ancho = 1 + ((x * 3 + estante * 5 + k * 7) % 2);
        const alto = 4 + ((x + estante + k) % 3);
        rect(ctx, bx, ey + 6 - alto, Math.min(ancho, px + 14 - bx), alto, LIBROS[(x * 5 + estante * 3 + k) % LIBROS.length]);
        bx += ancho + ((k + x) % 4 === 0 ? 1 : 0);
      }
    }
  }

  function mostrador(ctx, px, py, x, y, escena) {
    const izq = letra(x - 1, y) !== 'L';
    const der = letra(x + 1, y) !== 'L';
    rect(ctx, px, py + 15, T, 2, SOMBRA);
    rect(ctx, px, py + 5, T, 10, '#1f4e5a');
    rect(ctx, px, py + 10, T, 1, '#2d6573');
    rect(ctx, px, py + 2, T, 4, '#e9efef');
    rect(ctx, px, py + 2, T, 1, '#ffffff');
    rect(ctx, px, py + 6, T, 1, '#173f49');
    if (izq) rect(ctx, px, py + 2, 1, 13, '#173f49');
    if (der) {
      rect(ctx, px + T - 1, py + 2, 1, 13, '#173f49');
      rect(ctx, px + 9, py + 1, 4, 2, '#c9a24a');
      rect(ctx, px + 10, py, 2, 1, '#e6c46a');
    }
    if (!izq && !der) {
      rect(ctx, px + 3, py - 4, 10, 6, '#222b30');
      rect(ctx, px + 4, py - 3, 8, 4, '#5fb8c9');
      rect(ctx, px + 5, py - 2, 3, 1, '#d6f3f7');
      rect(ctx, px + 7, py + 2, 2, 1, '#222b30');
      if (escena.ticket) avisoTicket(ctx, px, py, escena);
    }
  }

  function telefono(ctx, px, py, escena) {
    rect(ctx, px + 2, py + 15, 12, 2, SOMBRA);
    rect(ctx, px + 2, py + 6, 12, 8, '#8a5a3a');
    rect(ctx, px + 2, py + 6, 12, 2, '#a06c45');
    rect(ctx, px + 3, py + 14, 2, 2, '#6a4429');
    rect(ctx, px + 11, py + 14, 2, 2, '#6a4429');
    const sonando = escena.sonando && !escena.reducido;
    const v = sonando ? (Math.floor(escena.t * 20) % 2 ? 1 : -1) : 0;
    rect(ctx, px + 4 + v, py + 3, 8, 5, '#2d3338');
    rect(ctx, px + 5 + v, py + 4, 2, 1, '#5fb8c9');
    rect(ctx, px + 8 + v, py + 4, 3, 3, '#4a545b');
    rect(ctx, px + 3 + v, py + 1, 10, 2, '#3d454b');
    if (escena.sonando && (escena.reducido || Math.floor(escena.t * 4) % 2 === 0)) {
      rect(ctx, px, py, 1, 3, '#f5b65c');
      rect(ctx, px + T - 1, py, 1, 3, '#f5b65c');
      rect(ctx, px - 2, py - 1, 1, 5, '#f5b65c');
      rect(ctx, px + T + 1, py - 1, 1, 5, '#f5b65c');
    }
  }

  const COLOR_NIVEL = { alto: '#5fe08a', medio: '#f5b65c', bajo: '#ff5a4a' };

  /** Computadora de indicadores: una barra por indicador, del color de su nivel; parpadea si hay cambios sin revisar. */
  function computadoraIndicadores(ctx, px, py, x, y, escena) {
    cubierta(ctx, px, py, x, y);
    const indicadores = escena.indicadores || [];
    const encendida = escena.reducido || Math.floor(escena.t * 3) % 2 === 0;
    const aviso = escena.indicadoresNuevos && encendida;
    rect(ctx, px + 1, py - 5, 14, 11, aviso ? '#f5b65c' : '#222b30');
    rect(ctx, px + 2, py - 4, 12, 9, '#0f2c38');
    indicadores.forEach(function (indicador, i) {
      const alto = Math.max(1, Math.round(indicador.proporcion * 7));
      rect(ctx, px + 3 + i * 3, py + 4 - alto, 2, alto, COLOR_NIVEL[indicador.nivel] || COLOR_NIVEL.medio);
    });
    rect(ctx, px + 2, py + 4, 12, 1, '#1d4a5a');
    if (escena.indicadoresNuevos) { // signo de "hay novedades" en la esquina
      rect(ctx, px + 12, py - 7, 4, 4, '#182024');
      rect(ctx, px + 13, py - 6, 2, 2, encendida ? '#f5b65c' : '#8a5a1a');
    }
    rect(ctx, px + 7, py + 6, 2, 2, '#222b30');
    rect(ctx, px + 4, py + 9, 8, 2, '#e3e6e6');
    rect(ctx, px + 4, py + 9, 8, 1, '#f4f6f6');
  }

  function plantaSeca(x, y, escena) {
    const estado = oficinaDe(x, y, escena.oficinas);
    return Boolean(estado) && estado.dano >= 2;
  }

  const MUEBLES = {
    c: function (ctx, px, py, x, y, escena) {
      cubierta(ctx, px, py, x, y);
      pantallaEncendida(ctx, px, py, escena, x);
      if (escena.correo && x === ESCRITORIO[0] && y === ESCRITORIO[1]) avisoCorreo(ctx, px, py, escena);
    },
    b: function (ctx, px, py, x, y) {
      cubierta(ctx, px, py, x, y);
      rect(ctx, px + 3, py + 3, 10, 9, '#38434a');
      rect(ctx, px + 4, py + 4, 8, 1, '#4b565d');
      rect(ctx, px + 7, py + 12, 2, 1, '#2c3439');
    },
    d: function (ctx, px, py, x, y) { cubierta(ctx, px, py, x, y); cosasDeEscritorio(ctx, px, py, x, y); },
    T: function (ctx, px, py, x, y) { mesa(ctx, px, py, x, y); },
    S: function (ctx, px, py, x, y, escena) { rack(ctx, px, py, x, escena); },
    M: function (ctx, px, py, x, y, escena) { monitores(ctx, px, py, x, escena); },
    P: function (ctx, px, py, x, y, escena) { planta(ctx, px, py, plantaSeca(x, y, escena)); },
    A: function (ctx, px, py, x, y, escena) { acuario(ctx, px, py, x, y, escena); },
    F: function (ctx, px, py, x, y) { sofa(ctx, px, py, x, y); },
    K: function (ctx, px, py, x, y, escena) { cafetera(ctx, px, py, escena); },
    H: function (ctx, px, py, x, y) { librero(ctx, px, py, x, y); },
    L: function (ctx, px, py, x, y, escena) { mostrador(ctx, px, py, x, y, escena); },
    t: function (ctx, px, py, x, y, escena) { telefono(ctx, px, py, escena); },
    I: computadoraIndicadores,
    R: function (ctx, px, py, x, y, escena) { utileria.impresora(ctx, px, py, utileria.conPista(escena, 'impresora')); },
    U: function (ctx, px, py, x, y, escena) { utileria.papelera(ctx, px, py, utileria.conPista(escena, 'papelera')); },
  };

  function esMueble(l) {
    return Object.prototype.hasOwnProperty.call(MUEBLES, l);
  }

  /**
   * @param {{ t: number, reducido: boolean, sonando: boolean, alerta: boolean, correo: boolean, ticket: boolean,
   *   oficinas: object|null, indicadores?: Array<{ proporcion: number, nivel: string }>, indicadoresNuevos?: boolean }} escena
   *   sonando/alerta/correo/ticket: pistas de casos pendientes; proporcion: valor del indicador entre 0 y 1
   *   pistas?: Set con los ids de objetos que tienen algo por descubrir (investigaciones ocultas)
   */
  function dibujarMueble(ctx, l, x, y, escena) {
    MUEBLES[l](ctx, x * T, y * T, x, y, escena);
    utileria.dibujarDetalle(ctx, x, y, escena);
  }

  /**
   * Rótulos de las habitaciones; se dibujan con el lienzo ya escalado para que el texto sea nítido.
   * @param {(letrero: {x: number, y: number}) => number} [opacidad]  0 = oculto, 1 = a la vista
   */
  function dibujarLetreros(ctx, opacidad) {
    ctx.font = '700 4px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    oficina.LETREROS.forEach(function (letrero) {
      const alfa = opacidad ? opacidad(letrero) : 1;
      if (alfa <= 0) return;
      const ancho = Math.ceil(ctx.measureText(letrero.texto).width) + 5;
      const cx = letrero.x * T;
      const cy = letrero.y * T + 8;
      ctx.globalAlpha = alfa;
      rect(ctx, cx - ancho / 2, cy - 3, ancho, 6.5, '#1f4e5a');
      rect(ctx, cx - ancho / 2, cy + 3.5, ancho, 0.6, 'rgba(0, 0, 0, 0.35)');
      ctx.fillStyle = '#fdfaf3';
      ctx.fillText(letrero.texto, cx, cy + 0.4);
      ctx.globalAlpha = 1;
    });
  }

  /** Luz según la hora del día y, si hay una alerta de seguridad pendiente, un pulso rojo de alarma. */
  function dibujarTinte(ctx, momento, alarma, t, reducido) {
    const tinte = TINTE_POR_MOMENTO[momento];
    if (tinte) rect(ctx, 0, 0, oficina.ANCHO * T, oficina.ALTO * T, tinte);
    if (alarma && !reducido) {
      rect(ctx, 0, 0, oficina.ANCHO * T, oficina.ALTO * T, 'rgba(255, 40, 40, ' + (0.03 + 0.03 * Math.sin(t * 3)).toFixed(3) + ')');
    }
  }

  return Object.freeze({
    crearCapaFija: crearCapaFija,
    dibujarMueble: dibujarMueble,
    dibujarLetreros: dibujarLetreros,
    dibujarTinte: dibujarTinte,
    /** Detalles de investigaciones en objetos de muro, como el pizarrón (ver js/ui/utileria.js). */
    dibujarDetallesDeMuro: utileria.dibujarDetallesDeMuro,
    esMueble: esMueble,
  });
})(JUEGO.oficina, JUEGO.zonas, JUEGO.config, JUEGO.utileria);
