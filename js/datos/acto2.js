/* Acto II · Unidad II: Datos personales y derecho de la propiedad. Esquema en docs/diseno-del-juego.md */
/* global JUEGO */
JUEGO.registrarActo({
  numero: 2,
  unidad: 'II',
  titulo: 'Datos y derechos',
  mentor: 'Lucía Robles, directora jurídica',
  intro: [
    'CitaSana ya tiene 80 000 pacientes registrados. Con los datos llegan las tentaciones… y las obligaciones.',
    'En esta etapa pondrás a prueba los derechos que reconoce la Constitución, la protección de datos personales y la propiedad intelectual de lo que crea la empresa.',
  ],
  objetivos: [
    'Aplicar el marco constitucional: derecho a la información, libertad de expresión, derecho de petición y protección de datos.',
    'Cumplir la LFPDPPP: finalidad, consentimiento, datos sensibles, transferencias y derechos ARCO.',
    'Revisar código con criterios legales (licencias, seguridad y datos personales).',
    'Distinguir derecho de autor, marcas, patentes y secretos industriales.',
  ],
  aprendizajes: [
    'La Constitución reconoce la protección de datos personales (art. 16), el derecho a la información y la libertad de expresión (arts. 6 y 7) y el derecho de petición (art. 8).',
    'La LFPDPPP exige aviso de privacidad, respetar la finalidad, consentimiento expreso y por escrito para datos sensibles, medidas de seguridad y atención a los derechos ARCO.',
    'Revisar el código también es revisar la ley: licencias de terceros, credenciales expuestas y manejo de datos personales.',
    'Derecho de autor (software, textos), marcas, patentes y secretos industriales son figuras distintas, con autoridades distintas (INDAUTOR e IMPI).',
  ],
  casos: [
    {
      id: 'II-E1',
      unidad: 'I',
      tipo: 'evento',
      condicion: { marca: 'lanzo_con_fallo' },
      canal: 'alerta',
      remitente: 'Monitoreo de redes sociales',
      asunto: 'Se hizo viral el fallo de CitaSana',
      texto: 'Un paciente publicó capturas donde se ven nombres y motivos de consulta de otras personas. La publicación tiene miles de reproducciones y varios medios piden una postura.\n\nEl fallo que se decidió corregir "en silencio" salió a la luz.',
      efectos: { legalidad: -12, reputacion: -15, confianza: -15, finanzas: -10 },
      explicacion: 'Ocultar un riesgo conocido no lo elimina: lo encarece. Ahora la empresa debe notificar a los pacientes afectados, atender a la autoridad y reconstruir la confianza. La seguridad de los datos es un deber, no una opción de calendario.',
      fundamentos: ['lfpdppp-seguridad', 'lfpdppp-sanciones'],
    },
  ],
});
