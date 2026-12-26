import { SITE_CONFIG } from '../config/site'
import type { TranslationDictionary } from './types'

export const es: TranslationDictionary = {
  meta: {
    defaultTitle: `${SITE_CONFIG.brandName} — Guía basada en evidencia y análisis local de tu CV`,
    defaultDescription:
      'Aprende a crear un currículum eficaz según fuentes oficiales (UE, SEPE, AEPD y universidades) y analiza tu PDF 100% en local sin subir tus datos a ningún servidor.',
    methodologyTitle: `Metodología y fuentes oficiales — ${SITE_CONFIG.brandName}`,
    methodologyDescription:
      'Consulta los organismos oficiales, sindicatos y fuentes académicas que respaldan cada recomendación del analizador.',
    privacyTitle: `Privacidad 100% local — ${SITE_CONFIG.brandName}`,
    privacyDescription:
      'Tu currículum nunca sale de tu navegador. Conoce cómo funciona el procesamiento y almacenamiento local.',
    reportTitle: `Informe de tu CV — ${SITE_CONFIG.brandName}`,
    reportDescription:
      'Consulta las recomendaciones detalladas de tu currículum sin distracciones y descárgalas en PDF o formato editable.',
    guidesTitle: `Guías prácticas sobre currículum y ATS — ${SITE_CONFIG.brandName}`,
    guidesDescription:
      'Guías claras y basadas en fuentes oficiales para mejorar tu currículum, pasar filtros ATS y proteger tu privacidad en España y la UE.',
    guideCvAtsTitle: 'CV ATS: qué es, cómo pasar los filtros y comprobarlo gratis',
    guideCvAtsDescription:
      'Descubre qué es un currículum ATS, cómo estructurarlo en PDF o Word para pasar los filtros y comprueba gratis cómo lo lee un ATS sin subir tus datos.',
  },
  nav: {
    skipToContent: 'Saltar al contenido principal',
    home: 'Inicio',
    analyze: 'Analizar CV',
    myCvs: 'Mis CVs',
    guides: 'Guías',
    guideCvAts: 'CV ATS',
    methodology: 'Metodología y fuentes',
    privacy: 'Privacidad',
    legalNotice: 'Aviso legal',
    cookies: 'Cookies',
    switchToDark: 'Cambiar a modo oscuro',
    switchToLight: 'Cambiar a modo claro',
    openMenu: 'Abrir menú de navegación',
    closeMenu: 'Cerrar menú de navegación',
  },
  home: {
    badge: 'Gratuito para siempre · Sin registro · Sin cookies · 100% local',
    heroTitle: 'Revisa y mejora tu currículum, sin que salga de tu navegador',
    heroLead:
      'Analiza tu PDF o DOCX al instante, comprueba cómo lo lee un sistema ATS y compáralo con ofertas reales usando criterios contrastados de fuentes oficiales como Europass, SEPE, AEPD, ESCO y universidades — todo en local, sin cuentas y sin enviar tus datos a ningún servidor.',
    heroCtaPrimary: 'Analizar mi CV ahora',
    heroCtaSecondary: 'Ver metodología y fuentes',
    privacyPill: 'Gratuito hoy y siempre · Sin cookies · Cero envíos a servidores.',
    guidelinesHeading: 'Directrices esenciales para un currículum eficaz',
    guidelinesIntro:
      'Antes de analizar tu documento, estas son las cuatro bases que coinciden en los manuales oficiales europeos, la normativa de protección de datos y la evidencia en selección de personal.',
    guideCvAtsCta: 'Leer la guía completa sobre CV ATS y cómo pasar los filtros',
    uploadBadge: 'Procesamiento 100% local · PDF, DOCX o texto',
    uploadHeading: 'Analiza tu currículum en tu propio navegador',
    uploadIntro:
      'Sube tu PDF o DOCX (o pega el texto de tu CV) y guarda varias versiones en tu propio navegador (por ejemplo: Desarrollo, Diseño editorial o Posproducción). Desde la sección «Mis CVs» podrás alternar entre ellas, comparar cada una con todas las ofertas que quieras y descargar cada informe en PDF o DOCX.',
    uploadRegionLabel: 'Zona de carga del currículum',
    uploadPlaceholderNote:
      'El módulo interactivo de carga de PDF y análisis determinista se conectará aquí en la Fase 1 del MVP.',
    sourcesHeading: 'Cada recomendación cita su fuente',
    sourcesIntro:
      'No improvisamos consejos ni copiamos mitos virales. Estas son las instituciones y organismos de referencia que alimentan nuestras reglas.',
    sourcesCta: 'Explorar metodología y todas las fuentes',
  },
  methodology: {
    heading: 'Metodología y fuentes oficiales',
    intro:
      'Todas las reglas de análisis de esta herramienta se apoyan en documentación pública de organismos europeos, administraciones de empleo, autoridades de protección de datos, sindicatos y centros universitarios de orientación profesional.',
    commitmentTitle: 'Compromiso de gratuidad y privacidad local',
    commitmentBody:
      'Este proyecto es un servicio gratuito y siempre lo será: sin cuentas obligatorias, sin muros de pago y sin cookies de seguimiento. Tanto la lectura de la información como el análisis de tu currículum y la exportación de informes ocurren de forma local en tu propio navegador.',
    sourcesSectionTitle: 'Catálogo de fuentes verificadas',
    responsible: {
      heading: 'Responsable del proyecto',
      whoHeading: 'Quién está detrás',
      whoBody:
        'Soy Marco Torres Walker (mtwdev), desarrollador web Full-Stack y Frontend con experiencia en diseño digital, UX/UI y arquitectura web. Diseño y mantengo esta herramienta de forma independiente, sin patrocinadores ni acuerdos comerciales con plataformas de empleo o generadores de CV.',
      linkedinLabel: 'LinkedIn',
      githubLabel: 'GitHub',
      whyHeading: 'Por qué y para qué he creado esta web',
      whyParagraphs: [
        'Buscar trabajo ya es bastante exigente como para encontrarse además con herramientas que cobran cuotas elevadas, obligan a registrarse o piden subir tus datos personales a un servidor externo solo para revisar tu currículum.',
        'Creé este proyecto para ofrecer una alternativa gratuita siempre, privada por diseño y transparente: todo se analiza en local dentro de tu propio navegador y cada recomendación se apoya en fuentes públicas, sindicales, académicas o profesionales verificables, evitando consejos sin fundamento de redes sociales.',
      ],
    },
  },
  privacy: {
    heading: 'Privacidad 100% local en tu navegador',
    intro:
      'Hemos diseñado este servicio gratuito para que puedas revisar tu currículum con total tranquilidad: el archivo se lee y evalúa íntegramente en la memoria de tu dispositivo, sin cuentas, sin cookies y sin servidores intermedios.',
    guarantees: [
      {
        title: 'Cero subidas a servidores',
        description:
          'Ni el archivo PDF ni el texto extraído abandonan tu navegador. Puedes comprobarlo en la pestaña Network de las herramientas de desarrollo.',
      },
      {
        title: 'Sin cookies ni rastreo',
        description:
          'No utilizamos cookies propias ni de terceros, ni analítica invasiva. Solo guardamos en tu navegador tu preferencia de tema claro/oscuro.',
      },
      {
        title: 'Almacenamiento temporal bajo tu control',
        description:
          'Para abrir el informe en una pestaña sin distracciones usamos almacenamiento local efímero en tu propio navegador, con un botón visible para borrarlo en cualquier momento.',
      },
      {
        title: 'Exportación directa en tu equipo',
        description:
          'Cuando descargas tu informe en PDF o formato editable (.docx), el archivo se genera localmente en tu ordenador sin pasar por servicios externos.',
      },
    ],
  },
  report: {
    heading: 'Mis CVs e informes locales',
    intro:
      'Espacio privado en tu propio navegador para guardar distintas versiones de tu currículum, revisar cada diagnóstico, comparar cada CV con múltiples ofertas de empleo y descargar o eliminar cualquiera en un clic. Nada sale de tu equipo y tus informes no caducan hasta que decidas borrarlos. Si cambias de navegador o de ordenador no podrás acceder a estos informes.',
    emptyStateTitle: 'Todavía no hay ningún informe cargado en esta sesión',
    emptyStateBody:
      'Vuelve a la página de inicio para subir tu PDF o pegar el texto de tu currículum y generar un análisis local.',
    emptyStateCta: 'Ir a analizar mi CV',
  },
  footer: {
    tagline: 'Servicio gratuito siempre, transparente, sin cookies y 100% local.',
    privacyNote: 'Ningún dato de tu CV se envía a servidores externos.',
    createdByPrefix: 'Creado por',
    createdBySuffix: 'sin patrocinadores.',
    rights: `${SITE_CONFIG.brandName} · Proyecto abierto al rigor y la privacidad.`,
  },
}
