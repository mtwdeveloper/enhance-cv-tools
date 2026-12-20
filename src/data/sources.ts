export type SourceCategory =
  | 'eu'
  | 'spain-public'
  | 'unions'
  | 'academic'
  | 'hr-associations';

export interface OfficialSource {
  id: string;
  shortLabel: string;
  organization: string;
  title: string;
  category: SourceCategory;
  scope: 'ES' | 'UE' | 'Internacional';
  url: string;
  summary: string;
}

export const SOURCE_CATEGORY_LABELS_ES: Record<SourceCategory, string> = {
  eu: 'Unión Europea',
  'spain-public': 'Administración Pública (España)',
  unions: 'Sindicatos y Derechos Laborales',
  academic: 'Comunidad Académica y Universidades',
  'hr-associations': 'Asociaciones Profesionales de RRHH',
};

export const OFFICIAL_SOURCES: readonly OfficialSource[] = [
  {
    id: 'europass-cv',
    shortLabel: 'Europass (UE)',
    organization: 'Comisión Europea — Europass',
    title: 'Guía oficial para redactar tu currículum en Europa',
    category: 'eu',
    scope: 'UE',
    url: 'https://europass.europa.eu/es/create-europass-cv',
    summary:
      'Estándar europeo sobre estructura clara del CV, orden cronológico inverso, descripción de competencias y adaptación al puesto.',
  },
  {
    id: 'eures-living-working',
    shortLabel: 'EURES (UE)',
    organization: 'Comisión Europea — Red EURES',
    title: 'Consejos prácticos para buscar empleo en países europeos',
    category: 'eu',
    scope: 'UE',
    url: 'https://eures.europa.eu/index_es',
    summary:
      'Orientación oficial sobre diferencias culturales en selección entre países de la UE (uso de fotografía, extensión y formatos).',
  },
  {
    id: 'esco-eu',
    shortLabel: 'ESCO (UE)',
    organization: 'Comisión Europea — Clasificación ESCO',
    title: 'Clasificación Europea de Capacidades, Competencias, Cualificaciones y Ocupaciones',
    category: 'eu',
    scope: 'UE',
    url: 'https://esco.ec.europa.eu/es',
    summary:
      'Taxonomía multilingüe abierta de ocupaciones y habilidades utilizada como referencia objetiva de competencias profesionales.',
  },
  {
    id: 'sepe-orientacion',
    shortLabel: 'SEPE',
    organization: 'Servicio Público de Empleo Estatal (SEPE)',
    title: 'Recursos de orientación laboral y búsqueda de empleo',
    category: 'spain-public',
    scope: 'ES',
    url: 'https://www.sepe.es/HomeSepe/es/Personas/encontrar-trabajo.html',
    summary:
      'Recomendaciones públicas del sistema estatal de empleo sobre estructura del currículum, carta de presentación y candidaturas en España.',
  },
  {
    id: 'aepd-rgpd-cv',
    shortLabel: 'AEPD (RGPD)',
    organization: 'Agencia Española de Protección de Datos (AEPD)',
    title: 'Guía de protección de datos en las relaciones laborales',
    category: 'spain-public',
    scope: 'ES',
    url: 'https://www.aepd.es/guias/la-proteccion-de-datos-en-las-relaciones-laborales.pdf',
    summary:
      'Criterios oficiales de minimización de datos personales en procesos de selección (evitar DNI, estado civil o datos excesivos en el CV).',
  },
  {
    id: 'instituto-mujeres-cv-ciego',
    shortLabel: 'Inst. de las Mujeres',
    organization: 'Instituto de las Mujeres — Ministerio de Igualdad',
    title: 'Iniciativa y recomendaciones sobre Currículum Anónimo / Ciego',
    category: 'spain-public',
    scope: 'ES',
    url: 'https://www.inmujeres.gob.es/',
    summary:
      'Buenas prácticas para reducir sesgos por edad, género o aspecto físico priorizando competencias y trayectoria verificable.',
  },
  {
    id: 'ccoo-orientacion',
    shortLabel: 'CCOO',
    organization: 'Comisiones Obreras (CCOO)',
    title: 'Guías de orientación laboral y derechos en procesos de selección',
    category: 'unions',
    scope: 'ES',
    url: 'https://www.ccoo.es/',
    summary:
      'Referencia sindical sobre derechos de las personas candidatas, igualdad de trato y límites legales en entrevistas de trabajo.',
  },
  {
    id: 'ugt-orientacion',
    shortLabel: 'UGT',
    organization: 'Unión General de Trabajadoras y Trabajadores (UGT)',
    title: 'Recursos de empleo, formación y orientación profesional',
    category: 'unions',
    scope: 'ES',
    url: 'https://www.ugt.es/',
    summary:
      'Información sindical orientada a personas en búsqueda de empleo sobre contratación, transparencia salarial y no discriminación.',
  },
  {
    id: 'crue-coie',
    shortLabel: 'Universidades (COIE)',
    organization: 'Servicios de Orientación y Empleo Universitarios (Red CRUE / COIE)',
    title: 'Guías universitarias de inserción profesional y redacción de CV',
    category: 'academic',
    scope: 'ES',
    url: 'https://www.crue.org/',
    summary:
      'Criterios académicos de servicios de carrera universitarios españoles sobre claridad estructural, formación y competencias transversales.',
  },
  {
    id: 'harvard-ocs',
    shortLabel: 'Harvard OCS',
    organization: 'Harvard University — Office of Career Services',
    title: 'Resumes & Cover Letters Guide',
    category: 'academic',
    scope: 'Internacional',
    url: 'https://careerservices.fas.harvard.edu/resources/create-a-strong-resume/',
    summary:
      'Guía académica abierta de referencia internacional sobre verbos de acción, cuantificación de logros y redacción orientada a resultados.',
  },
  {
    id: 'cipd-recruitment',
    shortLabel: 'CIPD',
    organization: 'Chartered Institute of Personnel and Development (CIPD)',
    title: 'Evidence-based recruitment and selection guidance',
    category: 'hr-associations',
    scope: 'Internacional',
    url: 'https://www.cipd.org/',
    summary:
      'Asociación profesional de referencia en Europa sobre prácticas de selección basadas en evidencia y criterios objetivos de evaluación.',
  },
] as const;

export function getSourceById(id: string): OfficialSource | undefined {
  return OFFICIAL_SOURCES.find((source) => source.id === id);
}
