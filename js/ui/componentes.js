/*
 * Componentes de interfaz reutilizables. Construyen el DOM con textContent:
 * el contenido nunca se inserta como HTML, así que no hay riesgo de inyección.
 */
/* global JUEGO */
JUEGO.ui = (function (config, fundamentos) {
  'use strict';

  const NIVEL_ALTO = 60;
  const NIVEL_BAJO = 30;

  /**
   * Crea un elemento.
   * @param {string} etiqueta
   * @param {{ clase?: string, texto?: string, atributos?: Record<string, string>, al?: Record<string, Function> }} [props]
   * @param {Array<Node|string|null|false>} [hijos]
   * @returns {HTMLElement}
   */
  function el(etiqueta, props, hijos) {
    const nodo = document.createElement(etiqueta);
    const p = props || {};
    if (p.clase) nodo.className = p.clase;
    if (p.texto !== undefined) nodo.textContent = p.texto;
    Object.entries(p.atributos || {}).forEach(function (par) { nodo.setAttribute(par[0], par[1]); });
    Object.entries(p.al || {}).forEach(function (par) { nodo.addEventListener(par[0], par[1]); });
    (hijos || []).forEach(function (hijo) {
      if (hijo === null || hijo === undefined || hijo === false) return;
      nodo.append(typeof hijo === 'string' ? document.createTextNode(hijo) : hijo);
    });
    return nodo;
  }

  function boton(texto, alHacerClic, variante) {
    return el('button', {
      clase: 'boton' + (variante ? ' boton--' + variante : ''),
      texto: texto,
      atributos: { type: 'button' },
      al: { click: alHacerClic },
    });
  }

  /** Divide un texto en párrafos (separados por una línea en blanco). */
  function parrafos(texto) {
    return texto.split('\n\n').map(function (parrafo) { return el('p', { texto: parrafo }); });
  }

  /** Devuelve una copia barajada (Fisher-Yates) para que la opción correcta no siempre esté en el mismo lugar. */
  function barajar(lista) {
    const copia = lista.slice();
    for (let i = copia.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const temporal = copia[i];
      copia[i] = copia[j];
      copia[j] = temporal;
    }
    return copia;
  }

  function nivel(valor) {
    if (valor >= NIVEL_ALTO) return 'alto';
    if (valor >= NIVEL_BAJO) return 'medio';
    return 'bajo';
  }

  function formatoEfecto(valor) {
    return (valor > 0 ? '+' : '') + valor;
  }

  /**
   * Crea o actualiza los medidores del tablero; resalta los que cambiaron desde la actualización
   * anterior y muestra cuánto (p. ej., "+6").
   */
  function actualizarTablero(contenedor, indicadores) {
    config.indicadores.forEach(function (indicador) {
      const valor = indicadores[indicador.id];
      let medidor = contenedor.querySelector('[data-indicador="' + indicador.id + '"]');
      if (!medidor) {
        medidor = el('div', { clase: 'medidor', atributos: { 'data-indicador': indicador.id, role: 'group', 'aria-label': indicador.nombre } }, [
          el('div', { clase: 'medidor__cabecera' }, [
            el('span', { clase: 'medidor__nombre', atributos: { title: indicador.nombre } }, [
              el('span', { texto: indicador.icono, atributos: { 'aria-hidden': 'true' } }),
              el('span', { clase: 'medidor__texto', texto: ' ' + indicador.nombre }),
            ]),
            el('span', { clase: 'medidor__cifras' }, [
              el('span', { clase: 'medidor__cambio' }),
              el('span', { clase: 'medidor__valor' }),
            ]),
          ]),
          el('div', { clase: 'medidor__barra', atributos: { 'aria-hidden': 'true' } }, [el('div', { clase: 'medidor__relleno' })]),
        ]);
        contenedor.append(medidor);
      }
      const anterior = Number(medidor.dataset.valor);
      const cambio = Number.isNaN(anterior) ? 0 : valor - anterior;
      medidor.dataset.valor = String(valor);
      medidor.dataset.nivel = nivel(valor);
      medidor.querySelector('.medidor__valor').textContent = String(valor);
      medidor.querySelector('.medidor__cambio').textContent = cambio ? formatoEfecto(cambio) : '';
      medidor.querySelector('.medidor__relleno').style.transform = 'scaleX(' + valor / config.maximo + ')';
      medidor.classList.remove('medidor--sube', 'medidor--baja');
      if (cambio) {
        void medidor.offsetWidth; // reinicia la animación
        medidor.classList.add(cambio > 0 ? 'medidor--sube' : 'medidor--baja');
      }
    });
  }

  /** Lista de efectos de una decisión, p. ej. "⚖️ Cumplimiento legal +10". */
  function chipsEfectos(efectos) {
    const visibles = config.indicadores.filter(function (i) { return efectos && efectos[i.id]; });
    if (visibles.length === 0) return el('p', { clase: 'nota', texto: 'Sin cambios en los indicadores.' });
    return el('ul', { clase: 'efectos', atributos: { 'aria-label': 'Efectos en los indicadores' } }, visibles.map(function (i) {
      const valor = efectos[i.id];
      return el('li', { clase: 'efecto efecto--' + (valor > 0 ? 'sube' : 'baja') }, [
        el('span', { texto: i.icono, atributos: { 'aria-hidden': 'true' } }),
        ' ' + i.nombre + ' ',
        el('strong', { texto: formatoEfecto(valor) }),
      ]);
    }));
  }

  function tarjetaFundamento(id) {
    const f = fundamentos[id];
    return el('li', { clase: 'fundamento' }, [
      el('p', { clase: 'fundamento__titulo', texto: f.titulo }),
      el('p', { clase: 'fundamento__referencia', texto: f.referencia }),
      el('p', { clase: 'fundamento__resumen', texto: f.resumen }),
    ]);
  }

  function listaFundamentos(ids) {
    return el('ul', { clase: 'fundamentos' }, ids.map(tarjetaFundamento));
  }

  /** Sello con la calificación ("decision" o "dictamen"). */
  function sello(calificacion, modo) {
    const datos = config.calificaciones[calificacion];
    return el('p', { clase: 'sello sello--' + calificacion }, [
      el('span', { texto: datos.icono, atributos: { 'aria-hidden': 'true' } }),
      ' ' + datos[modo || 'decision'],
    ]);
  }

  function encabezadoCaso(caso) {
    const canal = config.canales[caso.canal];
    return el('header', { clase: 'memo__encabezado' }, [
      el('p', { clase: 'memo__canal' }, [el('span', { texto: canal.icono, atributos: { 'aria-hidden': 'true' } }), ' ' + canal.nombre]),
      el('dl', { clase: 'memo__datos' }, [
        el('dt', { texto: 'De' }), el('dd', { texto: caso.remitente }),
        el('dt', { texto: 'Asunto' }), el('dd', { texto: caso.asunto }),
      ]),
    ]);
  }

  function afectados(lista) {
    if (!lista || lista.length === 0) return null;
    return el('div', { clase: 'afectados' }, [
      el('p', { clase: 'afectados__titulo', texto: 'Partes interesadas' }),
      el('ul', { clase: 'chips' }, lista.map(function (nombre) { return el('li', { clase: 'chip', texto: nombre }); })),
    ]);
  }

  return Object.freeze({
    el: el,
    boton: boton,
    parrafos: parrafos,
    barajar: barajar,
    actualizarTablero: actualizarTablero,
    nivel: nivel,
    chipsEfectos: chipsEfectos,
    listaFundamentos: listaFundamentos,
    sello: sello,
    encabezadoCaso: encabezadoCaso,
    afectados: afectados,
    formatoEfecto: formatoEfecto,
  });
})(JUEGO.config, JUEGO.fundamentos);
