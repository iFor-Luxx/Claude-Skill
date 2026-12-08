Lee primero CLAUDE.md y el README.md de cada crate que toques.

# TAREA
<Una frase. Qué verá el usuario.>

# PIEZA GEMELA (cópiala)
<ruta del archivo ya hecho más parecido>. Mantén su estructura, nombres y constantes. Cambia solo lo que dice FICHA.

# FICHA  (cada número viene de dokka-theme o del diseño aprobado; no inventes ninguno)
<pegar la ficha de tahoe-referencia.md rellena: forma, cristal, distribución, texto, iconos, estados, movimiento>

# CAUSA / CONTEXTO
<lo averiguado, con rutas y líneas>

# PASOS (hazlos en este orden, uno por uno)
1. <archivo> — <qué añadir/cambiar, con nombre de tipo o función>
2. <archivo> — …
3. …

# TOCA SOLO
<archivos exactos. Archivo nuevo = ruta y nombre indicados aquí.>

# NO TOQUES
<lista>. Tampoco: dokka-theme (si falta un color o medida, NO la inventes: anótalo en "dudas" y deja un comentario TODO en el sitio).

# LISTO CUANDO (lo verifico yo leyendo el diff)
- [ ] <criterio concreto 1 con archivo/constante>
- [ ] Todos los estados de la FICHA están cubiertos: <lista>
- [ ] Ningún color ni número visual escrito a mano fuera de dokka-theme
- [ ] Ningún archivo supera 300 líneas; lib.rs/mod.rs solo declaran
- [ ] Sin unwrap/expect/panic; errores con Result; si la parte falla, solo ella se apaga

# REGLAS
- Haz exactamente lo de PASOS. Nada extra: ni funciones, ni opciones, ni animaciones, ni textos que no estén aquí.
- Si algo no está claro o falta un dato: NO lo adivines. Escríbelo en "dudas" y sigue con lo demás.
- No compiles, no ejecutes, no escribas tests. No hagas commits ni ramas. No salgas de esta carpeta.
- No añadas dependencias ni crates.
- Código en inglés, documentación en español, comenta el porqué.

# AL TERMINAR, RESPONDE CON ESTE FORMATO
CAMBIADO: <archivo — qué>
NO HECHO: <lo que quedó fuera y por qué>
DUDAS / DATOS QUE FALTAN: <lista>
ESTADOS CUBIERTOS: <de la ficha, uno por uno: sí/no>
