/*
 * Tu computadora (la de las barras de colores, en tu oficina de Cumplimiento): indicadores de la
 * empresa con lo que cambió desde la última revisión, monedas, prestigio de la oficina y la tienda
 * para mejorar o reparar cada oficina. Solo pinta y avisa: las compras las hace el motor (js/app.js).
 */
/* global JUEGO */
JUEGO.computadora = (function (config, motor, economia, zonas, ui) {
  'use strict';

  const reglas = config.economia;
  const el = ui.el;

  function nombreOficina(id) {
    const zona = zonas.ZONAS.find(function (z) { return z.id === id; });
    return zona ? zona.nombre : id;
  }

  /** Cuánto prestigio falta para el siguiente nivel de clientes (null si ya se tiene el máximo). */
  function faltaParaSiguienteNivel(oficinas) {
    const nivel = economia.nivelClientes(oficinas);
    const siguiente = reglas.prestigioPorNivelCliente[nivel];
    return siguiente === undefined ? null : siguiente - economia.prestigio(oficinas);
  }

  /**
   * @param {{ tablero: HTMLElement, resumen: HTMLElement, oficinas: HTMLElement }} elementos
   * @param {{ mejorar: (id: string) => void, reparar: (id: string) => void }} acciones
   */
  function crear(elementos, acciones) {
    /* Indicadores en la última revisión (null: aún no hay referencia). */
    let revisados = null;

    function copia(estado) { return Object.assign({}, estado.indicadores); }

    /** La primera vez, los valores iniciales sirven de referencia para mostrar los cambios. */
    function asegurarReferencia(estado) {
      if (revisados) return;
      revisados = copia(estado);
      ui.actualizarTablero(elementos.tablero, estado.indicadores);
    }

    function hayNovedades(estado) {
      return Boolean(revisados) && config.indicadores.some(function (i) { return estado.indicadores[i.id] !== revisados[i.id]; });
    }

    /** Lo que muestra la pantalla de la computadora en la oficina: una barra por indicador y si hay novedades. */
    function pantalla(estado) {
      asegurarReferencia(estado);
      return {
        indicadores: config.indicadores.map(function (i) {
          const valor = estado.indicadores[i.id];
          return { proporcion: valor / config.maximo, nivel: ui.nivel(valor) };
        }),
        nuevos: hayNovedades(estado),
      };
    }

    function dato(icono, etiqueta, valor) {
      return el('li', { clase: 'computadora__dato' }, [
        el('span', { clase: 'computadora__icono', texto: icono, atributos: { 'aria-hidden': 'true' } }),
        el('span', { clase: 'computadora__etiqueta', texto: etiqueta }),
        el('strong', { clase: 'computadora__valor', texto: valor }),
      ]);
    }

    function pintarResumen(estado, contenido) {
      const p = motor.progreso(estado, contenido);
      const nivel = economia.nivelClientes(estado.oficinas);
      const falta = faltaParaSiguienteNivel(estado.oficinas);
      elementos.resumen.replaceChildren(
        el('ul', { clase: 'computadora__datos' }, [
          dato('🪙', 'Monedas', String(estado.monedas)),
          dato('🏢', 'Prestigio de la oficina', String(economia.prestigio(estado.oficinas))),
          dato('💼', 'Clientes que atraes', config.nivelesCliente[nivel]),
          dato('📋', 'Casos atendidos', p.resueltos + ' de ' + p.total),
        ]),
        el('p', {
          clase: 'nota',
          texto: falta === null
            ? 'Tu oficina ya atrae a los mejores clientes. Mantenla sin daños para conservarlos.'
            : 'Te faltan ' + falta + ' puntos de prestigio para atraer clientes de nivel "' + config.nivelesCliente[nivel + 1] + '". Cada nivel de mejora suma un punto y cada daño resta uno.',
        })
      );
    }

    function botonCompra(texto, habilitado, accion, etiqueta) {
      const boton = ui.boton(texto, accion, 'secundario');
      boton.classList.add('tienda__boton');
      boton.setAttribute('aria-label', etiqueta);
      if (!habilitado) boton.disabled = true;
      return boton;
    }

    function filaOficina(estado, id, puedeComprar) {
      const o = estado.oficinas[id];
      const nombre = nombreOficina(id);
      const costo = economia.costoMejora(estado.oficinas, id);
      const botones = [
        costo === null
          ? el('span', { clase: 'tienda__maximo', texto: 'Nivel máximo' })
          : botonCompra('Mejorar · ' + costo + ' 🪙', puedeComprar && estado.monedas >= costo,
            function () { acciones.mejorar(id); }, 'Mejorar ' + nombre + ' por ' + costo + ' monedas'),
      ];
      if (o.dano > 0) {
        botones.push(botonCompra('Reparar · ' + reglas.costoReparacion + ' 🪙', puedeComprar && estado.monedas >= reglas.costoReparacion,
          function () { acciones.reparar(id); }, 'Reparar ' + nombre + ' por ' + reglas.costoReparacion + ' monedas'));
      }
      const estrellas = '★'.repeat(o.nivel) + '☆'.repeat(reglas.nivelMaximo - o.nivel);
      return el('li', { clase: 'tienda__fila' + (o.dano > 0 ? ' tienda__fila--danada' : '') }, [
        el('div', { clase: 'tienda__info' }, [
          el('span', { clase: 'tienda__nombre', texto: nombre }),
          el('span', { clase: 'tienda__nivel', texto: estrellas, atributos: { role: 'img', 'aria-label': 'Nivel ' + o.nivel + ' de ' + reglas.nivelMaximo } }),
          o.dano > 0 ? el('span', { clase: 'tienda__dano', texto: '⚠️ Daños: ' + o.dano }) : null,
        ]),
        el('div', { clase: 'tienda__botones' }, botones),
      ]);
    }

    function pintarTienda(estado, puedeComprar) {
      elementos.oficinas.replaceChildren(
        el('ul', { clase: 'tienda' }, reglas.oficinas.map(function (id) { return filaOficina(estado, id, puedeComprar); })),
        puedeComprar ? '' : el('p', { clase: 'nota', texto: 'Las mejoras y reparaciones se hacen mientras exploras la oficina.' })
      );
    }

    /**
     * Abre la revisión: actualiza los indicadores (resaltando lo que cambió), el resumen y la tienda.
     * @param {boolean} puedeComprar  solo mientras se explora la oficina
     */
    function revisar(estado, contenido, puedeComprar) {
      asegurarReferencia(estado);
      ui.actualizarTablero(elementos.tablero, estado.indicadores);
      revisados = copia(estado);
      pintarResumen(estado, contenido);
      pintarTienda(estado, puedeComprar);
    }

    /** Tras una compra: monedas y tienda al día, sin volver a marcar los indicadores como revisados. */
    function refrescar(estado, contenido, puedeComprar) {
      pintarResumen(estado, contenido);
      pintarTienda(estado, puedeComprar);
    }

    function reiniciar() {
      revisados = null;
      elementos.tablero.replaceChildren();
    }

    return Object.freeze({ pantalla: pantalla, revisar: revisar, refrescar: refrescar, reiniciar: reiniciar });
  }

  return Object.freeze({ crear: crear, nombreOficina: nombreOficina });
})(JUEGO.config, JUEGO.motor, JUEGO.economia, JUEGO.zonas, JUEGO.ui);
