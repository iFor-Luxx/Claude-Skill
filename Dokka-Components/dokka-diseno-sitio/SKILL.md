---
name: dokka-diseno-sitio
description: Reglas para cambiar el sitio de documentación de Dokka Components UI (Astro, React, Tailwind y shadcn) sin romper su diseño ni su orden. Úsala siempre antes de tocar algo en src/ (páginas, secciones, layouts, datos, textos) o cuando el usuario hable de la página, la portada, la barra lateral, el catálogo o el aspecto del sitio.
---

# El sitio

**Al usuario le gusta como está la portada: no la cambies si no lo pide.**

## Dónde va cada cosa
| Sitio | Contenido |
|---|---|
| `src/layouts/Docs.astro` | Menú flotante, barras laterales, pie, desenfoque |
| `src/pages/index.astro` | Una sola página con secciones y anclas; solo compone |
| `src/pages/catalogo/[nombre].astro` | La plantilla de la página de cada componente |
| `src/sections/` | Una sección, un archivo `.astro` |
| `src/data/` | Todos los datos y textos que se repiten |

No crees rutas, carpetas ni secciones que no se hayan pedido. Un componente nuevo es una entrada en `data/`: su página y su enlace salen solos.

## Reglas de interfaz
1. **No crear componentes propios** ni archivos `.tsx` (la excepción ya existente es `blocks/InstallCommand.tsx`).
2. **No editar** `components/ui/` (shadcn), `reui/` ni `GradualBlur.tsx`, ni cambiar su aspecto con clases.
3. No usar otras librerías de componentes.
4. Solo Tailwind; nada de CSS a mano; `global.css` lo genera shadcn.
5. Imports siempre con `@/`, nunca relativos.
6. **bun** para todo (nunca npm, npx ni pnpm).

Si algo no se puede lograr así (por ejemplo, estado compartido entre `Tabs`), pregunta antes.

## Antes de diseñar contenido
Mira cómo lo resuelven shadcn/ui, Mantine, HeroUI o Radix y sigue sus convenciones, sin copiar marca ni textos. Toma como patrón las páginas que ya hay: títulos `font-serif text-3xl tracking-tight`, texto `text-muted-foreground`, secciones separadas con `<Separator />`.

## Textos
Todo en español. Tono de librería consolidada: qué es y qué ofrece. Sin "nosotros", "estamos construyendo", tablas de estado ni listas de pendientes. Sin mencionar la app Dokka. No muestres comandos ni datos que no existan.

## Código mostrado
La pestaña de código lee los `.rs` reales. Nunca escribas a mano el código de un componente.

## Revisar
`bun run build` y captura de la página en claro y oscuro (y en ancho estrecho si cambiaste el diseño). Comprueba que la barra lateral, el pie y el orden alfabético siguen bien.
