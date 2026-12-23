export type HomeIconName =
  | 'upload'
  | 'clipboard'
  | 'target'
  | 'folder'
  | 'shield'
  | 'eye'
  | 'download'
  | 'sparkles'
  | 'lock'
  | 'book'
  | 'heart'
  | 'check'

export interface HomeTrustPoint {
  id: string
  icon: HomeIconName
  label: string
}

export interface HomeStep {
  number: string
  icon: HomeIconName
  title: string
  description: string
}

export interface HomeFeature {
  id: string
  icon: HomeIconName
  title: string
  description: string
  badge?: string
  upcoming?: boolean
}

export interface HomeDifferentiator {
  id: string
  icon: HomeIconName
  title: string
  description: string
  contrastNote: string
}

export interface HomeFaqItem {
  id: string
  question: string
  answer?: string
  terms?: readonly { label: string; description: string }[]
}

export interface HomeContent {
  trustPoints: readonly HomeTrustPoint[]
  steps: {
    eyebrow: string
    heading: string
    intro: string
    items: readonly HomeStep[]
  }
  features: {
    eyebrow: string
    heading: string
    intro: string
    items: readonly HomeFeature[]
  }
  philosophy: {
    eyebrow: string
    heading: string
    intro: string
    items: readonly HomeDifferentiator[]
  }
  faq: {
    eyebrow: string
    heading: string
    intro: string
    items: readonly HomeFaqItem[]
  }
}
