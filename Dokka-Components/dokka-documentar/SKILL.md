---
name: dokka-documentar
description: Qué hay que actualizar al crear o cambiar un componente de Dokka (datos del sitio, descripciones, guía de uso, props, comentarios del código y CLAUDE.md). Úsala al terminar cualquier componente o cambio de comportamiento, cuando el usuario decida o rechace algo de diseño, y cuando pida mejorar descripciones, props o documentación.
---

# Documentar un cambio

Si no queda escrito, el siguiente chat deshace lo que el usuario ya decidió.

## Lista al añadir un componente
1. `components/<nombre>/src/lib.rs`: `//!` en español que diga qué es y qué función hace cada cosa. Sale en `llms-full.txt` y en la pestaña de código.
2. `///` en los tipos, props y funciones públicas.
3. `src/data/componentes.ts`: la entrada (ver `dokka-demos`). La última tanda lleva `nuevo: true`; **quítaselo a la anterior**.
4. `src/data/sitio.ts`: el `slug` en su familia (o en `pantallas` si es una ventana completa). El generador de `llms` falla si falta.
5. `CLAUDE.md`: un párrafo, sus dependencias en la lista de "Reglas" y el número de crates.
6. `cargo build -p dokka` y `bun run build` (regenera los `llms*.txt`).

## Al cambiar uno que existe
Actualiza su párrafo de `CLAUDE.md`, su `descripcion` y su `//!` si ya no dicen la verdad. Si cambiaste una decisión anterior, avisa al usuario.

## El párrafo de CLAUDE.md
Escribe lo que el código no cuenta: de qué referencia sale y qué se midió, los estilos, lo que **el usuario pidió o rechazó** (y con qué palabras si fue un gusto), lo que es interpretación propia y lo que el pintor de Windows aún no hace.

## Textos de cara al usuario de la librería
Español, tono de librería consolidada: impersonal o hablando al usuario. Sin "nosotros", sin listas de lo que falta y sin mencionar la app Dokka.

- **Descripción** (`componentes.ts`): una frase, solo para el catálogo y los índices. La presentación larga va en `uso.ts`.

## Guía de uso y props
Formato **aprobado por el usuario**, en `src/data/uso.ts`. Los programadores trabajan con IA: el texto tiene que bastar para que una IA sepa elegir el componente y usarlo. Un componente nuevo no está terminado sin su entrada (el generador de `llms` falla).

- `texto`: va **bajo el título**. Empieza diciendo qué es ("Sheet es…") y sigue con cómo se ve y cómo se usa, en 2 a 4 frases. El usuario rechazó las de una frase.
- `donde`: unos 3 sitios concretos.
- `evita`: casos en los que no, **cada uno con el componente que conviene** ("…: usa Sheet."). Los nombres se enlazan solos. Al usuario le gustó especialmente esto.
- `como`: cómo integrarlo (qué guarda la app, qué funciones dibujan, resuelven y animan), con los nombres entre acentos graves. **Comprueba que existen en el código**; una IA copiará lo que lea.

La tabla de props solo se activa con `props: true`; la tienen 5 de muestra y el usuario pidió no extenderla hasta nuevo aviso.

- Escríbelo con palabras propias a partir de la guía de Apple. Si el componente no es de macOS, no se lo atribuyas.
- Las props salen **del código** (los campos `pub` de `*Props` y su `///`), para que no envejezcan. Los componentes sin `*Props` muestran lo que recibe su función principal.
- El mismo texto debe llegar a `llms-full.txt`.
- El usuario quitó la sección de props una vez porque explicar cada función pesaba demasiado: que sea breve.
