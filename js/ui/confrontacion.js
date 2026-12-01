/*
 * Pantallas de las investigaciones ocultas: la confrontación (la persona responsable da excusas y
 * tú presentas la prueba de tu libreta que desmiente cada una), la retroalimentación al cerrar una
 * investigación y el resumen para el final de la partida. Mismo contrato que js/ui/pantallas.js:
 * reciben el estado (solo lectura), el juego ({ contenido }) y las acciones del controlador.
 */
/* global JUEGO */
JUEGO.vistasInvestigacion = (function (config, investigacion, oficina, ui, computadora) {
  'use strict';

  const el = ui.el;
  const reglas = config.investigaciones;

  /** Persona de la empresa (si el id no existe, se muestra tal cual en lugar de romper la pantalla). */
  function persona(id) {
    return oficina.PERSONAS.find(function (p) { return p.id === id; }) || { id: id, nombre: id };
  }

  function primerNombre(id) {
    return persona(id).nombre.split(' ')[0];
  }

  function pantalla(clase, kicker, titulo, hijos) {
    return el('section', { clase: 'pantalla ' + clase }, [
      el('p', { clase: 'pantalla__kicker', texto: kicker }),
      el('h1', { clase: 'pantalla__titulo', texto: titulo, atributos: { tabindex: '-1' } }),
    ].concat(hijos));
  }

  function linea(clase, texto, quien) {
    return el('li', { clase: 'careo__linea careo__linea--' + clase }, [
      quien ? el('span', { clase: 'careo__quien', texto: quien }) : null,
      el('p', { texto: texto }),
    ]);
  }

  // ── Confrontación ──────────────────────────────────────────────────────────
  /** Lo dicho hasta ahora: cada excusa, la prueba que presentaste y lo que admitió. */
  function transcripcion(inv, c, nombre) {
    const lineas = [linea('narracion', inv.confrontacion.apertura)];
    c.transcripcion.forEach(function (registro) {
      const afirmacion = inv.confrontacion.afirmaciones[registro.paso];
      lineas.push(linea('dice', afirmacion.dice, nombre));
      lineas.push(linea('prueba', 'Presentas: ' + investigacion.buscarPista(inv, registro.pistaId).titulo + '.', 'Tú'));
      lineas.push(linea('concede', afirmacion.concede, nombre));
    });
    return el('ol', { clase: 'careo', atributos: { 'aria-label': 'Lo que se ha dicho' } }, lineas);
  }

  /** Lo que responde la persona a una prueba equivocada y la explicación de por qué no sirvió. */
  function respuestaAlError(inv, c) {
    if (!c.respuesta || c.respuesta.tipo === 'acierto') return null;
    const texto = c.respuesta.tipo === 'invasiva' ? reglas.respuestas.invasiva : reglas.respuestas.error;
    const explicacion = investigacion.explicarError(inv, inv.confrontacion.afirmaciones[c.paso], c.respuesta.pistaId);
    return el('div', { clase: 'careo__error', atributos: { role: 'status' } }, [
      el('p', { clase: 'careo__rechazo', texto: texto }),
      el('div', { clase: 'careo__explicacion' }, [
        el('p', {}, [el('strong', { texto: 'Presentaste «' + explicacion.presentada + '». ' }), explicacion.motivo]),
        el('p', {}, [el('strong', { texto: 'Qué tendrías que demostrar: ' }), explicacion.ayuda]),
      ]),
    ]);
  }

  function margenDeError(progreso) {
    const quedan = reglas.erroresPermitidos - progreso.errores;
    const texto = quedan > 0
      ? 'Si presentas algo que no prueba nada, pierdes credibilidad. Te puedes equivocar ' + quedan + (quedan === 1 ? ' vez más.' : ' veces más.')
      : 'Ya no te queda margen: si te equivocas otra vez, la confrontación terminará sin resultados.';
    return el('p', { clase: 'nota careo__margen', texto: texto });
  }

  function botonesDeEvidencia(inv, progreso, acc) {
    return el('ul', { clase: 'evidencias' }, progreso.pistas.map(function (id) {
      const pista = investigacion.buscarPista(inv, id);
      return el('li', {}, [el('button', {
        clase: 'evidencia' + (pista.invasiva ? ' evidencia--privada' : ''),
        atributos: { type: 'button' },
        al: { click: function () { acc.presentar(id); } },
      }, [
        el('span', { clase: 'evidencia__titulo', texto: (pista.invasiva ? '🔒 ' : '') + pista.titulo }),
        el('span', { clase: 'evidencia__texto', texto: pista.texto }),
      ])]);
    }));
  }

  function propuesta(inv, nombre, acc) {
    const opciones = ui.barajar([
      { texto: inv.propuesta.aceptar, acepta: true },
      { texto: inv.propuesta.rechazar, acepta: false },
    ]);
    return [
      el('blockquote', { clase: 'careo__actual' }, [el('span', { clase: 'careo__quien', texto: nombre }), el('p', { texto: inv.propuesta.texto })]),
      el('h2', { clase: 'pregunta', texto: '¿Qué haces?' }),
      el('div', { clase: 'acciones' }, opciones.map(function (o) {
        return ui.boton(o.texto, function () { acc.responderPropuesta(o.acepta); }, 'secundario');
      })),
    ];
  }

  function confrontacion(estado, juego, acc) {
    const c = estado.confrontacion;
    const inv = juego.contenido.investigaciones.find(function (i) { return i.id === c.investigacionId; });
    const progreso = investigacion.progresoDe(estado.investigaciones, inv.id);
    const nombre = primerNombre(inv.culpable);
    const cuerpo = c.propuesta
      ? propuesta(inv, nombre, acc)
      : [
        respuestaAlError(inv, c),
        el('blockquote', { clase: 'careo__actual' }, [
          el('span', { clase: 'careo__quien', texto: nombre }),
          el('p', { texto: inv.confrontacion.afirmaciones[c.paso].dice }),
        ]),
        el('h2', { clase: 'pregunta', texto: 'Presenta la prueba de tu libreta que lo desmiente' }),
        botonesDeEvidencia(inv, progreso, acc),
        margenDeError(progreso),
        el('div', { clase: 'acciones' }, [ui.boton('Retirarte a buscar más pruebas', acc.retirarse, 'fantasma')]),
      ];
    return pantalla('pantalla--confrontacion', 'Confrontación · ' + inv.titulo, 'Hablas con ' + persona(inv.culpable).nombre, [
      transcripcion(inv, c, nombre),
    ].concat(cuerpo));
  }

  // ── Retroalimentación ──────────────────────────────────────────────────────
  /** Qué tipo de falta fue (moral, ética o ley; falta, infracción o delito) y por qué. */
  function tipoDeFalta(inv) {
    if (!inv.falta) return null;
    const tipo = reglas.tiposFalta[inv.falta.tipo];
    return el('div', { clase: 'falta falta--' + inv.falta.tipo }, [
      el('p', { clase: 'falta__tipo' }, [el('span', { clase: 'falta__etiqueta', texto: '¿Qué fue? ' }), el('strong', { texto: tipo.nombre })]),
      el('p', { clase: 'falta__descripcion', texto: tipo.descripcion }),
      el('p', { texto: inv.falta.explicacion }),
    ]);
  }

  function explicarMotivos(inv, progreso, motivos) {
    const textos = {
      resuelta: 'Reuniste pruebas y desmentiste cada excusa: la persona responsable reconoció lo que hizo.',
      fallida: inv.confrontacion.fracaso + ' Sin pruebas que sostuvieran tu acusación, el problema siguió.',
      archivada: 'Archivaste la investigación sin resolverla: el problema siguió ocurriendo.',
      invasiva: 'Revisaste algo privado (' + investigacion.pistasInvasivas(inv, progreso).map(function (id) {
        return investigacion.buscarPista(inv, id).titulo.toLowerCase();
      }).join(', ') + '). Las comunicaciones privadas son inviolables: esa información no sirve como prueba y revisarla fue otra falta.',
      acusacion: 'Acusaste sin pruebas a ' + progreso.acusaciones.map(function (id) { return persona(id).nombre; }).join(' y ') + '. Una investigación interna respeta la presunción de inocencia: primero las pruebas, después la acusación.',
      errores: 'Presentaste varias pruebas que no demostraban nada; eso le restó credibilidad a tu investigación.',
      propuesta: inv.propuesta ? inv.propuesta.siAcepta : '',
    };
    return el('ul', { clase: 'motivos' }, motivos.map(function (m) {
      return el('li', { clase: 'motivo motivo--' + m, texto: textos[m] });
    }));
  }

  function consecuencias(resultado) {
    return [
      resultado.monedas
        ? el('p', { clase: 'retro__monedas' }, [el('span', { texto: '🪙 ', atributos: { 'aria-hidden': 'true' } }), 'Ganaste ' + resultado.monedas + ' monedas para mejorar la oficina.'])
        : null,
      resultado.dano
        ? el('p', { clase: 'retro__dano' }, [el('span', { texto: '⚠️ ', atributos: { 'aria-hidden': 'true' } }), 'El incidente dejó huella: ' + computadora.nombreOficina(resultado.dano) + ' se deterioró. Puedes repararla desde tu computadora.'])
        : null,
    ];
  }

  function retroalimentacion(estado, juego, acc) {
    const resultado = estado.ultimoResultado;
    const inv = juego.contenido.investigaciones.find(function (i) { return i.id === resultado.investigacionId; });
    const progreso = investigacion.progresoDe(estado.investigaciones, inv.id);
    return pantalla('pantalla--retro', 'Investigación · ' + inv.titulo, 'Resultado de tu investigación', [
      el('div', { clase: 'retro' }, consecuencias(resultado).concat([
        ui.sello(resultado.calificacion, 'investigacion'),
        el('p', { clase: 'retro__eleccion' }, [el('span', { clase: 'retro__etiqueta', texto: 'Lo que pasaba: ' }), inv.resumen]),
        explicarMotivos(inv, progreso, resultado.motivos),
        tipoDeFalta(inv),
        el('h2', { texto: 'Lo que procede' }),
        el('p', { clase: 'retro__explicacion', texto: inv.procede }),
        el('p', { clase: 'retro__explicacion', texto: inv.aprendizaje }),
        el('p', { clase: 'retro__lente' }, [el('strong', { texto: 'Lente ética. ' }), inv.lente]),
        ui.chipsEfectos(resultado.efectos),
        el('div', { clase: 'bloque-fundamentos' }, [
          el('h3', { texto: 'Fundamento legal y ético' }),
          ui.listaFundamentos(investigacion.fundamentosDe(inv, progreso)),
        ]),
      ])),
      el('div', { clase: 'acciones' }, [ui.boton('Continuar', acc.avanzar, 'primario')]),
    ]);
  }

  // ── Final ──────────────────────────────────────────────────────────────────
  /** Qué pasó con cada investigación; las que no se descubrieron revelan lo que estaba ocurriendo. */
  function resumenFinal(estado, juego) {
    const lista = juego.contenido.investigaciones;
    if (lista.length === 0) return null;
    const descubiertas = lista.filter(function (inv) { return !investigacion.progresoDe(estado.investigaciones, inv.id).omitida; }).length;
    return el('section', { clase: 'resumen-investigaciones' }, [
      el('h2', { texto: 'Lo que pasaba en silencio' }),
      el('p', { clase: 'nota', texto: 'Descubriste ' + descubiertas + ' de ' + lista.length + ' incidentes que nadie te anunció.' }),
      el('ul', { clase: 'investigaciones-final' }, lista.map(function (inv) {
        const progreso = investigacion.progresoDe(estado.investigaciones, inv.id);
        return el('li', { clase: 'investigacion-final' }, [
          el('p', { clase: 'investigacion-final__titulo' }, [el('strong', { texto: inv.titulo }), ' · ' + inv.tema]),
          progreso.omitida || !progreso.resultado
            ? el('p', { clase: 'nota', texto: investigacion.descubierta(progreso) ? 'La dejaste sin resolver.' : 'No la descubriste.' })
            : ui.sello(progreso.resultado, 'investigacion'),
          el('p', { texto: inv.resumen }),
        ]);
      })),
    ]);
  }

  return Object.freeze({
    confrontacion: confrontacion,
    retroalimentacion: retroalimentacion,
    resumenFinal: resumenFinal,
  });
})(JUEGO.config, JUEGO.investigacion, JUEGO.oficina, JUEGO.ui, JUEGO.computadora);
