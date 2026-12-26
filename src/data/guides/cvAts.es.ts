export interface GuideSubsection {
  readonly id: string
  readonly heading: string
  readonly paragraphs: readonly string[]
  readonly bullets?: readonly string[]
  readonly sourceIds?: readonly string[]
}

export interface GuideChecklistItem {
  readonly area: string
  readonly rule: string
  readonly why: string
}

export interface GuideComparisonRow {
  readonly aspect: string
  readonly failsAts: string
  readonly passesAts: string
}

export interface GuideStepItem {
  readonly number: string
  readonly title: string
  readonly description: string
}

export interface GuideFaqItem {
  readonly question: string
  readonly answer: string
}

export interface CvAtsGuideContent {
  readonly badge: string
  readonly heading: string
  readonly intro: string
  readonly primaryCtaLabel: string
  readonly secondaryCtaLabel: string
  readonly updatedLabel: string
  readonly definitionSection: {
    readonly id: string
    readonly heading: string
    readonly quickAnswer: string
    readonly paragraphs: readonly string[]
    readonly mythsHeading: string
    readonly myths: readonly string[]
  }
  readonly stepByStepSection: {
    readonly id: string
    readonly heading: string
    readonly intro: string
    readonly subsections: readonly GuideSubsection[]
  }
  readonly canvaSection: {
    readonly id: string
    readonly heading: string
    readonly intro: string
    readonly comparisonHeaders: {
      readonly aspect: string
      readonly failsAts: string
      readonly passesAts: string
    }
    readonly rows: readonly GuideComparisonRow[]
    readonly tip: string
  }
  readonly privacySection: {
    readonly id: string
    readonly heading: string
    readonly intro: string
    readonly bullets: readonly string[]
    readonly sourceIds: readonly string[]
    readonly sourceNote: string
  }
  readonly checklistSection: {
    readonly id: string
    readonly heading: string
    readonly intro: string
    readonly items: readonly GuideChecklistItem[]
    readonly sourceIds: readonly string[]
    readonly ctaTitle: string
    readonly ctaBody: string
    readonly ctaButton: string
  }
  readonly checkStepsSection: {
    readonly id: string
    readonly heading: string
    readonly intro: string
    readonly steps: readonly GuideStepItem[]
  }
  readonly faqSection: {
    readonly id: string
    readonly heading: string
    readonly items: readonly GuideFaqItem[]
  }
  readonly sourcesSection: {
    readonly id: string
    readonly heading: string
    readonly intro: string
    readonly sourceIds: readonly string[]
    readonly officialLinkLabel: string
    readonly methodologyCtaLabel: string
  }
}

