---
name: dokka-codigo-rust
description: Cómo se escribe el Rust de Dokka Components UI, componentes y demos, para que queden fluidos y ligeros. Úsala siempre que vayas a crear o tocar un archivo .rs de components/, demos/, core/ o render/, a añadir una animación o efecto de cristal, o a arreglar tirones, parpadeos, esquinas o rendimiento.
---

# Rust en Dokka

## La idea central
Un componente es **dibujo y cuentas, sin estado ni plataforma**. Recibe datos y devuelve qué pintar y dónde se pulsa. El estado, el reloj y las entradas son de la aplicación. Así el mismo `.rs` sirve en la app de Windows, en la demo web y en la pestaña de código.

Forma habitual:
```rust
pub fn pieza(theme: &Theme, bounds: Rect, props: &PiezaProps) -> PiezaParts; // paneles, textos, iconos
pub fn pieza_hit(bounds: Rect, x: f32, y: f32) -> Option<PiezaHit>;         // qué hay bajo el cursor
pub fn pieza_step(...) -> ...;                                              // cuentas: teclado, valores
```
- Un crate por componente en `components/<nombre>/` (`dokka-<nombre>`), con `lib.rs` que solo documenta (`//!`) y reexporta, y un archivo por responsabilidad (`props.rs`, `view.rs`, `hit`…).
- Depende solo de `core/` y de los componentes que declare.
- Colores y medidas de `dokka-theme` o constantes con nombre. Sin CSS ni nada web.
- Variantes como `enum` con `Default`; props con `///` en español.
- Textos medidos: el componente recibe `measure: &dyn Fn(&str) -> f32`, porque solo el pintor conoce la fuente.
- Una imagen calculada (una rueda de color, una carátula desenfocada) se devuelve como `IconImage::Pixels(Arc<Bitmap>)`, BGRA premultiplicado: la pintan los dos pintores.

Plantillas para copiar el estilo: `components/combo_box` (casilla y lista), `components/stepper` (cristal y repetición), `components/color_well` (capas y píxeles).

## Movimiento (`core/dokka-liquid`)
| Tipo | Para qué |
|---|---|
| `Liquid` | Pieza de cristal que se hincha, se enciende, se deja jalar y vuelve (`hover`, `press`, `drag`, `release`, `cancel`, `tick`, `bounds`, `glow`) |
| `Glide` | Llegar a un valor frenando, **sin rebote**: abrir, crecer, desplegar |
| `Bounce` | Llegar pasándose un poco |
| `Lens`, `Swell` | Tirador que se hincha en lente (interruptor, deslizador) |
| `Unfold`, `Bud`, `fuse` | Desplegarse desde un botón, brotar gotas, fundir formas |

La app guarda el valor, llama a `tick(segundos)` cada fotograma y repinta **solo mientras devuelva `true`**.

Detalles que ya costaron:
- `Glide` se detiene al quedar a menos de 0,3 de su meta: anima de **0 a 100**, no de 0 a 1.
- Limita el paso: `segundos.clamp(0.0, 0.05)`, y olvida el último fotograma al quedar quieto, para que el siguiente no dé un salto.
- `Liquid::release(reposo, x, y)` devuelve si cuenta como clic: usa eso, no el `Down`.
- Anima la posición de lo que se pulsa **y** sus zonas de clic con el mismo valor.

## Rendimiento y fluidez
- Nada de trabajo cuando no cambia nada: `Response::redraw` en `false` y `tick` en `false`.
- Las imágenes calculadas se guardan en un `Arc` y se rehacen solo cuando cambia su dato; el pintor web las cachea por puntero.
- Una demo que mueve píxeles en cada fotograma necesita `opt-level = 3` en su perfil del `Cargo.toml` (como la de notificaciones) y puede calcular a menor resolución.
- El perfil `release` es para que pese poco; no lo cambies para todos.

## Demos (`demos/<nombre>/`)
`lib.rs` implementa `Demo` y nada más; el resto va repartido (`state.rs`: estado y entradas; `paint.rs`: pintado; `glass.rs`: efectos; `data.rs`: textos de muestra). Detalles en la skill `dokka-demos`.

- Cristal: `paint_drop` para piezas, `paint_fluid` para contornos con punta, `paint_frost(ctx, &panel, radio)` para paneles **recortado antes con `clip_rounded`** (si no, las esquinas salen cuadradas). `ctx.save()` y `restore()` alrededor de todo recorte.
- Claro y oscuro: parte de `dokka_theme::light()` y cambia colores según `site_is_dark()`.
- Si la entrada necesita medir texto o leer píxeles, hazlo en `draw`, que es quien tiene el `ctx`.

## Reglas del compilador
Sin `unwrap`, `expect` ni `panic!`; `unsafe` solo en los pintores de Windows y con su comentario. Usa `.get()` en vez de indexar cuando el índice venga de fuera. Antes de dar algo por terminado:
```bash
cargo fmt --all && cargo clippy --workspace --all-targets -- -D warnings
cargo test -p dokka-<nombre>
cargo build -p dokka        # el CLI lleva dentro el código de components/
```
Añade una prueba por cada cuenta que se pueda equivocar (pasos, selección, límites).

En Windows, un comando de Bash muy largo no se ejecuta: para crear varios archivos usa Write, o guarda un script fuera del repo y ejecútalo.
