export interface TranslationDictionary {
  meta: {
    defaultTitle: string
    defaultDescription: string
    methodologyTitle: string
    methodologyDescription: string
    privacyTitle: string
    privacyDescription: string
    reportTitle: string
    reportDescription: string
    guidesTitle: string
    guidesDescription: string
    guideCvAtsTitle: string
    guideCvAtsDescription: string
  }
  nav: {
    skipToContent: string
    home: string
    analyze: string
    myCvs: string
    guides: string
    guideCvAts: string
    methodology: string
    privacy: string
    legalNotice: string
    cookies: string
    switchToDark: string
    switchToLight: string
    openMenu: string
    closeMenu: string
  }
  home: {
    badge: string
    heroTitle: string
    heroLead: string
    heroCtaPrimary: string
    heroCtaSecondary: string
    privacyPill: string
    guidelinesHeading: string
    guidelinesIntro: string
    guideCvAtsCta: string
    uploadBadge: string
    uploadHeading: string
    uploadIntro: string
    uploadRegionLabel: string
    uploadPlaceholderNote: string
    sourcesHeading: string
    sourcesIntro: string
    sourcesCta: string
  }
  methodology: {
    heading: string
    intro: string
    commitmentTitle: string
    commitmentBody: string
    sourcesSectionTitle: string
    responsible: {
      heading: string
      whoHeading: string
      whoBody: string
      linkedinLabel: string
      githubLabel: string
      whyHeading: string
      whyParagraphs: readonly string[]
    }
  }
  privacy: {
    heading: string
    intro: string
    guarantees: ReadonlyArray<{
      title: string
      description: string
    }>
  }
  report: {
    heading: string
    intro: string
    emptyStateTitle: string
    emptyStateBody: string
    emptyStateCta: string
  }
  footer: {
    tagline: string
    privacyNote: string
    createdByPrefix: string
    createdBySuffix: string
    rights: string
  }
}