export const cvAtsGuideEs: CvAtsGuideContent = {
  badge: 'Guía basada en evidencia · Actualizada 2026',
  heading: 'CV ATS: qué es, cómo hacer un currículum compatible y comprobar si pasa los filtros',
  intro:
    'Muchos currículums con buena experiencia quedan descartados antes de que los lea una persona porque el software de selección no consigue leer su estructura o no detecta las competencias clave. Aquí tienes las reglas reales —respaldadas por fuentes oficiales y académicas— y cómo comprobar tu PDF o DOCX gratis sin subir tus datos a ningún servidor.',
  primaryCtaLabel: 'Comprobar mi CV ATS gratis (100% local)',
  secondaryCtaLabel: 'Ver metodología y fuentes',
  updatedLabel: 'Basada en criterios de Harvard OCS, Europass, ESCO, SEPE y AEPD',
  definitionSection: {
    id: 'que-es-cv-ats',
    heading: '¿Qué es un CV ATS y cómo funcionan los filtros ATS?',
    quickAnswer:
      'Un CV ATS (Applicant Tracking System) es un currículum redactado y maquetado en texto limpio para que los programas de gestión de candidatos puedan extraer correctamente tus datos, experiencia y competencias sin perder información ni desordenar el contenido.',
    paragraphs: [
      'Un sistema ATS (como Workday, Greenhouse, Lever, Taleo o los filtros integrados en portales como InfoJobs y LinkedIn) actúa como base de datos y buscador para los equipos de recursos humanos. Al recibir tu archivo, un analizador automático (parser) convierte el documento a texto plano, clasifica tus secciones y permite filtrar candidatos por requisitos, titulaciones, idiomas o palabras clave de la oferta.',
      'Cuando el archivo es un PDF escaneado como imagen, utiliza dos columnas complejas, cuadros de texto flotantes o gráficos para mostrar habilidades, el parser puede mezclar frases, omitir fechas o dejar campos vacíos. El resultado es un currículum invisible aunque tu perfil encaje con el puesto.',
    ],
    mythsHeading: 'Dos mitos frecuentes sobre los filtros ATS',
    myths: [
      '«Un algoritmo de IA rechaza automáticamente el 80 % de los CVs»: en la mayoría de procesos en España y la UE, el ATS organiza y filtra por texto y preguntas de cribado; quien decide sigue siendo una persona, pero solo ve con claridad los CVs bien leídos.',
      '«Hace falta comprar una plantilla especial de pago»: un currículum ATS-friendly no necesita diseños caros ni suscripciones; de hecho, cuanto más limpio y estándar es el documento en Word o PDF con texto seleccionable, mejor lo leen los filtros.',
    ],
  },
  stepByStepSection: {
    id: 'como-hacer-curriculum-ats',
    heading: 'Cómo hacer un currículum vitae ATS-friendly paso a paso',
    intro:
      'Para que tu currículum pase los filtros ATS y resulte cómodo de leer para un reclutador humano, aplica estas cuatro reglas de estructura y contenido.',
    subsections: [
      {
        id: 'pdf-o-word',
        heading: 'Formato y tipo de archivo: ¿PDF o Word (DOCX)?',
        paragraphs: [
          'Tanto PDF como DOCX funcionan bien en los ATS actuales, siempre que el PDF se genere directamente desde un procesador de texto (Word, LibreOffice, Google Docs) y contenga texto seleccionable. Nunca exportes tu CV como imagen ni subas un escaneo.',
          'Una comprobación rápida: abre tu PDF, pulsa Ctrl+A (o Cmd+A) y pega el contenido en un bloc de notas. Si el texto aparece ordenado de arriba abajo y sin caracteres raros, el ATS podrá leerlo; si se mezclan columnas o faltan palabras, necesitas simplificar el diseño.',
        ],
      },
      {
        id: 'estructura-encabezados',
        heading: 'Estructura y encabezados estándar que entienden los filtros ATS',
        paragraphs: [
          'Los analizadores automáticos buscan títulos de sección reconocibles para clasificar tu trayectoria. Usar encabezados creativos como «Mi viaje» o «Dónde he dejado huella» dificulta la lectura automática.',
        ],
        bullets: [
          'Usa diseño en una sola columna de arriba abajo, sin tablas anidadas ni cuadros de texto flotantes.',
          'Emplea encabezados estándar: Perfil profesional, Experiencia profesional, Formación, Competencias e Idiomas.',
          'Coloca nombre, email, teléfono y enlace profesional en el cuerpo principal del documento, no dentro del encabezado o pie de página de Word.',
          'Usa fechas consistentes en todo el CV (por ejemplo, 03/2023 – Actualidad) y tipografías estándar legibles.',
        ],
        sourceIds: ['europass-cv', 'sepe-orientacion'],
      },
      {
        id: 'formato-harvard',
        heading: '¿Funciona el formato Harvard para un CV ATS?',
        paragraphs: [
          'Sí. El estilo recomendado por la Office of Career Services de Harvard (Harvard OCS) —una columna, jerarquía tipográfica limpia, viñetas con verbos de acción y logros medibles— es uno de los modelos más compatibles con filtros ATS porque prioriza el contenido legible sobre el adorno visual.',
          'Si buscas una plantilla de CV ATS gratis, no necesitas nada más complejo que replicar esa estructura limpia en Google Docs, Word o LibreOffice y verificar después cómo se extrae el texto.',
        ],
        sourceIds: ['harvard-ocs'],
      },
      {
        id: 'palabras-clave-esco',
        heading: 'Palabras clave y competencias: cómo adaptar tu CV a cada oferta',
        paragraphs: [
          'Superar la lectura técnica es solo la mitad del trabajo: el ATS y el equipo de selección buscan coincidencia real con las funciones del puesto. Revisa la oferta y refleja en tu experiencia y competencias los términos exactos que describen tu trabajo real (herramientas, tecnologías, metodologías, certificaciones e idiomas).',
          'En Europa, la taxonomía oficial ESCO (Clasificación Europea de Capacidades, Competencias, Cualificaciones y Ocupaciones) sirve como referencia común entre empresas y portales de empleo. Evita repetir palabras clave artificialmente o esconder texto blanco: los sistemas actuales lo detectan y genera rechazo inmediato en la revisión humana.',
        ],
        sourceIds: ['esco-eu', 'europass-cv'],
      },
    ],
  },
  canvaSection: {
    id: 'cv-ats-canva',
    heading: '¿Un CV hecho en Canva pasa los filtros ATS? (y qué revisar si lo usas)',
    intro:
      'Canva es una herramienta popular para diseñar currículums, pero muchas de sus plantillas visuales causan problemas al pasar por filtros ATS. Puedes usarlo si eliges una plantilla minimalista de una sola columna y compruebas el PDF resultante.',
    comparisonHeaders: {
      aspect: 'Elemento del CV',
      failsAts: 'Suele fallar en filtros ATS',
      passesAts: 'Formato ATS-friendly',
    },
    rows: [
      {
        aspect: 'Columnas y cajas',
        failsAts: 'Dos columnas con bloques independientes que se mezclan al extraer texto.',
        passesAts: 'Una sola columna con flujo vertical claro.',
      },
      {
        aspect: 'Nivel de idiomas o skills',
        failsAts: 'Barras de progreso, estrellas o gráficos (el ATS no lee el nivel).',
        passesAts: 'Texto explícito: «Inglés — C1 (Avanzado)» según marco MCER.',
      },
      {
        aspect: 'Iconos y símbolos',
        failsAts: 'Iconos vectoriales en lugar de etiquetas o viñetas decorativas.',
        passesAts: 'Viñetas estándar (• o -) y texto claro para teléfono, email y enlaces.',
      },
      {
        aspect: 'Exportación PDF',
        failsAts: 'PDF aplanado como imagen o texto convertido a curvas.',
        passesAts: 'PDF estándar con texto 100 % seleccionable y verificable.',
      },
    ],
    tip: 'Si ya tienes tu CV hecho en Canva, súbelo a DoctorCV y despliega la vista «Así ve tu CV un sistema ATS»: verás en segundos si las frases salen ordenadas o descolocadas.',
  },
  privacySection: {
    id: 'cv-ats-espana-foto-datos',
    heading: '¿Un CV ATS en España debe llevar foto y datos personales?',
    intro:
      'En España sigue existiendo la costumbre de añadir fotografía, DNI, fecha de nacimiento o dirección completa, pero ni los filtros ATS los necesitan ni las recomendaciones oficiales aconsejan incluirlos por defecto.',
    bullets: [
      'Fotografía: un sistema ATS ignora la imagen y, en algunos diseños, incrustarla desplaza columnas o incrementa el peso del PDF. Salvo que el puesto requiera imagen explícitamente, un currículum sin foto es más limpio y evita sesgos.',
      'Minimización de datos (RGPD y AEPD): omite DNI/NIE, fecha de nacimiento, estado civil y dirección postal exacta. Basta con ciudad o provincia, teléfono, correo electrónico profesional y enlace a LinkedIn o portfolio.',
      'Igualdad de trato: el Instituto de las Mujeres y las guías europeas recomiendan centrar el CV en competencias, logros y experiencia verificable.',
    ],
    sourceIds: ['aepd-rgpd-cv', 'instituto-mujeres-cv-ciego', 'eures-living-working'],
    sourceNote:
      'Todas las reglas de privacidad de DoctorCV enlazan directamente a la documentación oficial de la AEPD, el SEPE y Europass.',
  },
  checklistSection: {
    id: 'checklist-cv-ats',
    heading: 'Checklist de 12 puntos para comprobar si tu CV pasa un filtro ATS',
    intro: 'Repasa estos 12 puntos antes de enviar tu currículum a cualquier proceso de selección:',
    items: [
      {
        area: 'Archivo',
        rule: 'PDF con texto seleccionable o DOCX estándar.',
        why: 'Evita que el parser reciba una imagen en blanco.',
      },
      {
        area: 'Maquetación',
        rule: 'Diseño en una sola columna sin tablas anidadas.',
        why: 'Mantiene el orden lógico de lectura de arriba abajo.',
      },
      {
        area: 'Contacto',
        rule: 'Datos de contacto en el cuerpo principal (no en encabezado/pie).',
        why: 'Muchos ATS omiten encabezados y pies de página.',
      },
      {
        area: 'Encabezados',
        rule: 'Títulos estándar (Experiencia, Formación, Competencias, Idiomas).',
        why: 'Facilita la clasificación automática de cada bloque.',
      },
      {
        area: 'Fechas',
        rule: 'Formato homogéneo (MM/AAAA) en experiencia y formación.',
        why: 'Permite calcular correctamente años de experiencia.',
      },
      {
        area: 'Gráficos',
        rule: 'Sin barras de nivel, estrellas ni infografías para competencias.',
        why: 'Los ATS no interpretan valores visuales.',
      },
      {
        area: 'Símbolos',
        rule: 'Viñetas simples y sin iconos decorativos incrustados.',
        why: 'Evita caracteres rotos al convertir a texto plano.',
      },
      {
        area: 'Privacidad',
        rule: 'Sin DNI/NIE, edad, estado civil ni dirección postal completa.',
        why: 'Cumple minimización RGPD y evita exponer datos sensibles.',
      },
      {
        area: 'Impacto',
        rule: 'Viñetas iniciadas con verbos de acción y resultados cuantificados.',
        why: 'Destaca en la revisión humana tras pasar el filtro.',
      },
      {
        area: 'Adecuación',
        rule: 'Palabras clave y competencias alineadas con la oferta real.',
        why: 'Aumenta la relevancia en búsquedas internas del ATS.',
      },
      {
        area: 'Extensión',
        rule: '1 página (perfiles junior) o 2 páginas máximo (experiencia amplia).',
        why: 'Mejora la densidad informativa y la lectura rápida.',
      },
      {
        area: 'Verificación',
        rule: 'Comprobación previa del texto plano extraído.',
        why: 'Confirma que no hay columnas cruzadas ni enlaces rotos.',
      },
    ],
    sourceIds: ['harvard-ocs', 'europass-cv', 'cipd-recruitment'],
    ctaTitle: 'Comprueba estos 12 puntos automáticamente en 5 segundos',
    ctaBody:
      'Sube tu PDF o DOCX a DoctorCV: analizamos legibilidad ATS, privacidad RGPD, estructura e impacto directamente en tu navegador, sin registro y sin enviar tu currículum a ningún servidor.',
    ctaButton: 'Analizar mi CV ahora gratis',
  },
  checkStepsSection: {
    id: 'ats-check-gratis-local',
    heading: 'Cómo hacer un ATS check gratis y sin subir tus datos a la nube',
    intro:
      'La mayoría de comprobadores ATS online obligan a crear cuenta, almacenan tu currículum en servidores externos o bloquean el informe tras una suscripción. Con DoctorCV puedes hacer el ATS check en tres pasos y con privacidad verificable:',
    steps: [
      {
        number: '01',
        title: 'Carga tu PDF, DOCX o texto en local',
        description:
          'Abre el analizador en tu navegador. El archivo se lee exclusivamente en la memoria de tu dispositivo (funciona incluso sin conexión a internet).',
      },
      {
        number: '02',
        title: 'Revisa tu puntuación ATS y el texto plano',
        description:
          'Consulta el bloque de Legibilidad técnica (ATS) y despliega la vista «Así ve tu CV un sistema ATS» para detectar columnas desordenadas, PDFs escaneados o símbolos conflictivos.',
      },
      {
        number: '03',
        title: 'Compara tu CV con una oferta real (ESCO + IA local)',
        description:
          'Pega el texto de la oferta a la que vas a postular para ver qué competencias ESCO ya cubres, cuáles te faltan y tu afinidad temática opcional con IA ejecutada en tu propio navegador.',
      },
    ],
  },
  faqSection: {
    id: 'preguntas-frecuentes-cv-ats',
    heading: 'Preguntas frecuentes sobre el currículum ATS',
    items: [
      {
        question: '¿Qué es un CV ATS en pocas palabras?',
        answer:
          'Es un currículum estructurado con texto limpio y secciones estándar para que los sistemas de seguimiento de candidatos (ATS) puedan leerlo, indexarlo y compararlo con las ofertas sin perder datos.',
      },
      {
        question: '¿Es mejor enviar el CV ATS en PDF o en Word (DOCX)?',
        answer:
          'Ambos formatos son válidos si contienen texto seleccionable. El PDF mantiene intacto el diseño en cualquier dispositivo, mientras que algunos portales corporativos antiguos prefieren DOCX. Lo importante es no subir nunca un PDF escaneado como imagen.',
      },
      {
        question: '¿Puedo usar dos columnas o iconos en un currículum ATS?',
        answer:
          'Es preferible evitar dos columnas e iconos decorativos. Aunque algunos ATS modernos intentan reconstruir columnas, con frecuencia mezclan líneas de distintos bloques y dejan fuera información clave.',
      },
      {
        question: '¿Cómo sé si mi PDF es escaneado y un ATS no puede leerlo?',
        answer:
          'Intenta seleccionar una palabra con el ratón dentro del PDF o súbelo a DoctorCV: el analizador detecta automáticamente si el archivo carece de capa de texto y te avisa de inmediato.',
      },
      {
        question: '¿Es seguro subir mi CV a un verificador ATS online?',
        answer:
          'Un currículum contiene datos personales sensibles. Antes de subirlo a cualquier plataforma en la nube, revisa su política de retención. En DoctorCV no existe esa exposición: el análisis ocurre 100 % en tu navegador, sin cookies y sin envíos a servidores externos.',
      },
    ],
  },
  sourcesSection: {
    id: 'fuentes-oficiales-cv-ats',
    heading: 'Fuentes oficiales y académicas citadas en esta guía',
    intro:
      'Cada recomendación de esta guía se apoya en documentación pública de organismos europeos, administraciones españolas y centros de referencia en selección y orientación profesional:',
    sourceIds: [
      'harvard-ocs',
      'europass-cv',
      'esco-eu',
      'sepe-orientacion',
      'aepd-rgpd-cv',
      'instituto-mujeres-cv-ciego',
    ],
    officialLinkLabel: 'Consultar fuente oficial',
    methodologyCtaLabel: 'Ver catálogo completo de fuentes en Metodología',
  },
}
