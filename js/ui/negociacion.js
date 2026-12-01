/*
 * Pantallas de las reuniones con clientes: el cliente pide cosas una por una y la persona jugadora
 * responde con un fundamento de su expediente (o acepta lo que pide). Reutiliza el estilo del careo
 * de las confrontaciones (css/investigacion.css). Construye el DOM con textContent.
 */
/* global JUEGO */
JUEGO.vistasNegociacion = (function (config, negociacion, fundamentos, ui) {
  'use strict';

  const el = ui.el;
  const reglas = config.negociaciones;

  function nombreCorto(caso) {
    return caso.remitente.split(',')[0];
  }

  function linea(clase, texto, quien) {
    return el('li', { clase: 'careo__linea careo__linea--' + clase }, [
      quien ? el('span', { clase: 'careo__quien', texto: quien }) : null,
      el('p', { texto: texto }),
    ]);
  }

  function transcripcion(caso, n) {
    const quien = nombreCorto(caso).split(' ')[0];
    const lineas = [];
    n.transcripcion.forEach(function (r) {
      const peticion = caso.peticiones[r.paso];
      const f = fundamentos[r.fundamentoId];
      lineas.push(linea('dice', peticion.pide, quien));
      lineas.push(linea('prueba', 'Respondes con: ' + f.titulo + ' (' + f.referencia + ').', 'Tú'));
      lineas.push(linea('concede', peticion.concede, quien));
    });
    return el('ol', { clase: 'careo', atributos: { 'aria-label': 'Lo que se ha dicho en la reunión' } }, lineas);
  }

  function tarjetas(caso, estado, acc) {
    const ids = negociacion.argumentos(caso, estado.fundamentosVistos).slice().sort(function (a, b) {
      return fundamentos[a].titulo.localeCompare(fundamentos[b].titulo, 'es') || a.localeCompare(b);
    });
    return el('ul', { clase: 'evidencias' }, ids.map(function (id) {
      const f = fundamentos[id];
      return el('li', {}, [el('button', {
        clase: 'evidencia',
        atributos: { type: 'button' },
        al: { click: function () { acc.argumentar(id); } },
      }, [
        el('span', { clase: 'evidencia__titulo', texto: f.referencia }),
        el('span', { clase: 'evidencia__texto', texto: f.titulo + '. ' + f.resumen }),
      ])]);
    }));
  }

  /** Lo que responde el cliente a un argumento que no convence y la explicación de por qué. */
  function respuestaAlError(caso, n) {
    if (!n.respuesta || n.respuesta.tipo !== 'error') return null;
    const explicacion = negociacion.explicarError(caso, n.paso, fundamentos[n.respuesta.fundamentoId]);
    return el('div', { clase: 'careo__error', atributos: { role: 'status' } }, [
      el('p', { clase: 'careo__rechazo', texto: reglas.respuestas.error }),
      el('div', { clase: 'careo__explicacion' }, [
        el('p', {}, [el('strong', { texto: 'Respondiste con «' + explicacion.presentado + '». ' }), explicacion.motivo]),
        el('p', {}, [el('strong', { texto: 'Para responderle: ' }), explicacion.ayuda]),
      ]),
    ]);
  }

  /** Cuerpo de la reunión (se muestra dentro del memo del caso). */
  function cuerpo(caso, estado, acc) {
    const n = estado.negociacion;
    const errores = estado.erroresNegociacion[caso.id] || 0;
    const quedan = reglas.erroresPermitidos - errores;
    return [
      transcripcion(caso, n),
      respuestaAlError(caso, n),
      el('blockquote', { clase: 'careo__actual' }, [
        el('span', { clase: 'careo__quien', texto: nombreCorto(caso) }),
        el('p', { texto: caso.peticiones[n.paso].pide }),
      ]),
      el('h2', { clase: 'pregunta', texto: 'Responde con un fundamento de tu expediente' }),
      tarjetas(caso, estado, acc),
      el('p', {
        clase: 'nota careo__margen',
        texto: quedan > 0
          ? 'Si tu argumento no responde a lo que pide, pierdes credibilidad. Te puedes equivocar ' + quedan + (quedan === 1 ? ' vez más.' : ' veces más.')
          : 'Ya no te queda margen: si te equivocas otra vez, el cliente se irá.',
      }),
      el('div', { clase: 'acciones' }, [ui.boton(caso.resultados.riesgosa.texto, acc.aceptarPeticiones, 'fantasma')]),
    ];
  }

  const MOTIVOS = {
    acuerdo: function (caso) { return caso.acuerdo; },
    abandono: function (caso) { return caso.abandono + ' No se firmó el contrato, pero tampoco se hizo nada indebido.'; },
    acepto: function () { return 'Aceptaste todo lo que pedía el cliente.'; },
  };

  function retroalimentacion(estado, juego, acc) {
    const resultado = estado.ultimoResultado;
    const caso = juego.contenido.clientes.find(function (c) { return c.id === resultado.casoId; });
    const r = caso.resultados[resultado.calificacion];
    return el('section', { clase: 'pantalla pantalla--retro' }, [
      el('p', { clase: 'pantalla__kicker', texto: 'Reunión con cliente · ' + caso.cliente.empresa }),
      el('h1', { clase: 'pantalla__titulo', texto: 'Resultado de la reunión', atributos: { tabindex: '-1' } }),
      el('div', { clase: 'retro' }, [
        resultado.monedas
          ? el('p', { clase: 'retro__monedas' }, [el('span', { texto: '🪙 ', atributos: { 'aria-hidden': 'true' } }), 'Ganaste ' + resultado.monedas + ' monedas para mejorar la oficina.'])
          : null,
        resultado.dano
          ? el('p', { clase: 'retro__dano' }, [el('span', { texto: '⚠️ ', atributos: { 'aria-hidden': 'true' } }), 'La reunión dejó huella: la sala de juntas se deterioró. Puedes repararla desde tu computadora.'])
          : null,
        ui.sello(resultado.calificacion, 'negociacion'),
        el('p', { clase: 'retro__eleccion', texto: MOTIVOS[resultado.motivo](caso) }),
        el('p', { clase: 'retro__explicacion', texto: r.explicacion }),
        el('p', { clase: 'retro__lente' }, [el('strong', { texto: 'Lente ética. ' }), r.lente]),
        ui.chipsEfectos(resultado.efectos),
        el('div', { clase: 'bloque-fundamentos' }, [el('h3', { texto: 'Fundamento legal y ético' }), ui.listaFundamentos(r.fundamentos)]),
      ]),
      el('div', { clase: 'acciones' }, [ui.boton('Continuar', acc.avanzar, 'primario')]),
    ]);
  }

  return Object.freeze({ cuerpo: cuerpo, retroalimentacion: retroalimentacion });
})(JUEGO.config, JUEGO.negociacion, JUEGO.fundamentos, JUEGO.ui);
