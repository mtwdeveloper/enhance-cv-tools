import { SITE_CONFIG, type SupportedLocale } from '../../config/site';
import { coreGuidelinesEs } from './es';
import type { GuidelineItem } from './types';

const guidelinesByLocale: Record<SupportedLocale, readonly GuidelineItem[]> = {
  es: coreGuidelinesEs,
};

export function getCoreGuidelines(
  locale: SupportedLocale = SITE_CONFIG.defaultLocale
): readonly GuidelineItem[] {
  return guidelinesByLocale[locale] ?? guidelinesByLocale[SITE_CONFIG.defaultLocale];
}

export type { GuidelineItem };
