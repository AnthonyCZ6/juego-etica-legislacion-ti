/*
 * Utilería de las investigaciones ocultas: la impresora y el bote de basura, y los detalles que
 * aparecen en un objeto cuando tiene algo por descubrir (una hoja en la charola, un papel arrugado,
 * una línea ámbar en el monitoreo, una carpeta que sobresale…). La oficina no dice qué hacer:
 * solo deja ver que algo está fuera de lugar. Pixel art dibujado con código, sin imágenes.
 */
/* global JUEGO */
JUEGO.utileria = (function (oficina) {
  'use strict';

  const SOMBRA = 'rgba(0, 0, 0, 0.18)';
  const PAPEL = '#fffdf8';
  const RENGLON = '#c9c4b8';

  function rect(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }

  /** Hoja con renglones (impresiones, notas, contratos). */
  function hoja(ctx, x, y, w, h) {
    rect(ctx, x, y, w, h, PAPEL);
    for (let k = 2; k < h - 1; k += 2) rect(ctx, x + 1, y + k, Math.max(1, w - 2 - (k % 3)), 1, RENGLON);
  }

  /** Impresora sobre un mueble bajo; con una pista, queda una hoja en la charola. */
  function impresora(ctx, px, py, conHoja) {
    rect(ctx, px + 1, py + 15, 14, 2, SOMBRA);
    rect(ctx, px + 1, py + 6, 14, 9, '#8a96a0');
    rect(ctx, px + 1, py + 6, 14, 1, '#a3aeb6');
    rect(ctx, px + 7, py + 8, 2, 5, '#6f7b84');
    rect(ctx, px + 2, py - 2, 12, 8, '#dfe3e4');
    rect(ctx, px + 2, py - 2, 12, 1, '#f2f4f4');
    rect(ctx, px + 4, py - 4, 8, 2, '#c7cdd0');
    rect(ctx, px + 4, py + 2, 8, 1, '#3a4550');
    rect(ctx, px + 11, py, 2, 1, '#5fe08a');
    if (conHoja) hoja(ctx, px + 5, py + 3, 6, 5);
  }

  /** Bote de basura; con una pista, asoma una hoja arrugada. */
  function papelera(ctx, px, py, conPapel) {
    rect(ctx, px + 3, py + 15, 10, 2, SOMBRA);
    rect(ctx, px + 4, py + 6, 8, 9, '#4f5d65');
    rect(ctx, px + 3, py + 5, 10, 2, '#6f7f88');
    rect(ctx, px + 6, py + 8, 1, 6, '#5d6b73');
    rect(ctx, px + 9, py + 8, 1, 6, '#5d6b73');
    if (!conPapel) return;
    rect(ctx, px + 5, py + 1, 6, 5, '#f6f3ec');
    rect(ctx, px + 6, py + 2, 2, 1, RENGLON);
    rect(ctx, px + 8, py + 4, 2, 1, RENGLON);
    rect(ctx, px + 10, py + 2, 1, 2, '#e0dccf');
  }

  /* Detalle de cada objeto con algo por descubrir; se dibuja en la primera casilla de su área. */
  const DETALLES = {
    monitores: function (ctx, px, py, escena) {
      if (escena.alerta) return; // durante una alerta, los monitores muestran la alerta
      rect(ctx, px + 3, py - 4, 10, 1, '#f5b65c');
      rect(ctx, px + 3, py - 2, 6, 1, '#f5b65c');
    },
    archivero: function (ctx, px, py) {
      rect(ctx, px + 10, py - 1, 5, 6, '#e6c46a');
      rect(ctx, px + 10, py - 1, 5, 1, '#d1ab4d');
      rect(ctx, px + 11, py + 1, 3, 1, PAPEL);
    },
    'libro-visitas': function (ctx, px, py) {
      rect(ctx, px + 19, py + 7, 8, 5, PAPEL);
      rect(ctx, px + 23, py + 7, 1, 5, '#8a5a3a');
      rect(ctx, px + 20, py + 9, 2, 1, RENGLON);
      rect(ctx, px + 25, py + 9, 1, 1, RENGLON);
    },
    'laptop-juntas': function (ctx, px, py) {
      rect(ctx, px + 4, py + 5, 7, 4, '#f6f3ec');
      rect(ctx, px + 5, py + 6, 4, 1, RENGLON);
      rect(ctx, px + 5, py + 8, 3, 1, RENGLON);
    },
    cafetera: function (ctx, px, py) {
      rect(ctx, px + 1, py + 6, 3, 6, '#6b3fa0');
      rect(ctx, px + 1, py + 7, 3, 4, '#9ad7e6');
    },
    laptops: function (ctx, px, py) {
      rect(ctx, px + 3, py + 9, 7, 4, '#c0563f');
      [4, 6, 8].forEach(function (dx, i) { rect(ctx, px + dx, py + 8, 1, 2, ['#5fb8c9', '#e6c46a', '#5fe08a'][i]); });
    },
    manuales: function (ctx, px, py) {
      hoja(ctx, px + 9, py - 3, 6, 7);
    },
    servidores: function (ctx, px, py, escena) {
      if (escena.reducido || Math.floor(escena.t * 1.2) % 2 === 0) rect(ctx, px + 3, py - 6, 5, 1, '#f5b65c');
    },
    leyes: function (ctx, px, py) {
      rect(ctx, px + 12, py - 6, 3, 8, '#1f4e5a');
      rect(ctx, px + 12, py - 4, 3, 1, '#e6c46a');
    },
    telefono: function (ctx, px, py, escena) {
      if (escena.reducido || Math.floor(escena.t * 1.5) % 2 === 0) rect(ctx, px + 12, py + 7, 2, 2, '#ff5a4a');
    },
    correo: function (ctx, px, py) {
      rect(ctx, px + 11, py - 4, 3, 3, '#f5b65c');
    },
    acuario: function (ctx, px, py) {
      rect(ctx, px + 26, py + 9, 4, 6, '#2d3338');
      rect(ctx, px + 27, py + 10, 2, 4, '#9ad7e6');
    },
    /* El pizarrón es parte del muro: este detalle se dibuja con dibujarDetallesDeMuro. */
    pizarron: function (ctx, px, py) {
      hoja(ctx, px + 19, py + 4, 6, 8);
      rect(ctx, px + 21, py + 3, 2, 1, '#e6c46a');
      rect(ctx, px + 27, py + 7, 4, 1, '#c0563f');
    },
  };

  /** Objetos que están en un muro (como el pizarrón): no son muebles, así que se dibujan aparte. */
  const EN_MUROS = oficina.OBJETOS.filter(function (o) {
    return oficina.LEYENDA[oficina.letra(o.area[0][0], o.area[0][1])].muro && DETALLES[o.id];
  });

  /**
   * Detalles de los objetos de muro con algo por descubrir; aparecen cuando ya cargó la habitación de enfrente.
   * @param {(x: number, y: number) => number} visible  0 = bajo la niebla, 1 = a la vista
   */
  function dibujarDetallesDeMuro(ctx, escena, visible) {
    if (!escena.pistas || escena.pistas.size === 0) return;
    EN_MUROS.forEach(function (objeto) {
      if (!escena.pistas.has(objeto.id)) return;
      const x = objeto.area[0][0];
      const y = objeto.area[0][1];
      const alfa = visible(x, y + 1);
      if (alfa <= 0) return;
      ctx.globalAlpha = alfa;
      DETALLES[objeto.id](ctx, x * oficina.TAM, y * oficina.TAM, escena);
      ctx.globalAlpha = 1;
    });
  }

  /**
   * Dibuja el detalle de un objeto si tiene algo por descubrir y la casilla es la primera de su área.
   * @param {{ pistas?: Set<string>, alerta: boolean, reducido: boolean, t: number }} escena
   */
  function dibujarDetalle(ctx, x, y, escena) {
    if (!escena.pistas || escena.pistas.size === 0) return;
    const objeto = oficina.objetoEn(x, y);
    if (!objeto || !escena.pistas.has(objeto.id) || !DETALLES[objeto.id]) return;
    if (objeto.area[0][0] !== x || objeto.area[0][1] !== y) return;
    DETALLES[objeto.id](ctx, x * oficina.TAM, y * oficina.TAM, escena);
  }

  function conPista(escena, id) {
    return Boolean(escena.pistas) && escena.pistas.has(id);
  }

  return Object.freeze({
    impresora: impresora,
    papelera: papelera,
    dibujarDetalle: dibujarDetalle,
    dibujarDetallesDeMuro: dibujarDetallesDeMuro,
    conPista: conPista,
  });
})(JUEGO.oficina);
