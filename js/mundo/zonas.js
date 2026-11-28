/*
 * Habitaciones de la oficina: a qué zona pertenece cada casilla y qué zonas alcanza a ver la
 * persona jugadora desde donde está. La vista 2D "carga" (revela) cada zona al acercarse a ella.
 * Solo datos y funciones puras (sin DOM): se prueba con Node en tests/zonas.test.js.
 */
/* global JUEGO */
JUEGO.zonas = (function (oficina, congelar) {
  'use strict';

  /** Cada zona se reconoce por una casilla de su piso; el resto de sus casillas se obtiene por relleno. */
  const ZONAS = [
    { id: 'recepcion', nombre: 'Recepción', semilla: [3, 12] },
    { id: 'pasillo', nombre: 'Pasillo', semilla: [12, 7] },
    { id: 'juntas', nombre: 'Sala de juntas', semilla: [1, 1] },
    { id: 'equipo', nombre: 'Área de equipo', semilla: [12, 3] },
    { id: 'servidores', nombre: 'Cuarto de servidores', semilla: [22, 4] },
    { id: 'cumplimiento', nombre: 'Tu oficina de Cumplimiento', semilla: [10, 13] },
    { id: 'direccion', nombre: 'Dirección', semilla: [16, 12] },
    { id: 'soporte', nombre: 'Soporte', semilla: [24, 12] },
  ].map(congelar);

  const VECINOS = [[0, 1], [-1, 0], [1, 0], [0, -1]]; // primero abajo: el piso "bajo" un mueble es el de enfrente

  function dentro(x, y) {
    return x >= 0 && y >= 0 && x < oficina.ANCHO && y < oficina.ALTO;
  }

  function esMuro(x, y) {
    return Boolean(oficina.LEYENDA[oficina.letra(x, y)].muro);
  }

  function esPiso(x, y) {
    return Boolean(oficina.LEYENDA[oficina.letra(x, y)].piso);
  }

  /** Tipo de piso de una casilla; un mueble o la entrada toman el piso de su vecino. */
  function tipoDePiso(x, y) {
    if (esPiso(x, y)) return oficina.letra(x, y);
    const vecino = VECINOS.map(function (d) { return [x + d[0], y + d[1]]; })
      .find(function (v) { return esPiso(v[0], v[1]); });
    return vecino ? oficina.letra(vecino[0], vecino[1]) : null;
  }

  /** Une las casillas vecinas con el mismo tipo de piso; los muros y el cambio de piso separan zonas. */
  function rellenar(asignacion, semilla, indice) {
    if (asignacion[semilla[1]][semilla[0]] !== -1) return; // la semilla ya pertenece a otra zona (lo detectan las pruebas)
    const tipo = tipoDePiso(semilla[0], semilla[1]);
    const cola = [semilla];
    asignacion[semilla[1]][semilla[0]] = indice;
    for (let i = 0; i < cola.length; i += 1) {
      VECINOS.forEach(function (d) {
        const x = cola[i][0] + d[0];
        const y = cola[i][1] + d[1];
        if (!dentro(x, y) || esMuro(x, y) || asignacion[y][x] !== -1 || tipoDePiso(x, y) !== tipo) return;
        asignacion[y][x] = indice;
        cola.push([x, y]);
      });
    }
  }

  const ZONA_POR_CASILLA = (function () {
    const asignacion = [];
    for (let y = 0; y < oficina.ALTO; y += 1) asignacion.push(new Array(oficina.ANCHO).fill(-1));
    ZONAS.forEach(function (zona, indice) { rellenar(asignacion, zona.semilla, indice); });
    return congelar(asignacion.map(congelar));
  })();

  /** Índice de la zona de una casilla (en ZONAS), o -1 si es muro o está fuera del mapa. */
  function zonaDe(x, y) {
    return dentro(x, y) ? ZONA_POR_CASILLA[y][x] : -1;
  }

  /**
   * Zonas que se alcanzan a ver desde una casilla: búsqueda en anchura que no atraviesa muros
   * (sí pasa sobre muebles) hasta "alcance" pasos.
   * @returns {Array<{ zona: number, origen: [number, number], distancia: number }>}
   *   primera casilla vista de cada zona, en el orden en que se descubren
   */
  function zonasAlAlcance(x, y, alcance) {
    if (zonaDe(x, y) === -1) return [];
    const vistas = new Set([x + ',' + y]);
    const halladas = new Map();
    let frontera = [[x, y]];
    for (let distancia = 0; distancia <= alcance && frontera.length > 0; distancia += 1) {
      const siguiente = [];
      frontera.forEach(function (c) {
        const zona = zonaDe(c[0], c[1]);
        if (!halladas.has(zona)) halladas.set(zona, { zona: zona, origen: c, distancia: distancia });
        VECINOS.forEach(function (d) {
          const v = [c[0] + d[0], c[1] + d[1]];
          const clave = v[0] + ',' + v[1];
          if (vistas.has(clave) || zonaDe(v[0], v[1]) === -1) return;
          vistas.add(clave);
          siguiente.push(v);
        });
      });
      frontera = siguiente;
    }
    return Array.from(halladas.values());
  }

  /** Id de la zona donde ocurre un caso (según su destino en la oficina), o null. */
  function zonaDeDestino(destino) {
    const zona = zonaDe(destino.marca[0], destino.marca[1]);
    return zona === -1 ? null : ZONAS[zona].id;
  }

  return congelar({
    ZONAS: congelar(ZONAS),
    zonaDe: zonaDe,
    zonasAlAlcance: zonasAlAlcance,
    zonaDeDestino: zonaDeDestino,
  });
})(JUEGO.oficina, JUEGO.congelar);
