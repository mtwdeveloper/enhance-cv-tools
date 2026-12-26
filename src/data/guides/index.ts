import type { SupportedLocale } from '../../config/site'
import { guidesHubEs, type GuidesHubContent } from './catalog.es'
import { cvAtsGuideEs, type CvAtsGuideContent } from './cvAts.es'

const CV_ATS_GUIDE_BY_LOCALE: Record<SupportedLocale, CvAtsGuideContent> = {
  es: cvAtsGuideEs,
}

const GUIDES_HUB_BY_LOCALE: Record<SupportedLocale, GuidesHubContent> = {
  es: guidesHubEs,
}

export function getCvAtsGuideContent(locale: SupportedLocale): CvAtsGuideContent {
  return CV_ATS_GUIDE_BY_LOCALE[locale]
}

export function getGuidesHubContent(locale: SupportedLocale): GuidesHubContent {
  return GUIDES_HUB_BY_LOCALE[locale]
}

export type { GuideCatalogItem, GuidesHubContent } from './catalog.es'
export type { CvAtsGuideContent } from './cvAts.es'
