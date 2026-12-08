# Ficha Tahoe: cómo se pide una interfaz idéntica

Muse Spark no "intuye" macOS. Con "hazlo parecido" inventa. Con números, copia.
Regla: **cada encargo visual lleva una FICHA con números**. Sin ficha no se lanza.

## Paso 0: investigar antes de dibujar (obligatorio) — LA HACE MUSE SPARK, no Claude
Claude NO conoce de memoria la interfaz de Apple, pero tampoco gasta sus tokens buscando: la investigación se **encarga a un agente de OpenCode** (misma forma que cualquier encargo, en su worktree, sin tocar código). El agente escribe un informe `investigacion-<tema>.md` en la carpeta temporal con cada dato, su fuente (URL) y su etiqueta. Claude solo lo **lee, comprueba por muestreo (2–3 datos clave contra su fuente) y lo convierte en ficha**. Si el agente no puede navegar, lo dice y se le pide al usuario la referencia; Claude no la busca por su cuenta salvo que el usuario lo pida.
Antes de cualquier maqueta o ficha el informe debe cubrir:
1. Buscar la referencia real: guías oficiales (developer.apple.com/design/human-interface-guidelines, vídeos WWDC con transcripción), kits de Figma de Apple/comunidad, **investigaciones y recreaciones de terceros que conocen la interfaz** (repos, artículos, medidas de la comunidad), capturas del usuario. Lo que Apple no publica se completa con terceros, citando la fuente y marcándolo "fuente secundaria".
2. Anotar cada dato con su etiqueta: **Apple oficial** / **Fuente secundaria** / **Apple no lo publica**.
3. Si el dato no existe, la maqueta lo dice así. **Nunca se rellena con un número inventado ni "razonable".** Se pregunta al usuario o se mide en un prototipo/captura real.
4. Comprobar que la pieza existe en macOS: si Apple no la tiene (ej.: la Dynamic Island es de iPhone; en Mac son las Live Activities en la barra de menús), decirlo antes de diseñar.
5. Animaciones: copiar lo que Apple describe y marcar lo que no publica (resorte, curvas, duración).

## De dónde salen los números (en este orden)
1. **Maqueta aprobada** del lienzo "Dokka · Diseños": medidas y colores exactos.
2. **Piezas que ya existen** en `crates/ui/dokka-theme/src/measures/*.rs` (radios, alturas, márgenes). Citar el archivo y la constante, no el valor suelto. Ejemplos reales: `glass::PANEL_RADIUS` 20, `glass::WINDOW_RADIUS` 26, `glass::MENU_RADIUS` 12, `glass::HIGHLIGHT_MARGIN` 6, `settings::ROW_HIGHLIGHT_HEIGHT` 36, `settings::SEARCH_HEIGHT` 30, `control_center::PADDING` 12.
3. **Captura de referencia del usuario**: Claude la mide (píxeles, proporciones) y escribe los números en la ficha. El agente no ve imágenes: solo lo escrito.
4. Si falta un número: Claude lo decide mirando la referencia y lo marca `(por confirmar)`. El agente nunca elige un número.

## Esquinas concéntricas: Claude las CALCULA, el agente no
Muse Spark no aplica la regla por su cuenta (por eso solo saldría ~30 % parecido). Claude escribe en la ficha una **tabla por elemento** y el agente solo copia:
```text
ELEMENTO | x, y, ancho, alto | radio exterior R | margen m | radio interior = R − m
```
- Todo elemento que toque una curva lleva su margen y su radio ya calculados. Si R > alto/2, se recorta a alto/2 antes de restar.
- Margen parejo en los lados que tocan la curva; un elemento circular dentro de una cápsula = radio alto/2.
- Posiciones **absolutas dentro de la pieza** (x, y) para cada elemento, no "centrado más o menos". Alturas de línea de cada texto.
- Revisión: Claude recorre la tabla contra el diff elemento por elemento; cualquier radio que no cuadre se devuelve.

## Detalle fino: lo que se mira además de lo visible
Sombras y bordes (grosor, alfa), alturas de línea, alineación óptica de iconos, cifras tabulares, estados sin foco, modo reducir movimiento, qué pasa cuando el texto no cabe, orden de apilado, y que lo animado se mueva en bloque. Cada uno es una línea de la ficha; si falta, no se lanza.

## La ficha (se rellena entera; un campo vacío = no lanzar)
```text
PIEZA MÁS PARECIDA YA HECHA: <ruta> — copia su estructura y sus constantes; cambia solo lo de abajo.
FORMA:      ancho × alto, radio (constante de glass.rs), radio interior = exterior − separación.
CRISTAL:    variante (Regular/Clear), tinte (palette::…), borde 1 px, sombra activa/sin foco (glass.rs).
DISTRIBUCIÓN: márgenes de borde a contenido, separación entre filas, alto de fila, alineación.
TEXTO:      por cada texto: tamaño, peso, color por uso (theme.panel.text / .secondary), máx. líneas, qué pasa si no cabe.
ICONOS:     nombre lucide, tamaño, trazo, color por uso. Nunca texto ni emoji (flechas y checks se dibujan).
ESTADOS:    normal / hover / pulsado / seleccionado / desactivado / vacío / sin foco — qué cambia en cada uno.
MOVIMIENTO: duración, curva, qué se anima junto (en bloque, nunca pieza por pieza). Si no hay: "sin animación".
NO HAGAS:   lo típico que sale mal (ver abajo) + lo específico de esta pieza.
```

## Reglas Tahoe que se pegan SIEMPRE en el encargo visual
- Color: nunca valores; todo `theme.<zona>.<uso>`. Si falta un uso, **pararse y decirlo**, no inventar.
- Medidas: nunca números sueltos; constantes de `dokka-theme/measures`. Si falta una, pedirla en el informe.
- Radios concéntricos: radio interior = radio exterior − separación. Ventanas 26, paneles 20, menús 12.
- Cristal translúcido con borde claro de 1 px; **sin sombra interior, sin degradados duros, sin colores planos opacos** salvo que la ficha lo diga.
- Mucho aire: los márgenes de la ficha son mínimos, no se reducen para que "quepa".
- Color solo para estados (azul de selección, rojo de aviso). Todo lo demás, tinta o gris del tema.
- Texto: Segoe UI con los tamaños de `typography.rs` (títulos 14, cuerpo 13). Sin negritas extra.
- Iconos de línea (lucide), mismo trazo en toda la pantalla.
- Un componente que ya existe en `dokka-components` **se usa**; si no sirve, se pide mejorarlo, no se dibuja otro.

## Errores típicos de Muse Spark (prohibirlos por escrito)
- Escribir un color o número a mano "porque no encontró la constante".
- Dibujar un botón/campo/fila propio en vez de usar el componente existente.
- Añadir sombras, bordes, animaciones o textos que no están en la ficha.
- Poner `?` hacia arriba y cortar el arranque (rompe "cada parte falla sola").
- Dejar un archivo de más de 300 líneas en vez de dividirlo.
- Decir "hecho" sin haber cubierto todos los estados de la ficha.

## Alcanzar ~90 %
Lo que cierra la distancia no es el prompt largo: es (a) una pieza gemela que copiar, (b) números, no adjetivos, (c) estados completos y (d) revisión de Claude contra la ficha, línea por línea, con devolución concreta ("el alto de fila es 32, la ficha dice 36 en rows.rs:41").
Lo que no se puede garantizar leyendo código: la proporción final. Para eso el usuario mira en pantalla y manda captura; Claude convierte la diferencia en números nuevos de la ficha.
