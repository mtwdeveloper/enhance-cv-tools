# DoctorCV

> **[doctorcv.app](https://doctorcv.app)** — Servicio web gratuito, sin registro, sin cookies y **100% local** para revisar y mejorar currículums a partir de fuentes oficiales y académicas (Unión Europea, SEPE, AEPD, sindicatos, universidades y asociaciones profesionales de RRHH).

Creado por [Marco Torres Walker (`mtwdev`)](https://www.linkedin.com/in/marcotorreswalker/) sin patrocinadores.

---

## Qué es y qué hace

Muchas herramientas para revisar CVs exigen registro, cobran suscripciones elevadas o piden subir tus datos personales a un servidor externo. **DoctorCV** resuelve ese problema procesando todo directamente en tu navegador:

- **Directrices basadas en evidencia:** la página principal y `/metodologia` recopilan recomendaciones respaldadas por organismos verificables (**Europass, EURES, ESCO, SEPE, AEPD, Instituto de las Mujeres, CCOO, UGT, CRUE/COIE, Harvard OCS y CIPD**).
- **Lectura local de documentos:**
  - Archivos **PDF** (`pdfjs-dist` con worker local, ordenación por coordenadas `(x, y)` para diseños de 1 y 2 columnas y detección de PDFs escaneados).
  - Archivos **DOCX** (`mammoth`, extracción estricta de texto plano sin renderizar HTML).
  - **Texto pegado** directamente.
- **Motor de análisis determinista (Capa 1 — instantáneo):** evalúa 4 áreas con citas directas a sus fuentes y el impacto exacto en puntos (`-X pts`):
  1. **Privacidad y RGPD** (DNI/NIE enmascarado, edad/fecha de nacimiento, estado civil, nacionalidad, dirección postal completa).
  2. **Estructura y contacto** (secciones estándar, perfil, idiomas, email enmascarado, teléfono, enlaces y consistencia de fechas).
  3. **Impacto y redacción** (extensión, viñetas, verbos de acción, resultados cuantificados y clichés genéricos).
  4. **Legibilidad técnica (ATS)** (PDF escaneado, multicolumna, párrafos densos, símbolos decorativos y URLs rotas).
- **Biblioteca local «Mis CVs» (`/informe`):**
  - Acceso directo desde el menú superior (**«Mis CVs»**) sin necesidad de volver a subir tus documentos.
  - Almacenamiento local persistente en `IndexedDB` (**sin caducidad automática**, con botones claros para **reevaluar con las reglas actuales**, renombrar, descargar PDF/DOCX, eliminar un CV concreto o borrar todos).
  - Botón **«Nuevo análisis»** que despliega el cargador de PDF/DOCX/texto directamente en la misma página.
  - Filtros combinables por prioridad (**Crítico / Recomendado / Buen trabajo**) y por tarjeta de área.
  - Vista desplegable **"Así ve tu CV un sistema ATS"** con el texto plano extraído.
  - **Descarga local en 1 clic** en **PDF** (`jspdf`) y formato editable **DOCX** (`docx`), ambos con **enlaces clicables** a las fuentes oficiales citadas.
- **Compatibilidad con múltiples ofertas de empleo (Fase 2):**
  - Guarda y gestiona **múltiples comparaciones de ofertas** por cada CV (con título opcional, recalcular y eliminar individualmente).
  - Comparación instantánea con un subconjunto curado de la taxonomía europea **ESCO** (coincidencias y competencias ausentes en tu CV).
  - **Afinidad temática opcional con IA local** en Web Worker (`@huggingface/transformers` con `Xenova/paraphrase-multilingual-MiniLM-L12-v2` cuantizado `q8`, ~120 MB descargados una sola vez a la caché del navegador, mostrando el coseno bruto y recalibrada para evitar falsos `100%`). No sustituye la revisión de requisitos concretos de ESCO; los datos de tu CV nunca abandonan tu dispositivo.
- **Privacidad, PWA y legalidad:**
  - **0 cookies** propias ni de terceros.
  - **PWA instalable y 100% offline:** incluye `manifest.webmanifest`, iconos adaptables y un Service Worker generado en compilación (`deploy/generate-sw-precache.mjs`) que precachea rutas, workers y librerías locales para funcionar incluso en modo avión.
  - **SEO, Open Graph, Schema.org y descubrimiento IA:** rutas normalizadas con barra final (`trailingSlash: 'always'`), índice editorial `/guias/` y guía `/guias/cv-ats/`, etiquetas `canonical`, Open Graph + Twitter Cards (`public/og-image.png`), JSON-LD (`WebSite`, `WebApplication`, `CollectionPage`, `Article`, `FAQPage`, `BreadcrumbList`), `/robots.txt`, `/sitemap.xml` y `/llms.txt`.
  - Páginas legales adaptadas para España: `/aviso-legal`, `/privacidad` y `/cookies`.
  - Selector de tema **claro / oscuro** (modo claro sin blanco puro, identidad corporativa en gradación de verdes).
  - Configuraciones de **CSP estricto** listas para **Coolify + Traefik + Cloudflare** en `deploy/`.

---

## Stack técnico

- **Framework:** [Astro](https://astro.build/) 7 (SSG) + islas interactivas de **React** 19 (`client:only="react"`).
- **Lenguaje:** TypeScript (strict).
- **Estilos:** SCSS modular con `@layer`, mixins y tokens (`src/styles/`). Sin Tailwind CSS.
- **Gestor de paquetes:** `pnpm` con versiones exactas fijadas (`.npmrc` con `save-exact=true`).
- **Linting y formato:** `oxlint` (`.oxlintrc.json`) y `oxfmt` (`.oxfmtrc.json`).
- **Tests:** Vitest.
- **Procesamiento local:** `pdfjs-dist` (build `legacy` + worker local), `mammoth`, `jspdf`, `docx`, `@huggingface/transformers`.

---

## Estructura del proyecto

```text
├── deploy/                  # Configuraciones Traefik/Nginx, hashes CSP, generador SW PWA y guía VPS
├── public/
│   ├── icons/               # Iconos PNG PWA (192, 512, maskable y apple-touch-icon)
│   ├── workers/             # pdf.worker.min.mjs servido localmente (sin CDNs)
│   ├── manifest.webmanifest # Manifiesto PWA instalable
│   ├── og-image.png         # Imagen Open Graph / Twitter Cards (1200×630)
│   ├── mobile-menu.js       # Menú móvil a pantalla completa (< 768px) accesible
│   ├── sw-register.js       # Registro del Service Worker offline (en producción)
│   ├── theme-init.js        # Inicialización síncrona de tema sin parpadeo
│   └── theme-toggle.js      # Selector claro/oscuro compatible entre navegadores
├── src/
│   ├── components/
│   │   ├── astro/           # BrandLogo, Header, Footer, Icon
│   │   └── react/           # CvUploader, ReportView (+ archivos .scss)
│   ├── config/site.ts       # Marca, autor y rutas centralizadas
│   ├── data/
│   │   ├── dictionaries/es/ # Verbos de acción, clichés, secciones, patrones RGPD
│   │   ├── esco/            # Subconjunto curado de competencias ESCO (UE)
│   │   ├── guides/          # Guías editoriales basadas en evidencia (/guias/cv-ats/)
│   │   ├── guidelines/      # Directrices esenciales de la Home
│   │   ├── home/            # Secciones editoriales de la Home (4 pasos, funciones, filosofía, FAQ)
│   │   ├── legal/           # Contenido de Aviso Legal, Privacidad y Cookies
│   │   └── sources.ts       # Catálogo oficial de fuentes verificadas
│   ├── engine/
│   │   ├── ai/              # Web Worker de embeddings multilingües locales
│   │   ├── docx/            # Extractor local de texto plano .docx
│   │   ├── export/          # Generadores locales PDF y DOCX con hipervínculos
│   │   ├── matching/        # Matching ESCO y similitud coseno calibrada
│   │   ├── pdf/             # Extractor local de PDF por coordenadas (x, y)
│   │   ├── rules/           # Reglas puras (privacidad, estructura, impacto, ATS)
│   │   ├── storage/         # IndexedDB persistente sin caducidad automática
│   │   ├── __tests__/       # Tests unitarios (Vitest)
│   │   └── analyzeCv.ts     # Orquestador determinista
│   ├── i18n/                # Diccionarios tipados (es activo; listo para en)
│   ├── layouts/             # BaseLayout.astro
│   ├── pages/               # /, /guias/, /guias/cv-ats/, /informe/, /metodologia/, /aviso-legal/, /privacidad/, /cookies/, /robots.txt, /sitemap.xml, /llms.txt
│   └── styles/              # SCSS modular (layers, reset, tokens, themes, mixins, main)
├── AGENTS.md                # Convenciones del proyecto para agentes y colaboradores
├── LICENSE                  # Licencia MIT
├── README.md
└── README.txt
```

---

## Instalación y uso local

### Requisitos

- Node.js 22+ (recomendado Node 24 LTS)
- `pnpm` (`corepack enable` o instalación oficial)

### Pasos

```bash
# 1. Clonar el repositorio
git clone https://github.com/mtwdeveloper/enhance-cv-tools.git
cd enhance-cv-tools

# 2. Instalar dependencias (versiones exactas desde pnpm-lock.yaml)
pnpm install

# 3. Arrancar servidor de desarrollo en http://127.0.0.1:4321
pnpm dev

# 4. Ejecutar tests unitarios
pnpm test

# 5. Linter y comprobación de formato
pnpm lint
pnpm format:check   # o pnpm format para formatear automáticamente

# 6. Comprobar tipos y generar build estático en dist/
pnpm build

# 7. Previsualizar el build de producción en local
pnpm preview
```

### Despliegue en VPS (Coolify + Traefik + Cloudflare)

Consulta [deploy/README.md](./deploy/README.md) para las configuraciones de cabeceras de seguridad CSP, MIME type `.mjs` del worker de PDF.js y ajustes recomendados en Cloudflare.

---

## Roadmap resumido

- **Fase 0 — Cimientos:** Astro + React + SCSS modular + marca centralizada + fuentes verificadas _(completada)_.
- **Fase 1 — MVP Funcional:** PDF/texto local + motor determinista + `/informe` + exportación PDF/DOCX con enlaces + páginas legales + CSP estricto _(completada)_.
- **Fase 2 — Matching con ofertas:** lectura `.docx` + taxonomía ESCO + embeddings multilingües locales en Web Worker _(completada)_.
- **Fase 3 — Reescritura local opcional:** LLM en navegador bajo demanda para dispositivos compatibles con WebGPU.
- **Fase 4 — Idioma inglés (`/en/`), guías y donaciones:** expansión internacional y enlaces voluntarios de apoyo sin cookies.
- **Fase 5 (aplazada / opcional):** evaluación de publicidad respetuosa con la privacidad solo si fuese necesario en el futuro.

---

## Cómo colaborar

Las contribuciones son bienvenidas siempre que respeten la filosofía del proyecto (**gratuito siempre, privacidad 100% local, cero rastreo y fuentes verificables**):

1. Abre un _issue_ para proponer mejoras, reportar errores (nunca adjuntes CVs reales con datos personales) o sugerir nuevas fuentes oficiales.
2. Haz un _fork_ y crea una rama descriptiva (`feat/...`, `fix/...`, `docs/...`).
3. Mantén las convenciones del proyecto:
   - Usa siempre `pnpm` y fija versiones exactas (`pnpm add -E`) si necesitas una dependencia nueva.
   - Usa SCSS modular en `src/styles/` o junto al componente (sin Tailwind).
   - Separa textos e información de las vistas (`src/i18n/`, `src/data/`).
   - Toda nueva regla en `src/engine/rules/` debe citar al menos un `sourceId` válido de `src/data/sources.ts` e incluir tests en `src/engine/__tests__/`.
   - **Actualiza tanto `README.md` como `README.txt`** cuando tus cambios afecten a funcionalidades, instalación, despliegue o arquitectura.
4. Ejecuta `pnpm test` y `pnpm build` antes de abrir el _Pull Request_.

---

## Licencia

Distribuido bajo licencia **MIT**. Consulta el archivo [LICENSE](./LICENSE).
