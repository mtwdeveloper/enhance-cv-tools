import type { HomeContent } from './types'

export const homeContentEs: HomeContent = {
  trustPoints: [
    {
      id: 'local-only',
      icon: 'lock',
      label: 'Cero envíos a servidores',
    },
    {
      id: 'official-sources',
      icon: 'book',
      label: '11 fuentes oficiales y académicas',
    },
    {
      id: 'formats',
      icon: 'upload',
      label: 'PDF, DOCX o texto · Exportable',
    },
  ],
  steps: {
    eyebrow: 'Cómo funciona',
    heading: 'Más opciones de conseguir entrevistas en 4 pasos',
    intro:
      'Sin crear cuentas ni subir tu archivo a la nube. En menos de un minuto tienes un diagnóstico claro y accionable sobre tu propio equipo.',
    items: [
      {
        number: '01',
        icon: 'upload',
        title: 'Sube tu CV o pega el texto',
        description:
          'Acepta PDF, DOCX o texto plano. La extracción y lectura ocurren íntegramente en la memoria de tu navegador.',
      },
      {
        number: '02',
        icon: 'clipboard',
        title: 'Revisa el diagnóstico por áreas',
        description:
          'Evaluamos Privacidad (RGPD), Estructura, Impacto y Legibilidad ATS indicando cuántos puntos resta cada mejora y su fuente.',
      },
      {
        number: '03',
        icon: 'target',
        title: 'Compáralo con ofertas reales',
        description:
          'Cruza tu CV con vacantes concretas mediante la taxonomía europea ESCO al instante y, si quieres, afinidad temática con IA local.',
      },
      {
        number: '04',
        icon: 'folder',
        title: 'Guarda versiones y exporta',
        description:
          'Organiza distintos perfiles en «Mis CVs» sin caducidad y descarga cada informe en PDF o DOCX editable en un clic.',
      },
    ],
  },
  features: {
    eyebrow: 'Herramientas',
    heading: 'Qué te ofrece DoctorCV',
    intro:
      'Todo lo necesario para revisar, adaptar y conservar tus candidaturas con criterio técnico, privacidad real y cero fricción.',
    items: [
      {
        id: 'audit-4d',
        icon: 'clipboard',
        title: 'Diagnóstico en 4 dimensiones',
        description:
          'Comprobaciones deterministas e instantáneas sobre protección de datos, estructura cronológica, verbos de acción, métricas y legibilidad técnica.',
      },
      {
        id: 'ats-preview',
        icon: 'eye',
        title: 'Vista previa para sistemas ATS',
        description:
          'Comprueba el texto plano exacto que extrae un lector automático, ordenando columnas por coordenadas y detectando PDFs escaneados.',
      },
      {
        id: 'job-matching',
        icon: 'target',
        title: 'Comparador con ofertas (ESCO + IA local)',
        description:
          'Detecta competencias coincidentes y ausentes con ESCO en 0 ms y añade, opcionalmente, afinidad semántica con IA ejecutada en tu propio dispositivo.',
      },
      {
        id: 'local-library',
        icon: 'folder',
        title: 'Biblioteca privada «Mis CVs»',
        description:
          'Guarda varias versiones de tu currículum en IndexedDB (base de datos local en tu navegador), compáralas con múltiples ofertas, reevalúalas al mejorar reglas y bórralas cuando quieras.',
      },
      {
        id: 'export-reports',
        icon: 'download',
        title: 'Exportación local en PDF y DOCX',
        description:
          'Llévate el informe completo en PDF o en formato editable para trabajar sobre tus correcciones, con enlaces clicables a cada organismo citado.',
      },
      {
        id: 'upcoming',
        icon: 'sparkles',
        title: 'En evolución continua',
        badge: 'Próximamente',
        upcoming: true,
        description:
          'Trabajamos en nuevas utilidades locales para apoyar tu candidatura, guías prácticas por temática y mejoras opcionales con IA en el navegador.',
      },
    ],
  },
  philosophy: {
    eyebrow: 'Nuestra filosofía',
    heading: 'Qué nos hace diferentes',
    intro:
      'La mayoría de revisores de CV te piden subir tus datos personales a un servidor y bloquean el informe tras una suscripción. DoctorCV nace justo con el enfoque opuesto.',
    items: [
      {
        id: 'verifiable-privacy',
        icon: 'shield',
        title: 'Privacidad verificable, no solo prometida',
        description:
          'Tu currículum nunca abandona tu navegador: ni para leer el PDF ni para analizarlo ni para exportarlo. Puedes comprobarlo tú mismo: desconecta el Wi-Fi o activa el modo avión y sube tu CV; el análisis, la comparación ESCO y la descarga en PDF o DOCX funcionarán exactamente igual. Para la comparción con IA necesitas internet para descargar la IA si no lo has hecho ya.',
        contrastNote: 'Frente a revisores en la nube que almacenan tu CV en servidores externos.',
      },
      {
        id: 'always-free',
        icon: 'heart',
        title: 'Gratuito hoy y siempre, sin muros ocultos',
        description:
          'Sin registros obligatorios, sin tarjetas de crédito ni informes bloqueados a mitad de página. Acceso completo desde el primer segundo.',
        contrastNote:
          'Frente a herramientas freemium que cobran al intentar ver o descargar el informe.',
      },
      {
        id: 'evidence-based',
        icon: 'book',
        title: 'Criterios citados, no consejos virales',
        description:
          'Cada alerta enlaza con la fuente correspondiente en organismos públicos, sindicatos, universidades o asociaciones de RRHH (Europass, SEPE, AEPD, ESCO, Harvard OCS, CIPD).',
        contrastNote:
          'Frente a cajas negras que dan puntuaciones arbitrarias sin explicar de dónde salen.',
      },
      {
        id: 'no-cookies',
        icon: 'check',
        title: 'Independiente, sin cookies ni rastreo',
        description:
          'Cero cookies propias ni de terceros, cero analítica invasiva y sin patrocinadores comerciales. Solo almacenamiento técnico local bajo tu control.',
        contrastNote:
          'Frente a plataformas financiadas con perfiles de datos o acuerdos de terceros.',
      },
    ],
  },
  faq: {
    eyebrow: 'Preguntas frecuentes',
    heading: 'Dudas habituales antes de empezar',
    intro:
      'Respuestas directas sobre cómo funciona el análisis, tus datos y los criterios que aplicamos.',
    items: [
      {
        id: 'is-it-free',
        question: '¿DoctorCV es realmente gratuito o tiene funciones de pago?',
        answer:
          'Es gratuito al 100%, sin cuentas obligatorias ni muros de pago al final del análisis. El proyecto está diseñado como una herramienta estática de bajo coste de mantenimiento y sin patrocinadores.',
      },
      {
        id: 'data-privacy',
        question: '¿Qué ocurre con los datos personales de mi currículum?',
        answer:
          'Nada se envía a ningún servidor. Tanto la extracción de PDF/DOCX como el análisis de reglas, el matching ESCO y la exportación a PDF o DOCX ocurren exclusivamente en la memoria de tu navegador.',
      },
      {
        id: 'what-is-ats',
        question: '¿Qué es un sistema ATS y por qué importa revisar cómo lee mi CV?',
        answer:
          'Un ATS (Applicant Tracking System) es el software que usan muchas empresas para recibir y organizar candidaturas. Si tu PDF es una imagen escaneada o tiene maquetaciones complejas, el texto puede quedar mezclado o ilegible. Nuestra vista previa te muestra el texto plano real extraído.',
      },
      {
        id: 'esco-vs-ai',
        question: '¿Qué diferencia hay entre la coincidencia ESCO y la afinidad con IA local?',
        answer:
          'La coincidencia ESCO es determinista e instantánea: identifica competencias concretas de la oferta que aparecen o faltan en tu CV. La afinidad temática con IA local es opcional, descarga un modelo multilingüe una sola vez en tu navegador (~120 MB) y estima el encaje global del perfil sin sustituir la revisión de requisitos específicos.',
      },
      {
        id: 'where-stored',
        question: '¿Dónde se guardan mis análisis en «Mis CVs» y cómo puedo borrarlos?',
        answer:
          'Se almacenan únicamente en la base de datos local (IndexedDB) de tu propio navegador y no caducan automáticamente. Puedes renombrarlos, reevaluarlos o eliminarlos de forma individual o total en un clic desde «Mis CVs».',
      },
      {
        id: 'what-is-pwa',
        question: '¿Qué es una PWA y por qué puedes instalar DoctorCV en tu dispositivo?',
        answer:
          'Una PWA (Aplicación Web Progresiva) permite instalar esta web como una aplicación más en tu ordenador o móvil directamente desde el navegador, sin pasar por tiendas de apps. La ofrecemos porque refuerza nuestra privacidad: una vez cargada o instalada, funciona incluso sin conexión a internet (puedes activar el modo avión y seguir analizando tu CV, comparando con ESCO o descargando informes en PDF y DOCX). Solo la primera descarga del modelo opcional de IA local necesita red.',
      },
      {
        id: 'photo-dni-spain',
        question: '¿Es obligatorio incluir foto, DNI o fecha de nacimiento en España?',
        answer:
          'No. Conforme al principio de minimización de datos de la AEPD y las recomendaciones del Instituto de las Mujeres y Europass, en las fases iniciales de selección conviene omitir DNI/NIE, estado civil, edad, fecha de nacimiento y dirección postal exacta.',
      },
      {
        id: 'explain-terms',
        question: '¿Qué significan ATS, Europass, SEPE, AEPD y ESCO?',
        terms: [
          {
            label: 'ATS',
            description: 'Applicant Tracking System (Sistema de Seguimiento de Candidatos).',
          },
          {
            label: 'Europass',
            description:
              'Conjunto de herramientas de la Unión Europea para documentar competencias, titulaciones y currículums.',
          },
          {
            label: 'SEPE',
            description: 'Servicio Público de Empleo Estatal.',
          },
          {
            label: 'AEPD',
            description: 'Agencia Española de Protección de Datos.',
          },
          {
            label: 'ESCO',
            description:
              'European Skills, Competences, Qualifications and Occupations (Clasificación Europea de Competencias, Titulaciones y Ocupaciones).',
          },
        ],
      },
    ],
  },
}
