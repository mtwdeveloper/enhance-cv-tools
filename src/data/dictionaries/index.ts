import { SITE_CONFIG, type SupportedLocale } from '../../config/site';
import type { CvDictionary } from '../../engine/types';
import { esCvDictionary } from './es';

const dictionaries: Record<SupportedLocale, CvDictionary> = {
  es: esCvDictionary,
};

export function getCvDictionary(
  locale: SupportedLocale = SITE_CONFIG.defaultLocale
): CvDictionary {
  return dictionaries[locale] ?? dictionaries[SITE_CONFIG.defaultLocale];
}
