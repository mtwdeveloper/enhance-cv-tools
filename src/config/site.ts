export const SITE_CONFIG = {
  /** Configuración de marca y dominio */
  brandName: 'DoctorCV',
  brandSlug: 'doctorcv',
  url: 'https://doctorcv.app',
  defaultLocale: 'es' as const,
  supportedLocales: ['es'] as const,
  themeStorageKey: 'color-scheme',
  author: {
    handle: 'mtwdev',
    fullName: 'Marco Torres Walker',
    linkedinUrl: 'https://www.linkedin.com/in/marcotorreswalker/',
    githubUrl: 'https://github.com/mtwdeveloper',
  },
  routes: {
    home: '/',
    uploadSection: '/#analizar-cv',
    report: '/informe/',
    guides: '/guias/',
    guideCvAts: '/guias/cv-ats/',
    methodology: '/metodologia/',
    responsible: '/metodologia/#responsable',
    privacy: '/privacidad/',
    legalNotice: '/aviso-legal/',
    cookies: '/cookies/',
  },
} as const

export type SupportedLocale = (typeof SITE_CONFIG.supportedLocales)[number]
