/*
 * Pantallas del juego. Cada función recibe el estado (solo lectura), el juego ({ actos, contenido })
 * y las acciones del controlador (js/app.js), y devuelve un nodo listo para mostrarse.
 * Las pantallas de las investigaciones ocultas (confrontación y su resultado) están en js/ui/confrontacion.js.
 */
/* global JUEGO */
JUEGO.pantallas = (function (config, motor, economia, zonas, ui, vistasInvestigacion) {
  'use strict';

  const el = ui.el;
  const LETRAS = ['A', 'B', 'C', 'D'];

  function nombreOficina(id) {
    const zona = zonas.ZONAS.find(function (z) { return z.id === id; });
    return zona ? zona.nombre : id;
  }

  function pantalla(clase, kicker, titulo, hijos) {
    return el('section', { clase: 'pantalla ' + clase }, [
      kicker ? el('p', { clase: 'pantalla__kicker', texto: kicker }) : null,
      el('h1', { clase: 'pantalla__titulo', texto: titulo, atributos: { tabindex: '-1' } }),
    ].concat(hijos));
  }

  function lista(clase, elementos) {
    return el('ul', { clase: clase }, elementos.map(function (texto) { return el('li', { texto: texto }); }));
  }

  function acciones(botones) {
    return el('div', { clase: 'acciones' }, botones);
  }

  // ── Portada ────────────────────────────────────────────────────────────────
  function portada(estado, juego, acc) {
    const actos = juego.actos;
    return pantalla('pantalla--portada', 'Juego educativo · Ética y legislación de las TI', 'Oficial de Cumplimiento', [
      el('p', { clase: 'portada__lema', texto: 'Una startup, una oficina abierta y decenas de decisiones. ¿Puede una empresa de tecnología crecer sin pasar por encima de las personas ni de la ley?' }),
      el('div', { clase: 'portada__rejilla' }, [
        el('div', { clase: 'portada__bloque' }, [
          el('h2', { texto: 'Tu papel' }),
          el('p', { texto: 'Acabas de llegar como Oficial de Ética y Cumplimiento de Ajolote Labs. Nadie te dirá a dónde ir: recorre la oficina y decide qué atender. Y no todo te llegará como correo o llamada: algunas cosas pasan en silencio, y descubrirlas depende de ti. Las buenas decisiones dan monedas para mejorar las oficinas y atraer mejores clientes; las malas las deterioran.' }),
        ]),
        el('div', { clase: 'portada__bloque' }, [
          el('h2', { texto: 'Lo que vas a practicar' }),
          el('ol', { clase: 'portada__unidades' }, actos.map(function (acto) {
            return el('li', {}, [el('strong', { texto: 'Unidad ' + acto.unidad + ': ' }), config.unidades[acto.unidad]]);
          })),
        ]),
      ]),
      el('p', { clase: 'nota', texto: 'Camina con las flechas o WASD (o con clic y toque) e interactúa con E. Duración aproximada: de 45 a 60 minutos (puedes terminar la jornada cuando quieras). No se recaba ningún dato personal.' }),
      acciones([ui.boton('Comenzar', acc.comenzar, 'primario'), ui.boton('Cómo jugar', acc.comoJugar, 'secundario')]),
    ]);
  }

  // ── Introducción ───────────────────────────────────────────────────────────
  const COMO_FUNCIONA = [
    'Nadie te dirá qué hacer: recorre la oficina. Cada habitación aparece cuando te acercas a ella.',
    'Fíjate en las pistas: el teléfono que suena, un correo en tu computadora, alguien con un globo "…", una alerta en el cuarto de servidores o un cliente esperando en la sala de juntas.',
    'No todo se anuncia. Si algo te parece fuera de lugar, revísalo y pregunta: lo que encuentres se anota en tu libreta. Cuando tengas pruebas, plantéaselo a quien creas responsable; acusar sin pruebas o revisar lo que es privado también tiene consecuencias.',
    'Cada buena decisión, además de mejorar los indicadores, te da monedas. Una mala decisión deja huella en la oficina donde ocurrió.',
    'Cuando llegue un cliente a la sala de juntas, negocia: por cada cosa que pida, respóndele con un fundamento de tu expediente legal. También puedes aceptar lo que pide, pero eso tiene consecuencias.',
    'Cuando quieras terminar, sal por la puerta de la recepción: lo que no hayas descubierto se revelará en el reporte final.',
    'En tu computadora (la de las barras de colores) revisas los indicadores y gastas tus monedas en mejorar o reparar las oficinas. Una oficina con más prestigio atrae a mejores clientes.',
  ];

  function intro(estado, juego, acc) {
    const primero = juego.actos[0];
    return pantalla('pantalla--intro', 'Tu primer día', primero.titulo, [
      el('blockquote', { clase: 'mensaje-mentor' }, ui.parrafos(primero.intro.join('\n\n')).concat([
        el('footer', { texto: '— ' + primero.mentor }),
      ])),
      el('h2', { texto: 'Cómo funciona la oficina' }),
      lista('lista-objetivos', COMO_FUNCIONA),
      el('h2', { texto: 'Tu herramienta: modelo de toma de decisiones éticas' }),
      el('ol', { clase: 'modelo' }, primero.modeloDecision.map(function (paso) {
        return el('li', { clase: 'modelo__paso' }, [el('strong', { texto: paso.paso }), el('span', { texto: paso.descripcion })]);
      })),
      acciones([ui.boton('Entrar a la oficina', acc.entrarOficina, 'primario')]),
    ]);
  }

  // ── Casos ──────────────────────────────────────────────────────────────────
  function memo(caso, cuerpoExtra) {
    return el('article', { clase: 'memo memo--' + caso.tipo }, [
      ui.encabezadoCaso(caso),
      el('div', { clase: 'memo__cuerpo' }, ui.parrafos(caso.texto)),
      ui.afectados(caso.afectados),
    ].concat(cuerpoExtra));
  }

  function casoDecision(caso, acc) {
    const opciones = ui.barajar(caso.opciones).map(function (opcion, indice) {
      return el('li', {}, [
        el('button', {
          clase: 'opcion',
          atributos: { type: 'button' },
          al: { click: function () { acc.elegir(opcion.id); } },
        }, [el('span', { clase: 'opcion__letra', texto: LETRAS[indice], atributos: { 'aria-hidden': 'true' } }), el('span', { texto: opcion.texto })]),
      ]);
    });
    return [el('h2', { clase: 'pregunta', texto: '¿Qué decides?' }), el('ol', { clase: 'opciones' }, opciones)];
  }

  function casoClasificacion(caso, acc) {
    const respuestas = {};
    const total = caso.elementos.length;
    const estadoEnvio = el('p', { clase: 'nota', atributos: { 'aria-live': 'polite', id: caso.id + '-estado' } });
    /* aria-disabled (no disabled) para que el botón siga en el orden de tabulación y pueda explicar qué falta. */
    const enviar = ui.boton('Emitir dictamen', function () {
      const pendiente = caso.elementos.find(function (e) { return !respuestas[e.id]; });
      if (!pendiente) {
        acc.dictaminar(Object.assign({}, respuestas));
        return;
      }
      estadoEnvio.textContent = 'Aún faltan casos por clasificar. Empieza por el número ' + (caso.elementos.indexOf(pendiente) + 1) + '.';
      const primerRadio = document.getElementById(caso.id + '-' + pendiente.id + '-' + caso.categorias[0].id);
      if (primerRadio) primerRadio.focus();
    }, 'primario');
    enviar.setAttribute('aria-describedby', caso.id + '-estado');

    function refrescar() {
      const faltan = total - Object.keys(respuestas).length;
      enviar.setAttribute('aria-disabled', String(faltan > 0));
      estadoEnvio.textContent = faltan > 0 ? 'Faltan ' + faltan + ' de ' + total + ' por clasificar.' : 'Listo para emitir el dictamen.';
    }

    const elementos = caso.elementos.map(function (elemento, indice) {
      const nombre = caso.id + '-' + elemento.id;
      return el('fieldset', { clase: 'clasificar' }, [
        el('legend', {}, [el('span', { clase: 'clasificar__numero', texto: String(indice + 1) }), ' ' + elemento.texto]),
        el('div', { clase: 'segmentos' }, caso.categorias.map(function (categoria) {
          const id = nombre + '-' + categoria.id;
          return el('div', { clase: 'segmento' }, [
            el('input', {
              atributos: { type: 'radio', name: nombre, id: id, value: categoria.id },
              al: { change: function () { respuestas[elemento.id] = categoria.id; refrescar(); } },
            }),
            el('label', { texto: categoria.nombre, atributos: { for: id } }),
          ]);
        })),
      ]);
    });
    refrescar();
    return [el('h2', { clase: 'pregunta', texto: caso.instruccion }), el('div', { clase: 'clasificaciones' }, elementos), estadoEnvio, acciones([enviar])];
  }

  function casoEvento(caso, acc) {
    return [
      el('p', { clase: 'evento__aviso', texto: 'Una decisión anterior tuvo consecuencias.' }),
      acciones([ui.boton('Atender la situación', acc.reconocer, 'primario')]),
    ];
  }

  function kickerDeCaso(c) {
    if (c.canal === 'cliente') return 'Reunión con cliente · ' + config.nivelesCliente[c.nivel];
    if (c.tipo === 'evento') return 'Consecuencia';
    return c.tipo === 'clasificacion' ? 'Dictamen' : 'Decisión';
  }

  function caso(estado, juego, acc) {
    const c = motor.casoAbierto(estado, juego.contenido);
    const cuerpo = c.tipo === 'negociacion'
      ? JUEGO.vistasNegociacion.cuerpo(c, estado, acc)
      : { decision: casoDecision, clasificacion: casoClasificacion, evento: casoEvento }[c.tipo](c, acc);
    const kicker = kickerDeCaso(c);
    const seccion = pantalla('pantalla--caso', kicker, c.asunto, [memo(c, cuerpo)]);
    if (acc.volverOficina) {
      const volver = ui.boton('← Volver a la oficina', acc.volverOficina, 'fantasma');
      volver.classList.add('pantalla__volver');
      volver.setAttribute('aria-keyshortcuts', 'Escape');
      seccion.prepend(volver);
    }
    return seccion;
  }

  // ── Retroalimentación ──────────────────────────────────────────────────────
  function bloqueFundamentos(ids) {
    return el('div', { clase: 'bloque-fundamentos' }, [
      el('h3', { texto: 'Fundamento legal y ético' }),
      ui.listaFundamentos(ids),
    ]);
  }

  function retroDecision(c, resultado) {
    const elegida = c.opciones.find(function (o) { return o.id === resultado.opcionId; });
    const otras = c.opciones.filter(function (o) { return o.id !== resultado.opcionId; });
    return [
      ui.sello(elegida.calificacion),
      el('p', { clase: 'retro__eleccion' }, [el('span', { clase: 'retro__etiqueta', texto: 'Tu decisión: ' }), elegida.texto]),
      el('p', { clase: 'retro__explicacion', texto: elegida.explicacion }),
      el('p', { clase: 'retro__lente' }, [el('strong', { texto: 'Lente ética. ' }), elegida.lente]),
      ui.chipsEfectos(resultado.efectos),
      bloqueFundamentos(elegida.fundamentos),
      el('details', { clase: 'otras' }, [
        el('summary', { texto: '¿Y las otras opciones?' }),
        el('ul', { clase: 'otras__lista' }, otras.map(function (o) {
          return el('li', {}, [ui.sello(o.calificacion), el('p', { clase: 'otras__texto', texto: o.texto }), el('p', { texto: o.explicacion })]);
        })),
      ]),
    ];
  }

  function nombreCategoria(c, id) {
    return c.categorias.find(function (cat) { return cat.id === id; }).nombre;
  }

  function retroClasificacion(c, resultado) {
    const fundamentos = c.elementos.reduce(function (ids, e) {
      return ids.concat(e.fundamentos.filter(function (f) { return !ids.includes(f); }));
    }, []);
    return [
      ui.sello(resultado.calificacion, 'dictamen'),
      el('p', { clase: 'retro__marcador', texto: resultado.aciertos + ' de ' + resultado.total + ' aciertos' }),
      el('ol', { clase: 'dictamen' }, c.elementos.map(function (e) {
        const elegida = resultado.respuestas[e.id];
        const acerto = elegida === e.correcta;
        return el('li', { clase: 'dictamen__elemento dictamen__elemento--' + (acerto ? 'bien' : 'mal') }, [
          el('p', { clase: 'dictamen__texto' }, [el('span', { texto: acerto ? '✅ ' : '❌ ', atributos: { 'aria-hidden': 'true' } }), e.texto]),
          acerto
            ? el('p', { clase: 'dictamen__respuesta', texto: 'Correcto: ' + nombreCategoria(c, e.correcta) })
            : el('p', { clase: 'dictamen__respuesta', texto: 'Elegiste: ' + nombreCategoria(c, elegida) + ' · Correcto: ' + nombreCategoria(c, e.correcta) }),
          el('p', { texto: e.explicacion }),
        ]);
      })),
      ui.chipsEfectos(resultado.efectos),
      bloqueFundamentos(fundamentos),
    ];
  }

  function retroEvento(c, resultado) {
    return [
      el('p', { clase: 'retro__explicacion', texto: c.explicacion }),
      ui.chipsEfectos(resultado.efectos),
      bloqueFundamentos(c.fundamentos),
    ];
  }

  /** Monedas ganadas y, si la decisión fue riesgosa, la huella que dejó en la oficina. */
  function consecuenciasEnLaOficina(resultado) {
    return [
      resultado.monedas
        ? el('p', { clase: 'retro__monedas' }, [el('span', { texto: '🪙 ', atributos: { 'aria-hidden': 'true' } }), 'Ganaste ' + resultado.monedas + ' monedas para mejorar la oficina.'])
        : null,
      resultado.dano
        ? el('p', { clase: 'retro__dano' }, [el('span', { texto: '⚠️ ', atributos: { 'aria-hidden': 'true' } }), 'La decisión dejó huella: ' + nombreOficina(resultado.dano) + ' se deterioró. Puedes repararla desde tu computadora.'])
        : null,
    ];
  }

  function retroalimentacion(estado, juego, acc) {
    const resultado = estado.ultimoResultado;
    if (resultado.tipo === 'investigacion') return vistasInvestigacion.retroalimentacion(estado, juego, acc);
    if (resultado.tipo === 'negociacion') return JUEGO.vistasNegociacion.retroalimentacion(estado, juego, acc);
    const c = motor.casoAbierto(estado, juego.contenido);
    const cuerpo = { decision: retroDecision, clasificacion: retroClasificacion, evento: retroEvento }[c.tipo](c, resultado);
    const titulos = { decision: 'Resultado de tu decisión', clasificacion: 'Resultado de tu dictamen', evento: 'Lo que aprendimos' };
    return pantalla('pantalla--retro', 'Retroalimentación · ' + c.asunto, titulos[c.tipo], [
      el('div', { clase: 'retro' }, consecuenciasEnLaOficina(resultado).concat(cuerpo)),
      acciones([ui.boton('Continuar', acc.avanzar, 'primario')]),
    ]);
  }

  // ── Cierre de mes, crisis y final ──────────────────────────────────────────
  function cierre(estado, juego, acc) {
    const ajuste = estado.cierre.ajuste.finanzas;
    const mensajeAjuste = ajuste >= 0
      ? 'La confianza de las personas usuarias generó ingresos: finanzas ' + ui.formatoEfecto(ajuste) + '.'
      : 'La desconfianza de las personas usuarias redujo los ingresos: finanzas ' + ui.formatoEfecto(ajuste) + '.';
    const p = motor.progreso(estado, juego.contenido);
    return pantalla('pantalla--resumen', 'Cierre del mes ' + estado.cierre.mes, 'Balance del mes', [
      el('p', { clase: 'resumen__ajuste' }, [el('span', { texto: '💰 ', atributos: { 'aria-hidden': 'true' } }), mensajeAjuste]),
      el('ul', { clase: 'conteos' }, [
        el('li', { clase: 'conteo' }, [el('span', { texto: '🪙', atributos: { 'aria-hidden': 'true' } }), ' Monedas: ', el('strong', { texto: String(estado.monedas) })]),
        el('li', { clase: 'conteo' }, [el('span', { texto: '🏢', atributos: { 'aria-hidden': 'true' } }), ' Prestigio de la oficina: ', el('strong', { texto: String(economia.prestigio(estado.oficinas)) })]),
        el('li', { clase: 'conteo' }, [el('span', { texto: '📋', atributos: { 'aria-hidden': 'true' } }), ' Asuntos cerrados: ', el('strong', { texto: p.resueltos + ' de ' + p.total })]),
      ]),
      el('p', { clase: 'nota', texto: 'Con tus monedas puedes mejorar o reparar las oficinas desde tu computadora. Una oficina con más prestigio atrae a mejores clientes.' }),
      acciones([ui.boton('Volver a la oficina', acc.entrarOficina, 'primario')]),
    ]);
  }

  function crisis(estado, juego, acc) {
    const id = motor.indicadorEnCrisis(estado.indicadores);
    const indicador = config.indicadores.find(function (i) { return i.id === id; });
    return pantalla('pantalla--crisis', 'Crisis en Ajolote Labs', indicador.icono + ' ' + indicador.nombre + ' llegó a 0', [
      el('p', { clase: 'crisis__texto', texto: indicador.crisis }),
      el('p', { texto: 'Un fondo de rescate le da a Ajolote Labs una segunda oportunidad: los indicadores por debajo de ' + config.umbralRescate + ' se recuperarán hasta ' + config.umbralRescate + ' y podrás seguir atendiendo los casos pendientes. Tus decisiones anteriores se conservan.' }),
      el('p', { clase: 'nota', texto: 'Cada rescate queda registrado en tu reporte final. Repasa la retroalimentación y el expediente legal antes de seguir.' }),
      acciones([ui.boton('Aceptar el rescate y seguir', acc.rescatar, 'primario'), ui.boton('Ver expediente legal', acc.abrirExpediente, 'secundario')]),
    ]);
  }

  function filaReporte(unidad, datos) {
    const porcentaje = datos.porcentaje === null ? '—' : datos.porcentaje + ' %';
    const relleno = el('span', { clase: 'reporte__relleno' });
    relleno.style.transform = 'scaleX(' + ((datos.porcentaje || 0) / 100) + ')';
    return el('tr', {}, [
      el('th', { atributos: { scope: 'row' } }, [el('strong', { texto: 'Unidad ' + unidad }), el('span', { clase: 'reporte__tema', texto: config.unidades[unidad] })]),
      el('td', { texto: String(datos.etica) }),
      el('td', { texto: String(datos.parcial) }),
      el('td', { texto: String(datos.riesgosa) }),
      el('td', { clase: 'reporte__porcentaje' }, [
        el('span', { texto: porcentaje }),
        el('span', { clase: 'reporte__barra', atributos: { 'aria-hidden': 'true' } }, [relleno]),
      ]),
    ]);
  }

  function final(estado, juego, acc) {
    const resultado = motor.calcularFinal(estado);
    const reporte = motor.reportePorUnidad(estado.historial);
    return pantalla('pantalla--final', 'Fin de la partida', resultado.icono + ' ' + resultado.titulo, [
      el('p', { clase: 'final__descripcion', texto: resultado.descripcion }),
      el('p', { clase: 'final__integridad' }, ['Índice de integridad: ', el('strong', { texto: motor.indiceIntegridad(estado.historial) + ' %' })]),
      el('p', { clase: 'nota', texto: 'Clientes atendidos: ' + estado.clientesAtendidos.length + ' · Prestigio de la oficina: ' + economia.prestigio(estado.oficinas) + ' · Monedas sin gastar: ' + estado.monedas + '.' }),
      estado.rescates > 0
        ? el('p', { clase: 'nota', texto: 'Rescates usados tras una crisis: ' + estado.rescates + '. El final "Referente de integridad" requiere terminar sin rescates.' })
        : null,
      el('h2', { texto: 'Reporte por unidad del temario' }),
      el('table', { clase: 'reporte' }, [
        el('thead', {}, [el('tr', {}, [
          el('th', { texto: 'Unidad', atributos: { scope: 'col' } }),
          el('th', { atributos: { scope: 'col', title: 'Decisiones éticas y legales' } }, [el('span', { texto: '✅', atributos: { 'aria-hidden': 'true' } }), el('span', { clase: 'solo-lector', texto: 'Éticas' })]),
          el('th', { atributos: { scope: 'col', title: 'Decisiones parciales' } }, [el('span', { texto: '⚠️', atributos: { 'aria-hidden': 'true' } }), el('span', { clase: 'solo-lector', texto: 'Parciales' })]),
          el('th', { atributos: { scope: 'col', title: 'Decisiones riesgosas' } }, [el('span', { texto: '❌', atributos: { 'aria-hidden': 'true' } }), el('span', { clase: 'solo-lector', texto: 'Riesgosas' })]),
          el('th', { texto: 'Desempeño', atributos: { scope: 'col' } }),
        ])]),
        el('tbody', {}, Object.keys(config.unidades).map(function (unidad) { return filaReporte(unidad, reporte[unidad]); })),
      ]),
      vistasInvestigacion.resumenFinal(estado, juego),
      el('h2', { texto: 'Lo que debes recordar' }),
      el('div', { clase: 'aprendizajes-por-unidad' }, juego.actos.map(function (acto) {
        return el('details', { clase: 'otras' }, [
          el('summary', { texto: 'Unidad ' + acto.unidad + ': ' + config.unidades[acto.unidad] }),
          lista('aprendizajes', acto.aprendizajes),
        ]);
      })),
      acciones([ui.boton('Jugar de nuevo', acc.reiniciar, 'primario'), ui.boton('Ver expediente legal', acc.abrirExpediente, 'secundario')]),
    ]);
  }

  return Object.freeze({
    portada: portada,
    intro: intro,
    caso: caso,
    confrontacion: vistasInvestigacion.confrontacion,
    retroalimentacion: retroalimentacion,
    cierre: cierre,
    crisis: crisis,
    final: final,
  });
})(JUEGO.config, JUEGO.motor, JUEGO.economia, JUEGO.zonas, JUEGO.ui, JUEGO.vistasInvestigacion);
