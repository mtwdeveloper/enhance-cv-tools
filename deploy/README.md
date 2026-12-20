# Despliegue en VPS (Coolify + Traefik + Cloudflare)

Esta carpeta contiene las configuraciones listas para servir el build estático (`dist/`) de DoctorCV con un **CSP estricto** (`script-src 'self'`, `style-src 'self'`, `connect-src 'self'`, sin `'unsafe-inline'` ni `'unsafe-eval'`).

## 1. Coolify + Traefik

Tienes dos opciones (usa una u otra para no duplicar cabeceras):

- **Opción A (recomendada si usas Static/Nginx en Coolify):** usa [nginx.conf](./nginx.conf) dentro del contenedor. Además de las cabeceras de seguridad, asegura que `/workers/pdf.worker.min.mjs` se sirva con MIME type `text/javascript` y aplica caché inmutable a `/_astro/`.
- **Opción B (middleware global en Traefik):** copia [traefik-headers.yml](./traefik-headers.yml) en _Coolify → Servers → Proxy → Dynamic Configurations_, y añade el middleware `doctorcv-security-headers@file` en las _Labels_ de tu aplicación en Coolify:
  ```text
  traefik.http.routers.<nombre-router>.middlewares=doctorcv-security-headers@file
  ```

## 2. Cloudflare (importante con CSP estricto)

Como pasas el tráfico por el proxy de Cloudflare:

- **SSL/TLS:** usa modo **Full (Strict)** si tu VPS tiene certificado válido (OpenSSL/Let's Encrypt en Coolify).
- **Funciones que inyectan scripts externos:** mantén desactivados **Rocket Loader**, **Email Address Obfuscation**, **Auto Minify** (ya lo hace Vite/Astro) y **Cloudflare Web Analytics** automático, porque inyectan scripts/atributos que `script-src 'self'` bloqueará (aparecerán como errores CSP en consola).
- Si más adelante activas **Cloudflare Web Analytics** conscientemente, bastará con añadir `https://static.cloudflareinsights.com` en `script-src` y `https://cloudflareinsights.com` en `connect-src`.

## 3. Verificación tras desplegar

1. Comprueba las cabeceras reales en producción: `curl -I https://tu-dominio`
2. Abre la web en el navegador con **DevTools → Console**: no debe aparecer ningún error de CSP.
3. Sube un PDF real, abre `/informe`, descarga **PDF** y **DOCX**, y verifica en **DevTools → Network** que no sale ninguna petición hacia servidores externos.
4. _(Si en el futuro actualizas la versión de Astro, ejecuta `pnpm build && node deploy/compute-csp-hashes.mjs` para comprobar si han cambiado los 3 hashes SHA-256 internos de hidratación de islas)._

## 4. IA local de Fase 2 (embeddings multilingües) y fases futuras

El CSP incluido en [traefik-headers.yml](./traefik-headers.yml) y [nginx.conf](./nginx.conf) ya contempla la **Fase 2** opcional:

- `'wasm-unsafe-eval'` en `script-src` para compilar WebAssembly (ONNX Runtime Web).
- Dominios de **Hugging Face** (pesos del modelo `Xenova/paraphrase-multilingual-MiniLM-L12-v2`) y `cdn.jsdelivr.net` (runtime WASM de ONNX) en `connect-src`, **solo** usados cuando el usuario pulsa explícitamente _"Calcular similitud semántica (IA local)"_. Ningún dato del CV se envía a esos dominios.
- `worker-src 'self' blob:` para Web Workers de análisis.
- Si prefieres no habilitar la IA local en un despliegue concreto, puedes quitar `'wasm-unsafe-eval'` y los dominios externos de `connect-src` y dejar `connect-src 'self'`.
- Donaciones: un enlace externo (`<a target="_blank" rel="noopener noreferrer">`) **no requiere** relajar el CSP ni cargar cookies.
- Scripts de terceros (solo si decides añadir anuncios más adelante): revisar cuidadosamente tanto el CSP como la política de cookies/privacidad antes de activarlos.
