/*
 * Controlador: guarda el estado actual, traduce los clics en llamadas al motor
 * y muestra la pantalla que corresponde a cada fase.
 */
/* global JUEGO */
(function (JUEGO) {
  'use strict';

  const { config, motor, actos, ui, pantallas, fundamentos } = JUEGO;
  const elementos = {
    principal: document.getElementById('principal'),
    tablero: document.getElementById('tablero'),
    progreso: document.getElementById('progreso'),
    anuncio: document.getElementById('anuncio'),
    contador: document.getElementById('contador-expediente'),
    listaExpediente: document.getElementById('lista-expediente'),
  };

  let estado = motor.crearEstado();

  function abrirDialogo(id) {
    const dialogo = document.getElementById(id);
    if (id === 'dialogo-expediente') pintarExpediente();
    if (dialogo && !dialogo.open) dialogo.showModal();
  }

  function anunciar(texto) {
    elementos.anuncio.textContent = '';
    window.setTimeout(function () { elementos.anuncio.textContent = texto; }, 50);
  }

  function mostrarError(error) {
    console.error('[Oficial de Cumplimiento]', error);
    elementos.principal.replaceChildren(ui.el('section', { clase: 'pantalla pantalla--error' }, [
      ui.el('h1', { clase: 'pantalla__titulo', texto: 'Algo salió mal', atributos: { tabindex: '-1' } }),
      ui.el('p', { texto: 'Ocurrió un error inesperado en el juego. Puedes reiniciar la partida; si el problema continúa, avisa al equipo desarrollador.' }),
      ui.boton('Reiniciar', function () { estado = motor.crearEstado(); pintar(); }, 'primario'),
    ]));
  }

  /* Tras cambiar de pantalla se ignoran los clics por un instante: un doble clic en una opción
     no debe caer en el botón "Continuar" de la pantalla siguiente y saltarse la retroalimentación. */
  const PAUSA_ENTRE_TRANSICIONES_MS = 400;
  let bloqueadoHasta = 0;

  /** Ejecuta una transición del motor y vuelve a pintar; atrapa cualquier error. */
  function transicion(funcion) {
    return function () {
      const ahora = Date.now();
      if (ahora < bloqueadoHasta) return;
      bloqueadoHasta = ahora + PAUSA_ENTRE_TRANSICIONES_MS;
      try {
        estado = funcion.apply(null, arguments);
        pintar();
      } catch (error) {
        mostrarError(error);
      }
    };
  }

  const acciones = {
    comenzar: transicion(function () { return motor.comenzar(estado); }),
    iniciarActo: transicion(function () { return motor.iniciarActo(estado, actos); }),
    elegir: transicion(function (opcionId) { return motor.elegirOpcion(estado, motor.casoActual(estado, actos), opcionId); }),
    dictaminar: transicion(function (respuestas) { return motor.resolverClasificacion(estado, motor.casoActual(estado, actos), respuestas); }),
    reconocer: transicion(function () { return motor.reconocerEvento(estado, motor.casoActual(estado, actos)); }),
    avanzar: transicion(function () { return motor.avanzar(estado, actos); }),
    reintentar: transicion(function () { return motor.reintentarActo(estado); }),
    reiniciar: transicion(function () { return motor.crearEstado(); }),
    comoJugar: function () { abrirDialogo('dialogo-como-jugar'); },
    abrirExpediente: function () { abrirDialogo('dialogo-expediente'); },
  };

  function pintarEncabezado() {
    const enPartida = estado.fase !== 'portada';
    elementos.tablero.hidden = !enPartida;
    elementos.progreso.hidden = !enPartida;
    elementos.contador.textContent = String(estado.fundamentosVistos.length);
    if (!enPartida) return;
    ui.actualizarTablero(elementos.tablero, estado.indicadores);
    const p = motor.progreso(estado, actos);
    const acto = actos[estado.actoIdx];
    const enCasos = estado.fase === 'caso' || estado.fase === 'retroalimentacion';
    elementos.progreso.textContent = 'Acto ' + p.acto + ' de ' + p.totalActos
      + (enCasos ? ' · Caso ' + p.caso + ' de ' + p.totalCasos : '')
      + ' · Unidad ' + acto.unidad + ': ' + config.unidades[acto.unidad];
  }

  /** Describe los cambios de indicadores en texto, p. ej. "Finanzas -10, Reputación +6". */
  function describirEfectos(efectos) {
    return config.indicadores
      .filter(function (i) { return efectos && efectos[i.id]; })
      .map(function (i) { return i.nombre + ' ' + ui.formatoEfecto(efectos[i.id]); })
      .join(', ');
  }

  /** Anuncia a lectores de pantalla el resultado de cada caso y las crisis. */
  function anunciarResultado() {
    if (estado.fase === 'crisis') {
      const id = motor.indicadorEnCrisis(estado.indicadores);
      const indicador = config.indicadores.find(function (i) { return i.id === id; });
      anunciar('Crisis: ' + indicador.nombre + ' llegó a cero.');
      return;
    }
    if (estado.fase !== 'retroalimentacion') return;
    const resultado = estado.ultimoResultado;
    const efectos = describirEfectos(resultado.efectos);
    const titulo = resultado.calificacion
      ? config.calificaciones[resultado.calificacion][resultado.tipo === 'clasificacion' ? 'dictamen' : 'decision']
      : 'Consecuencia de una decisión anterior';
    anunciar(titulo + (efectos ? '. Indicadores: ' + efectos + '.' : '.'));
  }

  function pintar() {
    pintarEncabezado();
    elementos.principal.replaceChildren(pantallas[estado.fase](estado, actos, acciones));
    const titulo = elementos.principal.querySelector('.pantalla__titulo');
    if (titulo) titulo.focus();
    window.scrollTo(0, 0);
    anunciarResultado();
  }

  function pintarExpediente() {
    const vistos = estado.fundamentosVistos;
    if (vistos.length === 0) {
      elementos.listaExpediente.replaceChildren(ui.el('p', { clase: 'nota', texto: 'Aún no has descubierto fundamentos. Aparecerán aquí conforme resuelvas casos.' }));
      return;
    }
    const grupos = Object.keys(config.categoriasFundamentos).map(function (categoria) {
      const ids = vistos.filter(function (id) { return fundamentos[id].categoria === categoria; });
      if (ids.length === 0) return null;
      return ui.el('section', { clase: 'expediente__grupo' }, [
        ui.el('h3', { texto: config.categoriasFundamentos[categoria] + ' (' + ids.length + ')' }),
        ui.listaFundamentos(ids),
      ]);
    });
    elementos.listaExpediente.replaceChildren.apply(elementos.listaExpediente, grupos.filter(Boolean));
  }

  document.querySelectorAll('[data-abrir]').forEach(function (boton) {
    boton.addEventListener('click', function () { abrirDialogo(boton.dataset.abrir); });
  });

  // Cerrar un diálogo al hacer clic en el fondo (fuera del recuadro, no en su relleno).
  document.querySelectorAll('dialog').forEach(function (dialogo) {
    dialogo.addEventListener('click', function (evento) {
      if (evento.target !== dialogo) return;
      const r = dialogo.getBoundingClientRect();
      const dentro = evento.clientX >= r.left && evento.clientX <= r.right && evento.clientY >= r.top && evento.clientY <= r.bottom;
      if (!dentro) dialogo.close();
    });
  });

  try {
    pintar();
  } catch (error) {
    mostrarError(error);
  }
})(JUEGO);
