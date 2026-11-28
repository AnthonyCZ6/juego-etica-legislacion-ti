'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { cargarJuego, plano } = require('./cargar-juego');

const { oficina, zonas } = cargarJuego();

const indiceDe = (id) => zonas.ZONAS.findIndex((z) => z.id === id);
const idEn = (x, y) => (zonas.zonaDe(x, y) === -1 ? null : zonas.ZONAS[zonas.zonaDe(x, y)].id);
const idsAlAlcance = (x, y, alcance) => plano(zonas.zonasAlAlcance(x, y, alcance).map((z) => zonas.ZONAS[z.zona].id).sort());

test('cada casilla que no es muro pertenece a una zona y los muros a ninguna', () => {
  for (let y = 0; y < oficina.ALTO; y += 1) {
    for (let x = 0; x < oficina.ANCHO; x += 1) {
      const muro = Boolean(oficina.LEYENDA[oficina.letra(x, y)].muro);
      if (muro) assert.equal(zonas.zonaDe(x, y), -1, `el muro (${x}, ${y}) no debe tener zona`);
      else assert.ok(zonas.zonaDe(x, y) >= 0, `la casilla (${x}, ${y}) "${oficina.letra(x, y)}" no tiene zona`);
    }
  }
  assert.equal(zonas.zonaDe(-1, 4), -1, 'fuera del mapa no hay zona');
});

test('cada zona tiene identificador y nombre únicos, y su semilla no cae en otra zona', () => {
  const ids = zonas.ZONAS.map((z) => z.id);
  assert.equal(new Set(ids).size, ids.length);
  zonas.ZONAS.forEach((z, i) => {
    assert.ok(z.nombre.trim(), `${z.id}: falta el nombre`);
    assert.equal(zonas.zonaDe(z.semilla[0], z.semilla[1]), i, `la semilla de ${z.id} pertenece a otra zona`);
  });
});

test('las habitaciones quedan separadas por sus muros y el pasillo incluye sus puertas', () => {
  assert.equal(idEn(oficina.INICIO.x, oficina.INICIO.y), 'recepcion');
  assert.equal(idEn(oficina.SILLA_PROPIA.x, oficina.SILLA_PROPIA.y), 'cumplimiento');
  assert.equal(idEn(oficina.CABECERA.x, oficina.CABECERA.y), 'juntas');
  const zonaDePersona = (id) => {
    const p = oficina.PERSONAS.find((persona) => persona.id === id);
    return idEn(p.x, p.y);
  };
  assert.equal(zonaDePersona('lucia'), 'direccion');
  assert.equal(zonaDePersona('karla'), 'equipo');
  assert.equal(zonaDePersona('sofia'), 'soporte');
  oficina.LUGARES.monitoreo.area.forEach(([x, y]) => assert.equal(idEn(x, y), 'servidores'));
  [[3, 9], [10, 9], [3, 6], [21, 6], [1, 7]].forEach(([x, y]) => assert.equal(idEn(x, y), 'pasillo', `(${x}, ${y}) debe ser pasillo`));
  assert.equal(idEn(3, 15), 'recepcion', 'la entrada es parte de la recepción');
});

test('zonasAlAlcance revela la habitación al acercarse a su puerta y devuelve por dónde se entra', () => {
  assert.deepEqual(idsAlAlcance(oficina.INICIO.x, oficina.INICIO.y, 3), ['recepcion']);

  const desdeRecepcion = zonas.zonasAlAlcance(3, 10, 3);
  const pasillo = desdeRecepcion.find((z) => z.zona === indiceDe('pasillo'));
  assert.ok(pasillo, 'junto a la puerta se ve el pasillo');
  assert.deepEqual(plano(pasillo.origen), [3, 9]);
  assert.equal(pasillo.distancia, 1);

  const juntas = zonas.zonasAlAlcance(3, 7, 3).find((z) => z.zona === indiceDe('juntas'));
  assert.ok(juntas, 'desde el pasillo, frente a la puerta, se ve la sala de juntas');
  assert.deepEqual(plano(juntas.origen), [3, 5]);
});

test('zonasAlAlcance no ve a través de los muros', () => {
  assert.deepEqual(idsAlAlcance(12, 8, 3), ['pasillo'], 'la dirección y Cumplimiento están detrás de un muro');
  assert.deepEqual(idsAlAlcance(12, 8, 0), ['pasillo'], 'con alcance 0 solo cuenta la casilla propia');
  assert.equal(zonas.zonasAlAlcance(0, 0, 3).length, 0, 'desde un muro no se ve nada');
});
