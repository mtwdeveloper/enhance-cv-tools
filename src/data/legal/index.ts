import { SITE_CONFIG, type SupportedLocale } from '../../config/site';
import { legalContentEs } from './es';
import type { LegalContent } from './types';

const legalByLocale: Record<SupportedLocale, LegalContent> = {
  es: legalContentEs,
};

export function getLegalContent(
  locale: SupportedLocale = SITE_CONFIG.defaultLocale
): LegalContent {
  return legalByLocale[locale] ?? legalByLocale[SITE_CONFIG.defaultLocale];
}

export type { LegalContent, LegalSection, StorageEntry } from './types';
