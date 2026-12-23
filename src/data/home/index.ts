import { SITE_CONFIG, type SupportedLocale } from '../../config/site'
import { homeContentEs } from './es'
import type { HomeContent } from './types'

const homeByLocale: Record<SupportedLocale, HomeContent> = {
  es: homeContentEs,
}

export function getHomeContent(locale: SupportedLocale = SITE_CONFIG.defaultLocale): HomeContent {
  return homeByLocale[locale] ?? homeByLocale[SITE_CONFIG.defaultLocale]
}

export type {
  HomeContent,
  HomeDifferentiator,
  HomeFaqItem,
  HomeFeature,
  HomeIconName,
  HomeStep,
  HomeTrustPoint,
} from './types'
