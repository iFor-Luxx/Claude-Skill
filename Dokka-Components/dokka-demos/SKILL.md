---
name: dokka-demos
description: Cómo crear la demo WASM de un componente de Dokka, compilarla, mostrarla en su página y revisarla con capturas. Úsala siempre que crees o cambies una demo, un componente que se vea en pantalla, los botones de estilo de una página, o cuando haya que comprobar algo visualmente (el usuario pide captura tras cada cambio).
---

# Demos

Cada demo es el **componente real** compilado a WASM y pintado en un `<canvas>` dentro de un `<iframe>`. Nada de React, vídeo, GIF ni imágenes en su lugar.

## Crear una
1. `demos/<nombre>/Cargo.toml`: paquete `dokka-demo-<nombre-con-guiones>`, `crate-type = ["cdylib"]`, `[lints] workspace = true`. Copia el de `demos/combo_box`.
2. `demos/<nombre>/src/lib.rs`: implementa `dokka_web_canvas::Demo` y llama a `run`.
   - `draw(ctx, size)`, `input(Input, size) -> Response { redraw, pointer }`
   - `tick(now_ms) -> bool` (true mientras haya movimiento)
   - `set_variant(id) -> bool` (los botones de estilo)
   - `preferred_height(width)`: el sitio ajusta el marco; 480 es lo habitual
3. `public/demos/<nombre>/index.html`: copia el de otra demo y cambia el nombre.
4. `Input` trae `Move`, `Down`, `Up`, `Leave`, `Wheel` y `Key` (teclas como `Ctrl+a`, `Shift+ArrowLeft`; con Ctrl o Shift pulsado llega `Ctrl+Click` / `Shift+Click` antes del `Down`).

La escena de muestra: fondo `paint_wallpaper`, una ventana hecha con el componente `window` (esquinas de 26, o sea estilo `Toolbar`) y dentro un caso de uso real y breve, donde se vea que el componente cambia algo.

## Compilar
```bash
bash .claude/skills/dokka-demos/scripts/compilar-demo.sh <nombre> [más...]
bun run build
```
Requiere `wasm-bindgen-cli` **0.2.130** (la versión de `Cargo.lock`) y el destino `wasm32-unknown-unknown`. **Cada demo se compila por separado** (`-p` de una sola): la barra de menús usa otras como piezas. El script también cambia el `?v=` del `index.html` para que el navegador no use la anterior.

## En la página
Los datos están en `src/data/componentes.ts`:
```ts
{ slug, nombre, descripcion, disponible: true, nuevo: true, demo: demo("<slug>"),
  estilos: [{ id: "lista", nombre: "Lista" }], ajustes: [{ nombre: "Esquina", opciones: [...] }], props: [] }
```
Los `id` son los que recibe `set_variant`. No pongas selectores propios dentro de la demo para lo que ya es un estilo, ni botón de claro/oscuro: manda el tema de la página.

## Revisar con capturas
Con el servidor encendido (`bun run dev`, puerto 4321; no lo arranques dos veces), escribe un archivo de pasos fuera del repo y ejecuta:
```bash
node .claude/skills/dokka-demos/scripts/capturar.mjs <slug> pasos.js hoja.png
```
Dentro de `pasos.js` (es JavaScript con `await`):
| Función | Hace |
|---|---|
| `foto()` | Captura la demo entera y la añade a la hoja |
| `clic(x, y, espera)` | Clic en coordenadas **de la demo** |
| `raton(tipo, x, y)` | `mousePressed`, `mouseMoved`, `mouseReleased` (arrastrar, mantener) |
| `tecla(k)` | Una tecla o letra |
| `estilo(id)` | Pulsa un botón de estilo |
| `oscuro(true)` | Cambia el tema |
| `ancho`, `alto` | Tamaño de la demo, para calcular coordenadas |

Ejemplo:
```js
await foto()
await estilo("autocompletar")
await clic(ancho / 2 + 20, 130, 300)
await tecla("b"); await tecla("u")
await foto()
await oscuro(true); await foto()
```
Después **abre la hoja con Read y mírala de verdad**: coordenadas equivocadas dan capturas que parecen correctas pero no probaron nada. Mira esquinas, alineaciones, huecos, recortes y que cada clic haya hecho algo.
