/* Acto III · Unidad III: Delitos informáticos. Esquema en docs/diseno-del-juego.md */
/* global JUEGO */
JUEGO.registrarActo({
  numero: 3,
  unidad: 'III',
  titulo: 'Bajo ataque',
  mentor: 'Lucía Robles, directora jurídica',
  intro: [
    'Ajolote Labs ya es conocida… y eso la vuelve un objetivo.',
    'Esta etapa pone a prueba la capacidad de la empresa para prevenir los delitos informáticos, responder conforme a derecho y asumir su responsabilidad social y ambiental.',
  ],
  objetivos: [
    'Clasificar delitos informáticos: contra el patrimonio, contra la propiedad intelectual y el uso de TI como medio delictivo.',
    'Distinguir faltas éticas, infracciones administrativas y delitos.',
    'Conocer los marcos regulatorios de la IA y la cooperación internacional contra el cibercrimen.',
    'Asumir la responsabilidad social y ambiental de la tecnología.',
  ],
  aprendizajes: [
    'El Código Penal Federal sanciona el acceso ilícito a sistemas (arts. 211 bis 1 a 211 bis 7), el fraude (art. 386) y los delitos contra los derechos de autor (art. 424 bis).',
    'No toda falta es delito: hay faltas éticas (sanción interna), infracciones administrativas (multa) y delitos (prisión y multa).',
    'La IA se regula por niveles de riesgo (Reglamento europeo de IA) y por principios éticos (UNESCO); en México aplican las leyes vigentes de datos y no discriminación.',
    'Prevenir incluye respaldos, verificación, capacitación, denuncia, cooperación internacional y manejo responsable de los residuos electrónicos.',
  ],
  casos: [
    {
      id: 'III-E1',
      unidad: 'II',
      tipo: 'evento',
      condicion: { marca: 'vendio_datos' },
      canal: 'correo',
      remitente: 'Autoridad de protección de datos personales',
      asunto: 'Inicio de un procedimiento de verificación',
      texto: 'Varios pacientes recibieron llamadas y publicidad que mencionaban sus padecimientos, y presentaron denuncias.\n\nLa autoridad abrió un procedimiento de verificación contra Ajolote Labs por transferir datos sensibles sin consentimiento.',
      efectos: { legalidad: -15, reputacion: -10, confianza: -10, finanzas: -15 },
      explicacion: 'Los datos de pacientes que salieron de la empresa dejaron rastro. Las multas, los costos legales y la pérdida de usuarios superan lo que se ganó. Además, la ley contempla penas de prisión por el tratamiento indebido de datos con ánimo de lucro.',
      fundamentos: ['lfpdppp-transferencias', 'lfpdppp-sanciones'],
    },
    {
      id: 'III-E2',
      unidad: 'II',
      tipo: 'evento',
      condicion: { marca: 'ignoro_arco' },
      canal: 'correo',
      remitente: 'Sra. Martha Aguilar',
      asunto: 'Acudí a la autoridad',
      texto: 'La Sra. Aguilar presentó una solicitud de protección de derechos ante la autoridad porque nunca recibió respuesta.\n\nTambién publicó su experiencia en redes sociales, y otros usuarios comparten historias parecidas.',
      efectos: { legalidad: -10, reputacion: -8, confianza: -8, finanzas: -5 },
      explicacion: 'Cuando el responsable no atiende una solicitud ARCO, la persona titular puede acudir a la autoridad, que puede ordenar que se atienda y sancionar a la empresa. Atenderla a tiempo habría costado mucho menos.',
      fundamentos: ['lfpdppp-arco', 'lfpdppp-sanciones'],
    },
  ],
});
