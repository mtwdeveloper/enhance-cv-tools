import type { EscoSkill } from './types';

/**
 * Subconjunto curado de competencias basadas en la Clasificación Europea ESCO (UE).
 * Fuente oficial: https://esco.ec.europa.eu/es
 *
 * Incluye sinónimos y denominaciones bilingües habituales en ofertas de empleo en España.
 */
export const escoSkillsEs: readonly EscoSkill[] = [
  // Desarrollo de software y web
  { id: 'html', label: 'HTML5', category: 'software-web', aliases: ['html', 'html5'] },
  { id: 'css', label: 'CSS3', category: 'software-web', aliases: ['css', 'css3', 'flexbox', 'css grid'] },
  { id: 'scss', label: 'SCSS / Sass', category: 'software-web', aliases: ['scss', 'sass'] },
  { id: 'javascript', label: 'JavaScript', category: 'software-web', aliases: ['javascript', 'js', 'es6', 'es6+'] },
  { id: 'typescript', label: 'TypeScript', category: 'software-web', aliases: ['typescript', 'ts'] },
  { id: 'react', label: 'React', category: 'software-web', aliases: ['react', 'reactjs', 'react.js'] },
  { id: 'nextjs', label: 'Next.js', category: 'software-web', aliases: ['next.js', 'nextjs'] },
  { id: 'astro', label: 'Astro', category: 'software-web', aliases: ['astro'] },
  { id: 'vue', label: 'Vue.js', category: 'software-web', aliases: ['vue', 'vue.js', 'vuejs', 'nuxt'] },
  { id: 'angular', label: 'Angular', category: 'software-web', aliases: ['angular'] },
  { id: 'nodejs', label: 'Node.js', category: 'software-web', aliases: ['node.js', 'nodejs', 'express'] },
  { id: 'php', label: 'PHP', category: 'software-web', aliases: ['php'] },
  { id: 'laravel', label: 'Laravel', category: 'software-web', aliases: ['laravel'] },
  { id: 'symfony', label: 'Symfony', category: 'software-web', aliases: ['symfony'] },
  { id: 'wordpress', label: 'WordPress', category: 'software-web', aliases: ['wordpress', 'wp-cli'] },
  { id: 'woocommerce', label: 'WooCommerce', category: 'software-web', aliases: ['woocommerce'] },
  { id: 'gutenberg', label: 'Gutenberg / FSE', category: 'software-web', aliases: ['gutenberg', 'full site editing', 'fse', 'theme.json', 'bloques nativos'] },
  { id: 'python', label: 'Python', category: 'software-web', aliases: ['python', 'django', 'flask', 'fastapi'] },
  { id: 'java', label: 'Java', category: 'software-web', aliases: ['java', 'spring', 'spring boot'] },
  { id: 'csharp', label: 'C# / .NET', category: 'software-web', aliases: ['c#', '.net', 'dotnet', 'asp.net'] },
  { id: 'go', label: 'Go (Golang)', category: 'software-web', aliases: ['golang'] },
  { id: 'sql', label: 'SQL y bases de datos relacionales', category: 'software-web', aliases: ['sql', 'mysql', 'postgresql', 'postgres', 'mariadb', 'sqlite', 'oracle'] },
  { id: 'nosql', label: 'Bases de datos NoSQL', category: 'software-web', aliases: ['nosql', 'firestore', 'dynamodb'] },
  { id: 'mongodb', label: 'MongoDB', category: 'software-web', aliases: ['mongodb', 'mongo'] },
  { id: 'redis', label: 'Redis', category: 'software-web', aliases: ['redis'] },
  { id: 'rest-api', label: 'APIs REST', category: 'software-web', aliases: ['rest api', 'api rest', 'restful', 'endpoints', 'openapi', 'swagger'] },
  { id: 'graphql', label: 'GraphQL', category: 'software-web', aliases: ['graphql'] },
  { id: 'testing', label: 'Testing automatizado', category: 'software-web', aliases: ['testing', 'pruebas unitarias', 'pruebas de integracion', 'jest', 'vitest', 'cypress', 'playwright', 'phpunit'] },
  { id: 'accessibility', label: 'Accesibilidad web (WCAG)', category: 'software-web', aliases: ['accesibilidad', 'accesibilidad web', 'wcag', 'a11y', 'aria'] },
  { id: 'wpo', label: 'Rendimiento web (WPO / Core Web Vitals)', category: 'software-web', aliases: ['wpo', 'rendimiento web', 'core web vitals', 'lighthouse', 'optimizacion web', 'performance'] },
  { id: 'responsive', label: 'Diseño responsivo', category: 'software-web', aliases: ['responsive', 'diseño responsivo', 'mobile first'] },
  { id: 'git', label: 'Git / control de versiones', category: 'software-web', aliases: ['git', 'github', 'gitlab', 'bitbucket', 'control de versiones'] },
  { id: 'graphql-cms', label: 'CMS headless / MDX', category: 'software-web', aliases: ['headless cms', 'strapi', 'contentful', 'sanity', 'mdx'] },
  { id: 'mobile', label: 'Desarrollo móvil', category: 'software-web', aliases: ['react native', 'flutter', 'kotlin', 'swift', 'android', 'ios'] },
  { id: 'microservices', label: 'Arquitectura de microservicios', category: 'software-web', aliases: ['microservicios', 'microservices', 'arquitectura limpia', 'clean architecture', 'ddd'] },
  { id: 'pnpm-npm', label: 'Gestores de paquetes JS (pnpm / npm)', category: 'software-web', aliases: ['pnpm', 'yarn', 'vite', 'webpack'] },
  { id: 'shopify', label: 'E-commerce (Shopify / PrestaShop)', category: 'software-web', aliases: ['shopify', 'prestashop', 'magento', 'comercio electronico', 'ecommerce', 'e-commerce'] },

  // Infraestructura, DevOps y seguridad
  { id: 'docker', label: 'Docker / contenedores', category: 'infra-security', aliases: ['docker', 'contenedores', 'docker compose'] },
  { id: 'kubernetes', label: 'Kubernetes', category: 'infra-security', aliases: ['kubernetes', 'k8s', 'helm'] },
  { id: 'cicd', label: 'CI/CD (integración y despliegue continuo)', category: 'infra-security', aliases: ['ci/cd', 'github actions', 'gitlab ci', 'jenkins', 'integracion continua', 'despliegue continuo'] },
  { id: 'linux', label: 'Administración Linux / VPS', category: 'infra-security', aliases: ['linux', 'ubuntu', 'debian', 'vps', 'bash', 'shell', 'coolify'] },
  { id: 'cloud', label: 'Cloud (AWS / Azure / GCP)', category: 'infra-security', aliases: ['aws', 'amazon web services', 'azure', 'google cloud', 'gcp', 'cloudflare'] },
  { id: 'nginx-proxy', label: 'Servidores web y proxy inverso', category: 'infra-security', aliases: ['nginx', 'caddy', 'traefik', 'apache', 'ssl', 'tls'] },
  { id: 'terraform', label: 'Infraestructura como código (Terraform)', category: 'infra-security', aliases: ['terraform', 'ansible', 'iac'] },
  { id: 'cybersecurity', label: 'Ciberseguridad', category: 'infra-security', aliases: ['ciberseguridad', 'cybersecurity', 'owasp', 'seguridad informatica', 'hardening', 'pentesting'] },
  { id: 'gdpr', label: 'Protección de datos (RGPD / LOPDGDD)', category: 'infra-security', aliases: ['rgpd', 'gdpr', 'lopdgdd', 'proteccion de datos', 'privacidad'] },
  { id: 'monitoring', label: 'Monitorización y observabilidad', category: 'infra-security', aliases: ['grafana', 'prometheus', 'sentry', 'observabilidad', 'monitorizacion', 'logs'] },

  // Datos e IA
  { id: 'data-analysis', label: 'Análisis de datos', category: 'data-ai', aliases: ['analisis de datos', 'data analysis', 'analitica de datos', 'big data'] },
  { id: 'excel', label: 'Microsoft Excel / hojas de cálculo', category: 'data-ai', aliases: ['excel', 'tablas dinamicas', 'hojas de calculo', 'google sheets'] },
  { id: 'bi', label: 'Business Intelligence (Power BI / Tableau)', category: 'data-ai', aliases: ['power bi', 'tableau', 'looker', 'business intelligence', 'kpi', 'kpis'] },
  { id: 'machine-learning', label: 'Machine Learning / IA', category: 'data-ai', aliases: ['machine learning', 'inteligencia artificial', 'deep learning', 'nlp', 'llm', 'tensorflow', 'pytorch'] },
  { id: 'etl', label: 'Ingeniería de datos / ETL', category: 'data-ai', aliases: ['etl', 'dbt', 'airflow', 'spark', 'data warehouse', 'bigquery'] },
  { id: 'statistics', label: 'Estadística', category: 'data-ai', aliases: ['estadistica', 'analisis estadistico', 'r studio', 'pandas', 'numpy'] },

  // Diseño, UX/UI y contenido
  { id: 'ux', label: 'Diseño UX (experiencia de usuario)', category: 'design-media', aliases: ['ux', 'experiencia de usuario', 'user experience', 'ux research', 'investigacion de usuarios', 'arquitectura de informacion'] },
  { id: 'ui', label: 'Diseño UI (interfaz de usuario)', category: 'design-media', aliases: ['ui', 'interfaz de usuario', 'user interface', 'design system', 'sistema de diseño', 'sistemas de diseño'] },
  { id: 'figma', label: 'Figma', category: 'design-media', aliases: ['figma'] },
  { id: 'wireframing', label: 'Wireframes y prototipado', category: 'design-media', aliases: ['wireframes', 'wireframe', 'prototipos', 'prototipado', 'adobe xd', 'sketch'] },
  { id: 'photoshop', label: 'Adobe Photoshop', category: 'design-media', aliases: ['photoshop', 'edicion de imagen'] },
  { id: 'illustrator', label: 'Adobe Illustrator', category: 'design-media', aliases: ['illustrator', 'diseno vectorial', 'diseño vectorial'] },
  { id: 'indesign', label: 'Adobe InDesign / maquetación editorial', category: 'design-media', aliases: ['indesign', 'diseño editorial', 'diseno editorial', 'preimpresion', 'maquetacion'] },
  { id: 'graphic-design', label: 'Diseño gráfico', category: 'design-media', aliases: ['diseño grafico', 'diseno grafico', 'identidad visual', 'branding'] },
  { id: 'video', label: 'Producción y edición audiovisual', category: 'design-media', aliases: ['premiere', 'after effects', 'edicion de video', 'audiovisual', 'documental', 'camara'] },
  { id: 'copywriting', label: 'Redacción y comunicación escrita', category: 'design-media', aliases: ['redaccion', 'copywriting', 'periodismo', 'creacion de contenido', 'contenidos digitales'] },

  // Gestión, negocio y operaciones
  { id: 'project-management', label: 'Gestión de proyectos', category: 'management-business', aliases: ['gestion de proyectos', 'project management', 'pmp', 'jira', 'trello', 'notion', 'asana'] },
  { id: 'agile', label: 'Metodologías ágiles (Scrum / Kanban)', category: 'management-business', aliases: ['agile', 'agil', 'scrum', 'kanban', 'sprints'] },
  { id: 'product', label: 'Gestión de producto', category: 'management-business', aliases: ['product owner', 'product manager', 'roadmap', 'gestion de producto', 'producto digital'] },
  { id: 'leadership', label: 'Liderazgo y coordinación de equipos', category: 'management-business', aliases: ['liderazgo', 'gestion de equipos', 'coordinacion', 'coordinando', 'mentoria', 'supervision'] },
  { id: 'budgeting', label: 'Presupuestos y control financiero', category: 'management-business', aliases: ['presupuestos', 'contabilidad', 'facturacion', 'finanzas', 'tesoreria', 'erp', 'sap'] },
  { id: 'hr', label: 'Recursos humanos y selección', category: 'management-business', aliases: ['recursos humanos', 'rrhh', 'reclutamiento', 'seleccion de personal', 'talent acquisition', 'nominas'] },
  { id: 'operations', label: 'Logística y operaciones', category: 'management-business', aliases: ['logistica', 'cadena de suministro', 'supply chain', 'almacen', 'operaciones', 'compras', 'proveedores'] },
  { id: 'customer-service', label: 'Atención al cliente y soporte', category: 'management-business', aliases: ['atencion al cliente', 'soporte tecnico', 'helpdesk', 'customer success', 'zendesk', 'servicio al cliente'] },
  { id: 'office', label: 'Ofimática (Office / Google Workspace)', category: 'management-business', aliases: ['microsoft office', 'word', 'powerpoint', 'google workspace', 'ofimatica', 'libreoffice'] },

  // Marketing y ventas
  { id: 'seo', label: 'SEO (posicionamiento orgánico)', category: 'marketing-sales', aliases: ['seo', 'seo tecnico', 'posicionamiento web', 'search console', 'ahrefs', 'semrush'] },
  { id: 'sem', label: 'SEM y publicidad digital', category: 'marketing-sales', aliases: ['sem', 'google ads', 'meta ads', 'facebook ads', 'ppc', 'paid media'] },
  { id: 'analytics', label: 'Analítica web (GA4)', category: 'marketing-sales', aliases: ['google analytics', 'ga4', 'analitica web', 'tag manager', 'gtm', 'cro'] },
  { id: 'digital-marketing', label: 'Marketing digital y redes sociales', category: 'marketing-sales', aliases: ['marketing digital', 'social media', 'redes sociales', 'email marketing', 'community manager'] },
  { id: 'sales', label: 'Ventas y negociación', category: 'marketing-sales', aliases: ['ventas', 'negociacion', 'captacion', 'fidelizacion', 'desarrollo de negocio', 'b2b', 'b2c'] },
  { id: 'crm', label: 'CRM (HubSpot / Salesforce)', category: 'marketing-sales', aliases: ['crm', 'salesforce', 'hubspot', 'pipedrive'] },

  // Competencias transversales
  { id: 'communication', label: 'Comunicación efectiva', category: 'communication-soft', aliases: ['comunicacion', 'presentaciones', 'hablar en publico', 'escucha activa', 'interlocucion'] },
  { id: 'problem-solving', label: 'Resolución de problemas', category: 'communication-soft', aliases: ['resolucion de problemas', 'analisis de problemas', 'troubleshooting', 'diagnostico'] },
  { id: 'teamwork', label: 'Trabajo colaborativo', category: 'communication-soft', aliases: ['trabajo en equipo', 'colaboracion', 'colaborativo', 'multidisciplinar'] },
  { id: 'autonomy', label: 'Autonomía y organización', category: 'communication-soft', aliases: ['autonomia', 'organizacion', 'planificacion', 'priorizacion', 'gestion del tiempo', 'remoto'] },
  { id: 'training', label: 'Formación y documentación', category: 'communication-soft', aliases: ['formacion', 'docencia', 'documentacion', 'capacitacion', 'onboarding'] },
  { id: 'negotiation', label: 'Gestión de clientes y stakeholders', category: 'communication-soft', aliases: ['stakeholders', 'clientes directos', 'trato con clientes', 'consultoria'] },

  // Idiomas
  { id: 'lang-en', label: 'Inglés', category: 'languages', aliases: ['ingles', 'english'] },
  { id: 'lang-es', label: 'Español', category: 'languages', aliases: ['español', 'espanol', 'castellano', 'spanish'] },
  { id: 'lang-ca', label: 'Catalán', category: 'languages', aliases: ['catalan', 'valenciano'] },
  { id: 'lang-fr', label: 'Francés', category: 'languages', aliases: ['frances', 'french'] },
  { id: 'lang-de', label: 'Alemán', category: 'languages', aliases: ['aleman', 'german'] },
  { id: 'lang-pt', label: 'Portugués', category: 'languages', aliases: ['portugues', 'portuguese'] },
  { id: 'lang-it', label: 'Italiano', category: 'languages', aliases: ['italiano', 'italian'] },
];
