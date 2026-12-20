import { SITE_CONFIG, type SupportedLocale } from '../config/site';
import { es } from './es';
import type { TranslationDictionary } from './types';

const dictionaries: Record<SupportedLocale, TranslationDictionary> = {
  es,
};

export function getTranslations(
  locale: SupportedLocale = SITE_CONFIG.defaultLocale
): TranslationDictionary {
  return dictionaries[locale] ?? dictionaries[SITE_CONFIG.defaultLocale];
}

export type { TranslationDictionary };
