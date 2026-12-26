DOCTORCV (https://doctorcv.app)
===============================

Servicio web gratuito, sin registro, sin cookies y 100% local para revisar
y mejorar curriculums a partir de fuentes oficiales y academicas (Union
Europea, SEPE, AEPD, sindicatos, universidades y asociaciones profesionales
de RRHH).

Creado por Marco Torres Walker (mtwdev) sin patrocinadores.
LinkedIn: https://www.linkedin.com/in/marcotorreswalker/
GitHub:   https://github.com/mtwdeveloper
Repo:     https://github.com/mtwdeveloper/enhance-cv-tools


QUE ES Y QUE HACE
-----------------

Muchas herramientas para revisar CVs exigen registro, cobran suscripciones
elevadas o piden subir tus datos personales a un servidor externo. DoctorCV
procesa todo directamente en tu navegador:

- Directrices basadas en evidencia: la portada y /metodologia recopilan
  recomendaciones respaldadas por organismos verificables (Europass, EURES,
  ESCO, SEPE, AEPD, Instituto de las Mujeres, CCOO, UGT, CRUE/COIE,
  Harvard OCS y CIPD).
- Lectura local de documentos:
  * PDF (pdfjs-dist con worker local, ordenacion por coordenadas x/y para
    disenos de 1 y 2 columnas y deteccion de PDFs escaneados).
  * DOCX (mammoth, extraccion estricta de texto plano sin HTML).
  * Texto pegado directamente.
- Motor de analisis determinista (Capa 1, instantaneo): evalua 4 areas con
  citas a fuentes oficiales e impacto exacto en puntos (-X pts):
  1. Privacidad y RGPD (DNI/NIE enmascarado, edad/fecha de nacimiento,
     estado civil, nacionalidad, direccion postal completa).
  2. Estructura y contacto (secciones estandar, perfil, idiomas, email
     enmascarado, telefono, enlaces y consistencia de fechas).
  3. Impacto y redaccion (extension, vinetas, verbos de accion, logros
     cuantificados y cliches genericos).
  4. Legibilidad tecnica ATS (PDF escaneado, multicolumna, parrafos densos,
     simbolos decorativos y URLs rotas).
- Biblioteca local "Mis CVs" (/informe):
  * Acceso directo desde el menu superior ("Mis CVs") sin volver a subir
    tus archivos.
  * Almacenamiento local persistente en IndexedDB (sin caducidad
    automatica, con botones para reevaluar con las reglas actuales,
    renombrar, descargar PDF/DOCX, eliminar un CV concreto o borrar todos).
  * Boton "Nuevo analisis" que despliega el cargador de PDF/DOCX/texto
    en la misma pagina.
  * Filtros combinables por prioridad y por tarjeta de dimension.
  * Vista desplegable "Asi ve tu CV un sistema ATS".
  * Descarga local en 1 clic en PDF (jspdf) y DOCX editable (docx), ambos
    con enlaces clicables a las fuentes oficiales citadas.
- Compatibilidad con multiples ofertas de empleo (Fase 2):
  * Guarda y gestiona varias comparaciones de ofertas por cada CV (con
    titulo opcional, recalcular y eliminar individualmente).
  * Comparacion instantanea con un subconjunto curado de la taxonomia
    europea ESCO (coincidencias y competencias ausentes en tu CV).
  * Afinidad tematica opcional con IA local en Web Worker
    (@huggingface/transformers con paraphrase-multilingual-MiniLM-L12-v2
    cuantizado q8, ~120 MB descargados una sola vez a la cache local del
    navegador, mostrando coseno bruto calibrado para evitar falsos 100%).
    No sustituye la revision de requisitos concretos ESCO; los datos de
    tu CV nunca abandonan tu dispositivo.
- Privacidad, PWA y legalidad:
  * 0 cookies propias ni de terceros.
  * PWA instalable y 100% offline: incluye manifest.webmanifest, iconos
    PNG y Service Worker generado en build (deploy/generate-sw-precache.mjs)
    para funcionar incluso en modo avion.
  * SEO, Open Graph, Schema.org y descubrimiento IA: rutas con barra final
    (trailingSlash: 'always'), indice editorial /guias/ y guia /guias/cv-ats/,
    canonical, Open Graph y Twitter Cards (public/og-image.png), JSON-LD
    (WebSite, WebApplication, CollectionPage, Article, FAQPage,
    BreadcrumbList), /robots.txt, /sitemap.xml y /llms.txt.
  * Paginas legales adaptadas para Espana: /aviso-legal, /privacidad y
    /cookies.
  * Selector claro/oscuro (sin blanco puro en modo claro; identidad en
    gradacion de verdes corporativos).
  * Configuraciones CSP estrictas en deploy/ para Coolify + Traefik +
    Cloudflare.


STACK TECNICO
-------------

- Astro 7 (SSG) + islas interactivas React 19 (client:only="react")
- TypeScript (strict)
- SCSS modular con @layer, mixins y tokens (sin Tailwind CSS)
- pnpm con versiones exactas fijadas (.npmrc con save-exact=true)
- oxlint (.oxlintrc.json) y oxfmt (.oxfmtrc.json) para linting y formato
- Vitest para tests unitarios
- pdfjs-dist (legacy + worker local), mammoth, jspdf, docx,
  @huggingface/transformers


ESTRUCTURA PRINCIPAL
--------------------

deploy/           Configuraciones Traefik/Nginx, CSP, SW PWA y guia VPS
public/icons/     Iconos PNG PWA (192, 512, maskable y apple-touch-icon)
public/workers/   pdf.worker.min.mjs servido en local (sin CDNs)
public/           favicon.svg, og-image.png, manifest.webmanifest,
                  theme-init.js, theme-toggle.js, mobile-menu.js,
                  sw-register.js
src/components/   Componentes Astro (BrandLogo, Header, Footer, Icon) y
                  React (CvUploader, ReportView + SCSS)
src/config/       Marca, autor y rutas centralizadas (site.ts)
src/data/         Diccionarios ES, taxonomia ESCO, guias editoriales,
                  contenido de Home, directrices, textos legales y catalogo oficial
src/engine/       Extractor PDF/DOCX, reglas deterministas, matching ESCO,
                  Web Worker de embeddings, almacenamiento IndexedDB,
                  exportadores PDF/DOCX y tests
src/i18n/         Diccionarios tipados (es activo; listo para en)
src/layouts/      BaseLayout.astro
src/pages/        /, /guias/, /guias/cv-ats/, /informe/, /metodologia/,
                  /aviso-legal/, /privacidad/, /cookies/, /robots.txt,
                  /sitemap.xml, /llms.txt
src/styles/       SCSS modular (layers, reset, tokens, themes, mixins, main)


INSTALACION Y USO LOCAL
-----------------------

Requisitos:
- Node.js 22+ (recomendado Node 24 LTS)
- pnpm

Comandos:
1. Clonar el repositorio:
   git clone https://github.com/mtwdeveloper/enhance-cv-tools.git
   cd enhance-cv-tools

2. Instalar dependencias (versiones exactas desde pnpm-lock.yaml):
   pnpm install

3. Servidor de desarrollo (http://127.0.0.1:4321):
   pnpm dev

4. Ejecutar tests unitarios:
   pnpm test

5. Linter y formato:
   pnpm lint
   pnpm format:check   (o pnpm format para aplicar formato)

6. Comprobar tipos y compilar build estatico en dist/:
   pnpm build

7. Previsualizar el build de produccion:
   pnpm preview

Despliegue en VPS (Coolify + Traefik + Cloudflare):
Ver deploy/README.md.


ROADMAP RESUMIDO
----------------

- Fase 0 (completada): Cimientos Astro + React + SCSS + fuentes oficiales.
- Fase 1 (completada): MVP funcional, PDF/texto local, reglas deterministas,
  /informe, exportacion PDF/DOCX con enlaces, paginas legales y CSP.
- Fase 2 (completada): Lectura DOCX, matching con ofertas via taxonomia
  ESCO y embeddings multilingues locales en Web Worker.
- Fase 3 (pendiente): Reescritura local opcional con LLM en navegador para
  dispositivos compatibles con WebGPU.
- Fase 4 (pendiente): Idioma ingles (/en/), guias editoriales y donaciones
  voluntarias sin cookies.
- Fase 5 (aplazada / opcional): Publicidad respetuosa con la privacidad solo
  si fuese necesario en el futuro.


COMO COLABORAR
--------------

Las contribuciones son bienvenidas siempre que respeten los principios del
proyecto: gratuito siempre, privacidad 100% local, cero rastreo y fuentes
verificables.

1. Abre un issue para proponer mejoras, reportar fallos (nunca subas CVs
   reales con datos personales) o sugerir nuevas fuentes oficiales.
2. Haz un fork y crea una rama descriptiva (feat/..., fix/..., docs/...).
3. Respeta las convenciones:
   - Usa siempre pnpm y versiones exactas (pnpm add -E).
   - Usa SCSS modular (sin Tailwind).
   - Separa textos e informacion de las vistas (src/i18n/, src/data/).
   - Cada nueva regla en src/engine/rules/ debe citar al menos un sourceId
     valido de src/data/sources.ts e incluir tests.
   - Actualiza SIEMPRE tanto README.md como README.txt cuando tus cambios
     afecten a funcionalidades, instalacion, despliegue o arquitectura.
4. Ejecuta pnpm test y pnpm build antes de abrir el Pull Request.


LICENCIA
--------

Distribuido bajo licencia MIT. Ver archivo LICENSE.
