---
name: dokka-llms
description: Cómo actualizar y comprobar public/llms.txt y public/llms-full.txt de Dokka Components UI. Úsala cuando el usuario pida actualizar la documentación para IAs o los llms, y después de añadir componentes, estilos, cambios en el núcleo o en los pintores.
---

# llms.txt y llms-full.txt

**No se editan a mano.** Los genera `generar-llms.ts` en cada `bun run build`.

## Qué sale solo
Componentes, descripciones, familias, estilos y ajustes (de `src/data/componentes.ts` y `sitio.ts`); los dos párrafos de la portada (de `src/sections/Resumen.astro`); los `//!`, tipos, firmas y `///` (del código Rust); la tabla del motor líquido (`motorLiquido`).

## Qué está escrito a mano y envejece
Aquí es donde hay que mirar cada vez, contrastando con el código:
- En `generar-llms.ts`: la `intro` y las `reglas` (renderizadores, tema, teclado, movimiento, versión de Rust).
- En `src/data/sitio.ts`: `caracteristicas`, `nucleo`, `adaptaciones`, `motorLiquido` y los ejemplos de código. Estos también se ven en la web.

Preguntas útiles: ¿dice que algo no existe y ya existe? ¿Falta un tipo nuevo de `dokka-liquid`? ¿Las funciones que cita existen?

## Comprobar
```bash
bun run build
node .claude/skills/dokka-llms/scripts/revisar-llms.mjs
```
Avisa de lo exportado que no aparece en la referencia y de menciones al proyecto de origen.

El generador quita de los comentarios las frases que mencionan el proyecto de origen (la variable `AJENO`). Ojo al ampliarla: filtrar la palabra "Dock" borró documentación legítima del componente Dock.

## Al contar el resultado
Di qué cambió en el contenido, en palabras sencillas, no qué líneas del generador tocaste.
