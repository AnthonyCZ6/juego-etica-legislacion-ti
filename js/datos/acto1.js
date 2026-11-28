/* Acto I · Unidad I: Fundamentos de la ética en TIC. Esquema en docs/diseno-del-juego.md */
/* global JUEGO */
JUEGO.registrarActo({
  numero: 1,
  unidad: 'I',
  titulo: 'Bienvenida a Ajolote Labs',
  mentor: 'Lucía Robles, directora jurídica',
  intro: [
    'Hoy es tu primer día como Oficial de Ética y Cumplimiento de Ajolote Labs, una startup de Cuernavaca que desarrolla CitaSana (una app de citas médicas), una tienda en línea y herramientas con inteligencia artificial.',
    'Tu trabajo es que la empresa crezca sin pasar por encima de las personas ni de la ley. Cada decisión moverá los indicadores y algunas tendrán consecuencias más adelante.',
  ],
  objetivos: [
    'Distinguir moral, ética y norma jurídica.',
    'Aplicar un modelo de toma de decisiones éticas.',
    'Reconocer dilemas éticos de las TIC: ética en el desarrollo de software, ciberacoso, discriminación, desinformación y plagio.',
  ],
  modeloDecision: [
    { paso: 'Identificar', descripcion: '¿Qué está pasando? ¿Quiénes se ven afectados (partes interesadas)?' },
    { paso: 'Determinar normas y valores', descripcion: '¿Qué leyes, códigos de ética y valores están en juego?' },
    { paso: 'Evaluar con tres lentes', descripcion: 'Consecuencias: ¿qué opción produce más bien y menos daño? Deberes: ¿qué obligaciones y derechos se respetan? Virtudes: ¿qué haría una persona íntegra?' },
    { paso: 'Actuar y revisar', descripcion: 'Decide, comunica con transparencia y aprende del resultado.' },
  ],
  aprendizajes: [
    'La moral son las costumbres de un grupo, la ética es la reflexión razonada sobre ellas y el derecho son normas obligatorias que sanciona el Estado. Algo legal no siempre es ético.',
    'Un modelo de decisión evita actuar por impulso: identificar a las personas afectadas, revisar normas y valores, evaluar con varias lentes y actuar con transparencia.',
    'En el desarrollo de software, el interés público y la seguridad de las personas están por encima de las fechas de entrega.',
    'Ciberacoso, discriminación, desinformación y plagio son dilemas cotidianos en las TIC; minimizarlos también es una decisión con consecuencias.',
  ],
  casos: [
  ],
});
