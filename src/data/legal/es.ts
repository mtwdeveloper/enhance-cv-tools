import { SITE_CONFIG } from '../../config/site';
import type { LegalContent } from './types';

/**
 * Textos legales adaptados de mtwdev.com para el funcionamiento 100% local de DoctorCV.
 * Nota de seguridad: el NIF y el correo electrónico legal no se incluyen en el repo público
 * hasta que decidas exactamente cuáles publicar antes del despliegue en producción.
 */
export const legalContentEs: LegalContent = {
  lastUpdated: 'Última actualización: diciembre de 2026',
  notice: {
    title: `Aviso legal — ${SITE_CONFIG.brandName}`,
    description: `Información legal, condiciones de uso y responsabilidad de ${SITE_CONFIG.brandName}.`,
    badge: 'LSSI-CE · Información legal',
    heading: 'Aviso legal',
    sections: [
      {
        id: 'titular',
        heading: '1. Datos identificativos del titular',
        paragraphs: [
          'En cumplimiento de lo dispuesto en la Ley 34/2002, de 11 de julio, de Servicios de la Sociedad de la Información y de Comercio Electrónico (LSSI-CE), se informa de los datos del titular de este sitio web:',
        ],
        bullets: [
          `Titular: ${SITE_CONFIG.author.fullName}`,
          `Nombre comercial: ${SITE_CONFIG.author.handle}`,
          'NIF/DNI: Pendiente de completar antes de la publicación en producción',
          'Domicilio: Ibiza, Islas Baleares, España',
          'Email de contacto legal: Pendiente de confirmar antes de la publicación en producción',
          'Actividad: Desarrollo web y mantenimiento independiente de esta herramienta gratuita.',
        ],
      },
      {
        id: 'objeto',
        heading: '2. Objeto y ámbito de aplicación',
        paragraphs: [
          `${SITE_CONFIG.brandName} es un servicio gratuito, sin registro y sin patrocinadores, orientado a difundir buenas prácticas sobre redacción de currículums basadas en fuentes oficiales y académicas, y a ofrecer un analizador técnico que se ejecuta íntegramente en el navegador del usuario.`,
          'El acceso y uso de este sitio web atribuye la condición de usuario e implica la aceptación de las presentes condiciones.',
        ],
      },
      {
        id: 'responsabilidad',
        heading: '3. Condiciones de uso y responsabilidad',
        paragraphs: [
          'El usuario se compromete a hacer un uso lícito y adecuado de los contenidos y utilidades de la web.',
          'Las puntuaciones y recomendaciones generadas tienen carácter exclusivamente orientativo e informativo: no sustituyen asesoramiento laboral, jurídico o profesional individualizado, ni garantizan la obtención de entrevistas o empleo. El titular no se responsabiliza de decisiones tomadas únicamente a partir del informe automatizado ni de posibles interrupciones técnicas temporales.',
        ],
      },
      {
        id: 'propiedad',
        heading: '4. Propiedad intelectual e industrial',
        paragraphs: [
          'Los contenidos originales, diseño, marca y estructura del sitio pertenecen a su titular o a terceros que han autorizado su uso. En caso de publicarse el código fuente bajo una licencia abierta (por ejemplo, MIT), el uso y redistribución del código se regirán por los términos de dicha licencia.',
          'Los documentos, guías y normativas externas citados pertenecen a sus respectivos organismos públicos, sindicatos, universidades o asociaciones profesionales.',
        ],
      },
      {
        id: 'enlaces',
        heading: '5. Enlaces a terceros',
        paragraphs: [
          'Este sitio incluye enlaces a fuentes oficiales, académicas y perfiles externos. El titular no controla ni asume responsabilidad sobre el contenido, disponibilidad o políticas de privacidad de dichos sitios de terceros.',
        ],
      },
      {
        id: 'legislacion',
        heading: '6. Legislación aplicable y jurisdicción',
        paragraphs: [
          'Para la resolución de cualquier controversia relacionada con este sitio web será de aplicación la legislación española, siendo competentes los Juzgados y Tribunales correspondientes al domicilio del titular.',
        ],
      },
    ],
  },
  privacy: {
    title: `Política de privacidad — ${SITE_CONFIG.brandName}`,
    description:
      'Tu currículum nunca sale de tu navegador. Conoce cómo funciona el procesamiento local y tus derechos conforme al RGPD y la LOPDGDD.',
    badge: 'RGPD · Privacidad 100% local',
    heading: 'Política de privacidad',
    intro:
      'Hemos diseñado este servicio gratuito para que puedas revisar tu currículum con total tranquilidad: el archivo se lee y evalúa íntegramente en la memoria de tu dispositivo, sin cuentas, sin cookies y sin servidores intermedios.',
    sections: [
      {
        id: 'responsable',
        heading: '1. Responsable del tratamiento',
        paragraphs: [
          'De conformidad con el Reglamento (UE) 2016/679 General de Protección de Datos (RGPD) y la Ley Orgánica 3/2018 (LOPDGDD):',
        ],
        bullets: [
          `Responsable: ${SITE_CONFIG.author.fullName} (${SITE_CONFIG.author.handle})`,
          'NIF/DNI: Pendiente de completar antes de la publicación en producción',
          'Email de contacto / ejercicio de derechos: Pendiente de confirmar antes de la publicación en producción',
        ],
      },
      {
        id: 'datos-cv',
        heading: '2. Tratamiento de los currículums analizados (0% servidor)',
        paragraphs: [
          'El archivo PDF que seleccionas o el texto que pegas en el analizador se procesa exclusivamente en tu navegador mediante JavaScript local. Ni el archivo original ni el texto extraído ni los resultados del informe se envían, almacenan ni registran en ningún servidor propio ni de terceros.',
          'Al pulsar «Descargar PDF» o «Descargar DOCX editable», el documento se genera igualmente en local en tu dispositivo.',
        ],
      },
      {
        id: 'otros-datos',
        heading: '3. Otros datos recopilados y finalidad',
        paragraphs: [
          'Este sitio no dispone de formularios de registro, cuentas de usuario, analítica invasiva ni publicidad con rastreo.',
          'Únicamente se tratarían datos personales si decides escribir voluntariamente a la dirección de correo de contacto legal cuando esté publicada, con la sola finalidad de atender y responder tu consulta (base jurídica: consentimiento del interesado, art. 6.1.a RGPD).',
        ],
      },
      {
        id: 'conservacion',
        heading: '4. Conservación y cesión de datos',
        paragraphs: [
          'Los informes y CVs que guardas en la sección «Mis CVs» permanecen exclusivamente en tu propio navegador (sin caducidad automática) hasta que decidas borrarlos uno a uno o todos de golpe desde los botones de eliminación, o al limpiar los datos del sitio.',
          'En caso de consultas voluntarias por correo electrónico, los datos se conservarían solo el tiempo necesario para atender la solicitud y no se cederán ni venderán a terceros, salvo obligación legal.',
        ],
      },
      {
        id: 'derechos',
        heading: '5. Derechos del usuario',
        paragraphs: [
          'Puedes ejercer los derechos de acceso, rectificación, supresión, limitación del tratamiento, oposición y portabilidad cuando proceda escribiendo al correo legal indicado una vez publicado en producción.',
          'Asimismo, tienes derecho a presentar una reclamación ante la Agencia Española de Protección de Datos (www.aepd.es) si consideras vulnerados tus derechos.',
        ],
      },
    ],
  },
  cookies: {
    title: `Política de cookies — ${SITE_CONFIG.brandName}`,
    description: `${SITE_CONFIG.brandName} no utiliza cookies ni rastreo. Consulta el detalle técnico del almacenamiento local estrictamente necesario.`,
    badge: 'Sin cookies · Almacenamiento local',
    heading: 'Política de cookies',
    intro: `${SITE_CONFIG.brandName} NO utiliza cookies propias ni de terceros, ni analítica, ni publicidad con seguimiento, ni elaboración de perfiles.`,
    storageHeading: 'Almacenamiento técnico local estrictamente necesario',
    storageEntries: [
      {
        key: 'color-scheme',
        technology: 'localStorage',
        purpose: 'Recordar si has seleccionado manualmente modo claro u oscuro.',
        duration: 'Hasta que cambies la preferencia o borres los datos del navegador.',
        personalData: 'Ninguno.',
      },
      {
        key: 'doctorcv-last-report-id',
        technology: 'localStorage',
        purpose: 'Recordar el identificador local aleatorio del último informe generado en tu equipo.',
        duration: 'Hasta que borres el informe o los datos del navegador.',
        personalData: 'Ninguno (solo un identificador aleatorio sin información personal).',
      },
      {
        key: 'doctorcv-local (store: reports)',
        technology: 'IndexedDB',
        purpose: 'Guardar tus análisis de CVs y comparaciones de ofertas en «Mis CVs» sin pasar por ningún servidor.',
        duration: 'Persistente en tu navegador hasta que los borres manualmente o limpies los datos del sitio.',
        personalData: 'Se guarda exclusivamente en tu dispositivo; nunca se envía a la red.',
      },
    ],
    sections: [
      {
        id: 'que-son',
        heading: '1. ¿Qué son las cookies y el almacenamiento local?',
        paragraphs: [
          'Una cookie es un pequeño archivo que se almacena en tu navegador y suele enviarse en cada petición al servidor. El almacenamiento local (localStorage e IndexedDB) permanece únicamente en tu navegador y no se transmite automáticamente a ningún servidor.',
        ],
      },
      {
        id: 'consentimiento',
        heading: '2. Exención de banner de cookies',
        paragraphs: [
          'Al no emplear cookies analíticas ni publicitarias y utilizar únicamente almacenamiento local con fines técnicos estrictamente necesarios para las funciones solicitadas por el propio usuario, no se requiere consentimiento previo conforme al artículo 22.2 de la Ley 34/2002 (LSSI-CE) y las directrices de la AEPD.',
        ],
      },
      {
        id: 'gestion',
        heading: '3. Cómo gestionar o borrar el almacenamiento en tu navegador',
        paragraphs: [
          'Además del botón «Borrar de mi navegador» disponible dentro de cada informe, puedes eliminar todo el almacenamiento del sitio desde los ajustes de tu navegador:',
        ],
        bullets: [
          'Google Chrome / Vivaldi: Configuración > Privacidad y seguridad > Cookies y otros datos de sitios.',
          'Mozilla Firefox: Ajustes > Privacidad y seguridad > Cookies y datos del sitio.',
          'Apple Safari: Ajustes > Privacidad > Gestionar datos de sitios web.',
          'Microsoft Edge: Configuración > Cookies y permisos del sitio.',
        ],
      },
    ],
  },
};
