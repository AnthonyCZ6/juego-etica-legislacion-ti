/* Acto IV · Unidad IV: Aplicaciones de la ética y la legislación en TIC. Esquema en docs/diseno-del-juego.md */
/* global JUEGO */
JUEGO.registrarActo({
  numero: 4,
  unidad: 'IV',
  titulo: 'La empresa ante la sociedad',
  mentor: 'Lucía Robles, directora jurídica',
  intro: [
    'Ajolote Labs se expande: abre su código, vende en línea, ofrece créditos con IA y tiene miles de seguidores en redes sociales.',
    'Ahora cada decisión tiene impacto social. Es momento de aplicar todo lo aprendido a tecnologías y mercados reales.',
  ],
  objetivos: [
    'Aplicar la ética a la investigación en línea y a las redes sociales.',
    'Elegir licencias de software con criterio: Copyright, Copyleft y licencias permisivas.',
    'Proteger la propiedad industrial y al consumidor en el comercio electrónico.',
    'Detectar y corregir sesgos algorítmicos con responsabilidad social y corporativa.',
  ],
  aprendizajes: [
    'Que algo sea público en internet no lo vuelve éticamente utilizable: la investigación en línea requiere consentimiento, anonimización y cuidado con las citas textuales.',
    'El Copyright reserva los derechos; el Copyleft (GPL) garantiza que el software y sus derivados sigan siendo libres; las licencias permisivas (MIT) permiten casi todo con atribución.',
    'Verificar y registrar marcas ante el IMPI es parte del cumplimiento; el comercio electrónico exige información veraz y prácticas justas.',
    'Los algoritmos pueden discriminar: se necesitan auditorías, métricas de equidad y supervisión humana.',
    'En redes sociales, la empresa responde por lo que se publica en su nombre y por la dignidad de las personas.',
  ],
  casos: [
    {
      id: 'IV-E1',
      unidad: 'III',
      tipo: 'evento',
      condicion: { marca: 'pago_rescate' },
      canal: 'alerta',
      remitente: 'Centro de operaciones de seguridad',
      asunto: 'Volvieron',
      texto: 'El mismo grupo criminal volvió a atacar: saben que Ajolote Labs paga.\n\nAhora exigen el doble y publicaron una muestra de datos de clientes en un foro.',
      efectos: { legalidad: -10, reputacion: -12, confianza: -12, finanzas: -15 },
      explicacion: 'Pagar un rescate identifica a la víctima como alguien dispuesto a pagar. La respuesta responsable es fortalecer la seguridad, denunciar y notificar a las personas afectadas.',
      fundamentos: ['respuesta-incidentes', 'lfpdppp-seguridad'],
    },
  ],
});
