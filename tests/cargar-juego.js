/*
 * Carga los scripts del juego en el mismo orden que index.html, dentro de un
 * contexto aislado de Node (vm), para probar motor y contenido sin navegador.
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const RAIZ = path.join(__dirname, '..');
const SCRIPTS_DE_INTERFAZ = /^js\/(ui\/|app\.js)/;

function scriptsDeIndex() {
  const html = fs.readFileSync(path.join(RAIZ, 'index.html'), 'utf8');
  return [...html.matchAll(/<script\s+src="([^"]+)"/g)].map((coincidencia) => coincidencia[1]);
}

/** Devuelve el objeto global JUEGO con config, fundamentos, actos y motor. */
function cargarJuego() {
  const contexto = vm.createContext({ console });
  scriptsDeIndex()
    .filter((ruta) => !SCRIPTS_DE_INTERFAZ.test(ruta))
    .forEach((ruta) => {
      const codigo = fs.readFileSync(path.join(RAIZ, ruta), 'utf8');
      vm.runInContext(codigo, contexto, { filename: ruta });
    });
  return contexto.JUEGO;
}

/** Copia un valor creado en otro contexto a objetos simples comparables con assert. */
function plano(valor) {
  return JSON.parse(JSON.stringify(valor));
}

module.exports = { cargarJuego, plano, scriptsDeIndex };
