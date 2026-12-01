# Deuda técnica de accesibilidad, SEO y rendimiento

Auditoría de Tech Lead del 2026-11-25 (skill `auditar-sitio` del repo `condominia`), sobre el `dist/` construido. Reporte base: `condominia/docs/calidad/tech-lead/arlequin-dev.json`. **Nota inicial: C** (1 blocker, 4 major, 8 minor).

Este documento guarda **qué se resolvió, qué se decidió no hacer todavía y por qué**. Las propuestas están medidas, pero ninguna se ha aplicado. Decide el dueño del sitio.

## Estado de cada hallazgo

| Hallazgo | Regla | Estado | Dónde |
|---|---|---|---|
| TL-001 | `SEO-SPA-ROUTING` (blocker) | Resuelto: rewrite en `vercel.json` y se retira el truco de 404 de GitHub Pages | PR #8 |
| TL-005 · 007 · 008 | Hallazgos de `404.html` | Desaparecen junto con `404.html` | PR #8 |
| TL-004 · TL-009 | `SEO-SITEMAP`, `SEO-ROBOTS` | Resueltos: `sitemap.xml` con `/` y `/blog`, y `robots.txt` | PR #9 |
| — | `A11Y-LANG-MISMATCH` | En curso: `lang="es"` | Tarea C |
| TL-003 | `SEO-META-DESC` | En curso: description sacada del contenido de `Home.tsx` | Tarea C |
| TL-013 | `PERF-RENDER-BLOCKING` | Mitigado con `preconnect`. **El hallazgo sigue**, porque la hoja de terceros todavía bloquea el render | Tarea C |
| — | Rutas desconocidas | En curso: página 404 en español dentro de la app | Tarea E |
| TL-006 | `SEO-CANONICAL` | **No se aplica**: ver la decisión 2 | — |
| TL-002 | `SEO-SPA-SHELL` | Pendiente de decisión: prerender o SSG | — |
| TL-010 | `SEO-FAVICON-TEMPLATE` | Pendiente de decisión: ¿usar `src/assets/arlequin-logo.svg`? | — |
| TL-011 | `PERF-BUNDLE-SIZE` | Medido; ver las propuestas 3 y 4 | — |
| TL-012 | `PERF-IMAGE-SIZE` | Medido; ver las propuestas 1 y 2 | — |

## Decisiones tomadas

1. **El routing va en Vercel con un rewrite** de `/(.*)` a `/index.html`. Antes, cada enlace directo a `/blog` respondía con HTTP 404 y luego redirigía por JavaScript, así que no se indexaba.
2. **No hay canonical estático.** Todas las rutas sirven el mismo `index.html`. Un `<link rel="canonical" href="https://arlequin-dev.vercel.app/">` haría que `/blog` se declarara duplicado de la portada. El canonical por ruta depende de TL-002 (prerender) o de una gestión del `<head>` por ruta.
3. **El idioma es español** (`lang="es"`).
4. **Fuentes:** solo `preconnect`. Autoalojar IBM Plex Sans es la propuesta 6.

## Propuestas medidas (no aplicadas)

Mediciones del 2026-11-25, sobre copias, sin cambios en el repo.

| # | Propuesta | Ahorro | Archivos | Riesgo |
|---|---|---|---|---|
| 1 | Recortar el PNG embebido en `card-back.svg` y recomprimirlo (WebP lossless o PNG de paleta) | 112 → 19–21 KB gzip (**medido**) | `src/assets/card-back.svg` | Bajo |
| 2 | Redibujar el reverso como `<pattern>` vectorial de 3 colores | → ~1–2 KB (**estimado**) | `src/assets/card-back.svg` | Bajo o medio |
| 3 | Cambiar Apollo Client por un `fetch` mínimo a Contentful | JS 435 → 247 KB; −55 KB gzip (**medido con un prototipo**) | `main.tsx`, `Home.tsx`, `Blog.tsx`, `apollo/`, `package.json` | Medio |
| 4 | Cargar `Blog` de forma diferida con `React.lazy` | Pequeño; tiene sentido junto con la propuesta 3 | `src/main.tsx` | Bajo |
| 5 | Quitar las dependencias que nada importa | 0 KB de bundle; es higiene | `package.json` | Bajo |
| 6 | Autoalojar IBM Plex Sans | Quita TL-013 | `index.html`, CSS, fuentes en `public/` o `src/assets/` | Bajo |
| 7 | 404 real del servidor: rewrites solo para las rutas conocidas y un `404.html` estático en español | Las URLs inexistentes responderían HTTP 404 en lugar de 200 (*soft 404*) | `vercel.json`, `public/404.html` | Bajo; obliga a mantener la lista de rutas, como en el sitemap |

**Las propuestas 1 y 2 son alternativas.** Las dos resuelven TL-012; la 2 ahorra más, pero hay que dibujar a mano la geometría de los rombos.

### Detalles que respaldan las cifras

**`card-back.svg`:**
- El 99,1 % del archivo es un PNG embebido de 1533×713 px.
- El `<pattern>` solo muestra una franja de 448×713 px; **el 71 % del PNG se descarga y nunca se ve**.
- La imagen tiene solo 3 colores: `#010101`, `#53577D` y `#FFFFFF`.
- Se usa solo en `FlipCard`, que aparece desde el breakpoint `md`.
- Un SVG cargado con `<img>` no descarga recursos externos. Por eso "extraer el raster y referenciarlo desde el SVG" no funciona: o se deja embebido o se deja de usar el SVG.

**Bundle:**
- Composición por paquete con `source-map-explorer@2.5.3`: `react-dom` 127 KB (29,9 %), `@apollo/client` 119,5 KB (28,1 %), `@remix-run/router` 41,7 KB y `graphql` 39,6 KB.
- Apollo con todas sus dependencias suma **181 KB (42,6 %)**, y solo hace 2 consultas de lectura sin variables: `Home.tsx` (el CV) y `Blog.tsx` (los posts).
- El prototipo sin Apollo **no pasó `tsc` ni lint, ni se probó contra Contentful**.

**Dependencias que nada importa en `src/`:**
- `@popperjs/core`, `localforage`, `match-sorter`, `path`, `react-typed`, `sass` (no hay `.scss`), `sort-by` y `url`.
- `graphql` solo llega como dependencia de Apollo.

## Otros puntos de mejora

- `import './index.css'` aparece dos veces en `src/main.tsx`.
- `netlify.toml` y el script `deploy` con `gh-pages` son restos de plantilla; el hosting real es Vercel.
- El sitemap es estático: cada ruta nueva obliga a actualizarlo, y también `vercel.json` si se adopta la propuesta 7.
- El CSS pesa 234 KB (31,6 KB gzip) porque se importa Bootstrap completo. Esto no se analizó.

## Cómo se verifica
1. `npm run lint` y `npm run build` en 0.
2. Volver a correr `/auditar-sitio` desde `condominia` sobre el `dist/` nuevo: los hallazgos resueltos desaparecen **sin que aparezca ninguno nuevo**.
