---
name: dokka-guia
description: Punto de partida para cualquier trabajo en Dokka Components UI (este repositorio). Úsala al empezar un chat o ante cualquier petición del usuario sobre componentes, demos, el sitio, la documentación, los llms.txt o el pintor de Windows, aunque no la nombre ("sigamos con...", "ahora vamos por...", "mejoremos la página", "no me gusta esto"). Explica cómo trabaja el usuario y qué otra skill cargar.
---

# Guía de trabajo

## Qué es
Librería de componentes de interfaz en **Rust para Windows nativo**, con el aspecto y el movimiento de macOS Tahoe y Golden Gate. Su primer consumidor es la aplicación de escritorio propia **Dokka** (Rust, Windows), así que cada componente tiene que servir en una app nativa; la web solo es el escaparate.

Dos cosas que se confunden con facilidad:
- El sitio y los `llms*.txt` **no mencionan la app Dokka**: de cara al visitante es una librería propia.
- `C:\Users\Lux\orca\Dokka` (la app) **solo se lee**. No se modifica sin que lo pida el usuario.

Las decisiones acordadas componente a componente están en `CLAUDE.md`. Es la fuente de verdad: léelo antes de cambiar algo que ya exista.

## Qué skill cargar
| La petición va de… | Skill |
|---|---|
| Un componente nuevo o un estilo nuevo | `dokka-nuevo-componente` |
| Escribir o corregir el Rust (componente o demo), rendimiento, animación | `dokka-codigo-rust` |
| La demo, compilarla, verla en la página, capturas | `dokka-demos` |
| Registrar lo hecho, descripciones, props, `CLAUDE.md` | `dokka-documentar` |
| `llms.txt` y `llms-full.txt` | `dokka-llms` |
| Páginas, secciones, textos y diseño del sitio | `dokka-diseno-sitio` |
| Que algo funcione o se vea en Windows nativo | `dokka-windows` |

Un componente nuevo suele pasar por: nuevo-componente → codigo-rust → demos → documentar → llms.

## Cómo trabaja el usuario
- Escribe en español, a veces con erratas. Responde en español, **corto, sin jerga** y con las palabras de la pantalla ("la flecha", "la ventana"), no las del código.
- Ante algo nuevo: **primero investiga y propone**, en pocas líneas y con una pregunta al final. Se implementa cuando responde "va", "vale", "dale", "perfecto".
- Después de **cualquier** cambio visible: abre la página, **toma capturas y míralas** antes de contestar (pedido expreso suyo). La skill `dokka-demos` trae la herramienta.
- Di con franqueza qué comprobaste y qué no. La suavidad de una animación no se ve en una captura: pídele que la pruebe.
- Si no entiende algo, explícalo con un ejemplo concreto de uso, no repitiendo la definición.
- **Los commits los hace él.** No hagas commits ni push sin que los pida, ni preguntes en cada respuesta si los hace falta. Todo va a `main`, sin ramas.
- No añadas lo que no pidió. Si crees que algo sería útil, ofrécelo en una línea.

## Gustos ya expresados
- Cristal líquido de verdad (no una caja blanca semitransparente).
- Movimiento **ágil y sin rebote** al abrir, cambiar o cerrar. El rebote solo donde lo pidió (el botón líquido, Nav Pill, Stepper, Volume HUD iPhone). Le pesó una animación de 0,8 s; ~0,2–0,3 s va bien.
- **Esquinas de 26** en las ventanas.
- Variantes como **estilos dentro de la página de un componente**, no como componentes nuevos.
- Sin brillos ni anillos azules al usar el ratón en controles que no son de escribir. Sin atajos de teclado inventados (rechazó Shift para saltar de 10 en 10).
- Alineación cuidada: lo que va en la barra de una ventana se centra con los semáforos.
- Lo que flota pasa por encima del contenido; no lo empuja.
- Listas de muestra cortas.
