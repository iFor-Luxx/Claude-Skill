---
name: dokka-windows
description: Llevar los componentes de Dokka a Windows nativo, el destino real de la librería y de la app Dokka. Úsala cuando se hable del pintor de Windows, de probar un componente en una ventana nativa, de efectos de cristal que solo se ven en la demo web, o de integrar componentes en la app Dokka.
---

# Windows nativo

La librería es para **apps de Windows en Rust**; la primera es la app propia Dokka. Sin WebGL ni navegador por detrás. Que algo se vea bien en la demo web **no** significa que se vea en Windows: hay efectos que hoy solo pinta la web.

## Piezas
| Crate | Qué hace |
|---|---|
| `render/dokka-win-composition` | Pinta con el compositor de Windows (`SceneRenderer`, `InstallerRenderer`, `draw_drops`) |
| `render/dokka-win-surface` | Ventanas, bucle y eventos |
| `render/dokka-win-text` | Texto |

Prueba que sirve de modelo (estado, eventos, `tick`):
```bash
cargo run -p dokka-win-composition --example round_button
```
Solo compilan para Windows: no uses `--workspace` con `wasm32`.

## Lo que falta en el pintor de Windows
La lista vive en `CLAUDE.md`, componente a componente (busca "pintor de Windows"). En resumen: contornos fundidos y con cuellos, cristal que curva la luz, desenfoques dentro de una tarjeta, puntas unidas al cuerpo, ondas de píxeles y contenido pasando por debajo del cristal. Consulta la lista antes de prometer que algo funciona.

## Al portar un efecto
- La geometría y el movimiento ya están en el componente o en `dokka-liquid`: el pintor solo dibuja. No dupliques cuentas.
- El modelo a copiar es la demo web (`demos/<nombre>/src/glass.rs`): mismos colores, brillos y sombras, medidos, no inventados.
- `unsafe` solo en estos crates y cada bloque con su comentario `SAFETY`.
- Para curvar lo que hay detrás de la ventana habría que capturar el escritorio.
- Actualiza `CLAUDE.md` y la nota de renderizadores de `generar-llms.ts` cuando un efecto deje de faltar.

## La app Dokka
Usa los componentes como cualquier proyecto (`dokka add <componente>`). Su código, en `C:\Users\Lux\orca\Dokka`, **solo se lee** aquí salvo que el usuario pida expresamente integrar algo allí.

## Honestidad
Si no ejecutaste la ventana nativa y la viste, di que no está probado en Windows.
