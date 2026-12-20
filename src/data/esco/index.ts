import { SITE_CONFIG, type SupportedLocale } from '../../config/site';
import { escoSkillsEs } from './es';
import type { EscoSkill } from './types';

const escoByLocale: Record<SupportedLocale, readonly EscoSkill[]> = {
  es: escoSkillsEs,
};

export function getEscoSkills(
  locale: SupportedLocale = SITE_CONFIG.defaultLocale
): readonly EscoSkill[] {
  return escoByLocale[locale] ?? escoByLocale[SITE_CONFIG.defaultLocale];
}

export type { EscoCategory, EscoSkill } from './types';
