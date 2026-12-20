import type { GuidelineItem } from './types';

export const coreGuidelinesEs: readonly GuidelineItem[] = [
  {
    id: 'minimize-personal-data',
    title: 'Minimiza datos personales sensibles',
    body: 'En España y la UE no es obligatorio incluir DNI, dirección postal completa, estado civil ni fecha de nacimiento. Prioriza la protección de datos y evita sesgos.',
    sourceIds: ['aepd-rgpd-cv', 'europass-cv', 'instituto-mujeres-cv-ciego'],
  },
  {
    id: 'reverse-chronological-structure',
    title: 'Estructura clara en orden cronológico inverso',
    body: 'Comienza por tu experiencia más reciente y usa encabezados estándar (Experiencia, Formación, Competencias) para que tanto personas como sistemas ATS lo lean sin errores.',
    sourceIds: ['europass-cv', 'sepe-orientacion'],
  },
  {
    id: 'quantified-achievements',
    title: 'Logros concretos y cuantificados',
    body: 'Sustituye listas genéricas de tareas por verbos de acción y resultados medibles (números, porcentajes, mejoras de proceso o alcance real).',
    sourceIds: ['crue-coie', 'harvard-ocs'],
  },
  {
    id: 'clean-selectable-format',
    title: 'Formato limpio y texto seleccionable',
    body: 'Evita exportar el currículum como imagen escaneada o saturarlo de gráficos que rompan la lectura automática. La claridad tipográfica supera siempre al exceso decorativo.',
    sourceIds: ['eures-living-working', 'cipd-recruitment'],
  },
] as const;
