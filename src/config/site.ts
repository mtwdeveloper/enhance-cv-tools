export const SITE_CONFIG = {
  /** Nombre provisional de la marca — cambiar aquí actualiza toda la web */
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
    report: '/informe',
    methodology: '/metodologia',
    responsible: '/metodologia#responsable',
    privacy: '/privacidad',
    legalNotice: '/aviso-legal',
    cookies: '/cookies',
  },
} as const;

export type SupportedLocale = (typeof SITE_CONFIG.supportedLocales)[number];
