'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { cargarJuego, plano } = require('./cargar-juego');

const { camara } = cargarJuego();

test('escalaPara elige un zoom entero según el lado corto de la pantalla', () => {
  assert.equal(camara.escalaPara(1920, 930, 16), 6, 'escritorio: ~10 casillas de alto');
  assert.equal(camara.escalaPara(1170, 2142, 16), 7, 'celular vertical: ~10 casillas de ancho');
  assert.equal(camara.escalaPara(100, 100, 16), 1, 'nunca menos de 1');
  assert.equal(camara.escalaPara(0, 0, 16), 1);
});

test('encuadrar centra en el foco y no se sale del mundo', () => {
  assert.equal(camara.encuadrar(200, 100, 416, 0), 150, 'centrado en el foco');
  assert.equal(camara.encuadrar(10, 200, 416, 0), 0, 'se detiene en el borde inicial');
  assert.equal(camara.encuadrar(410, 200, 416, 0), 216, 'se detiene en el borde final');
  assert.equal(camara.encuadrar(50, 500, 416, 0), -42, 'si el mundo cabe completo, lo centra');
});

test('encuadrar respeta el margen inferior que tapa la tarjeta del caso', () => {
  const y = camara.encuadrar(250, 100, 256, 40);
  assert.equal(y, 196, 'el final del mundo queda justo encima del margen');
  assert.equal(y + (100 - 40), 256);
  assert.equal(camara.encuadrar(0, 100, 256, 40), 0);
});

test('seguir se acerca suavemente a la meta sin pasarse', () => {
  assert.equal(camara.seguir(0, 100, 0), 0, 'sin tiempo no se mueve');
  const paso = camara.seguir(0, 100, 1 / 60);
  assert.ok(paso > 0 && paso < 100, 'avanza una fracción');
  let x = 0;
  for (let i = 0; i < 600; i += 1) {
    x = camara.seguir(x, 100, 1 / 60);
    assert.ok(x <= 100, 'nunca se pasa de la meta');
  }
  assert.equal(x, 100, 'termina exactamente en la meta');
});

test('puntoEnBorde ubica el indicador de un objetivo fuera de la vista', () => {
  const caja = { x: 0, y: 0, ancho: 100, alto: 60 };
  assert.equal(camara.puntoEnBorde({ x: 50, y: 30 }, caja, 8), null, 'dentro de la vista no hay indicador');

  const derecha = camara.puntoEnBorde({ x: 300, y: 30 }, caja, 8);
  assert.deepEqual(plano({ x: derecha.x, y: derecha.y }), { x: 92, y: 30 });
  assert.ok(Math.abs(derecha.angulo) < 1e-9, 'apunta a la derecha');

  const arribaIzquierda = camara.puntoEnBorde({ x: -100, y: -100 }, caja, 8);
  assert.deepEqual(plano({ x: arribaIzquierda.x, y: arribaIzquierda.y }), { x: 8, y: 8 });
  assert.ok(arribaIzquierda.angulo < -Math.PI / 2 && arribaIzquierda.angulo > -Math.PI, 'apunta arriba a la izquierda');
});
