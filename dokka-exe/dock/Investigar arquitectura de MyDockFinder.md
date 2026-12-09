# Investigar arquitectura de MyDockFinder

- **Creado:** 23/11/2026, 10:57:32
- **Actualizado:** 24/11/2026, 8:46:01
- **Exportado:** 26/11/2026, 8:09:47
- **Modelos:** gpt-6, gpt-6-t-mini
- **Original:** [abrir el chat en ChatGPT](https://chatgpt.com/c/6b04626b-f154-83ea-9482-c2d6d2ffd8ea)

---

## #1 · Usuario · 23/11/2026, 10:57:32

Hola estoy pensando en recrear MyDockFinder de steam [https://store.steampowered.com/app/1787090/MyDockFinder](https://store.steampowered.com/app/1787090/MyDockFinder)&#x20;

Pero no tengo tanta informacion de la plataforma me refiero al stack, las tecnologias y todo lo demas de como trabaja, como hace para funcionar y demas... se que anteriormente estaba en codigo abierto pero ahora es de pago y en steam, podemos investigar todo el stack y la arquitectura por favor

---

## #2 · ChatGPT · 23/11/2026, 10:57:35 · gpt-6

¡Claro\! Y te adelanto algo: **recrear MyDockFinder es bastante más interesante que simplemente desarrollar un Dock para Windows**\.

Si queremos conseguir un resultado realmente parecido a macOS, tenemos que estudiar cómo se integra con Windows, cómo dibuja sus ventanas, cómo detecta las aplicaciones, cómo gestiona los monitores, cómo implementa las animaciones y cómo mantiene sus componentes visuales sincronizados con el sistema operativo.

Mi propuesta es hacer ingeniería inversa documental del producto: investigar todo lo que podamos conocer públicamente, identificar las tecnologías probables y, finalmente, diseñar una arquitectura propia que permita reproducir sus funcionalidades sin depender de su código propietario.

Hay una distinción importante: que una versión anterior haya sido de código abierto no significa que podamos asumir que la versión comercial de Steam conserva el mismo código o arquitectura.

### 1\. Qué necesitamos investigar

**MyDockFinder**

Windows · Personalización del escritorio · Dock y barra de menú

Producto de referencia para estudiar su comportamiento, funcionalidades e integración con Windows.

[Página oficial en Steam](https://store.steampowered.com/app/1787090/MyDockFinder/)

---

**Las 8 áreas de investigación**

1. Stack tecnológico: lenguajes, frameworks, librerías y herramientas.
2. Arquitectura interna: procesos, módulos y comunicación entre componentes.
3. Integración con Windows: Win32, ventanas, APIs y hooks.
4. Motor gráfico: renderizado, transparencias, blur, sombras y efectos.
5. Motor de animaciones: magnificación, rebote, transiciones y gestos.
6. Gestión del sistema: iconos, procesos, ventanas, bandeja y notificaciones.
7. Dynamic Island: cómo reproducir experiencias contextuales similares a macOS.
8. Distribución: Steam, actualizaciones, configuración, rendimiento y consumo de recursos.

### 2\. Primeros hallazgos: tecnologías de MyDockFinder

He encontrado información especialmente interesante en su ficha de Steam y en sus publicaciones técnicas de la comunidad.

(Confirmado por fuentes públicas)

#### Stack tecnológico identificado

### Windows + WinUI + GPU

Tecnologías declaradas o requisitos documentados

**WinUI**

Tecnología de interfaz declarada por el desarrollador.

**GPU Rendering**

Renderizado acelerado por hardware.

**DirectX 11**

API gráfica exigida en los requisitos.

**\.NET Framework 4.8**

Runtime requerido por el producto.

**Visual C++ 2019**

Runtime de 32 y 64 bits.

**HLSL**

Utilizado para renderizar sombras mediante D3D11.

Fuentes: requisitos y descripción de Steam, además de los changelogs oficiales.[1][2][3]

Hay algo importante: **todavía no podemos afirmar que todo el programa esté escrito en C\# o C++**\. Los requisitos de.NET y Visual C++ demuestran dependencias, pero no identifican por sí solos el lenguaje principal.

#### Una pista muy importante: el motor gráfico

En sus actualizaciones, el desarrollador ha publicado detalles bastante reveladores\:

- Cambió el método de compilación y volvió a instrucciones SSE para mejorar la compatibilidad con procesadores antiguos.
- Implementó un nuevo sistema de renderizado de iconos completamente acelerado por GPU.
- Utiliza D3D11 HLSL para renderizar las sombras de las animaciones de minimización.
- Ha experimentado con un fondo Liquid Glass que captura imágenes del escritorio en segundo plano para producir el efecto de cristal.
- Trabaja con curvas Bezier para las esquinas y las distorsiones del desenfoque.

Esto nos permite identificar algo más importante que un simple framework: su arquitectura gráfica tiene una integración directa con Direct3D 11.[2][3]

**Mi primera conclusión\:** no conviene recrearlo utilizando únicamente React, Electron o una página web. Para conseguir efectos de escritorio reales, integración con ventanas y animaciones eficientes, necesitamos una aplicación nativa de Windows con un motor gráfico adecuado.

#### 3\. Ingeniería inversa: qué hay detrás del producto

Aquí es donde la investigación se pone interesante.

Los registros de actualizaciones permiten descubrir partes de su arquitectura que el desarrollador no explica en la página comercial.

##### 3.1. No es una única ventana

MyDockFinder parece funcionar como un conjunto de componentes que interactúan con el escritorio de Windows.

Esta es una arquitectura conceptual que podemos deducir de las funcionalidades y los problemas técnicos que el propio desarrollador ha documentado\:

**MyDockFinder — Application Core**

Configuración · Estado global · Gestión de módulos

**MyDock**

Iconos, animaciones, Launchpad, previews y ventanas.

**MyFinder**

Sistema, Wi-Fi, Bluetooth, volumen y monitorización.

**Window Manager**

Detección, minimización, restauración y seguimiento.

**Display Manager**

Monitores, resoluciones, escalado y posiciones.

**Native Windows Integration**

Win32 API · DWM · Direct3D 11 · Windows Composition

**Windows 10 / Windows 11**

Escritorio · Ventanas · Procesos · Dispositivos · Pantallas

Arquitectura propuesta a partir del comportamiento observable, no un diagrama interno confirmado de MyDockFinder.

##### 3.2. ¿Cómo consigue controlar las ventanas?

Esta es una de las partes más difíciles de replicar.

Windows proporciona APIs nativas que permiten construir este comportamiento\:

| Tecnología | Responsabilidad |
|--------|--------|
| Win32 API | Crear y controlar ventanas. |
| EnumWindows | Enumerar ventanas abiertas. |
| SetWinEventHook | Recibir eventos de ventanas. |
| DWM | Composición y atributos visuales de ventanas. |
| Shell API | Integración con aplicaciones y escritorio. |
| IShellItem / Shell Interfaces | Obtener información de archivos y elementos del sistema. |
| ITaskbarList | Interacción con funcionalidades de la barra de tareas. |

Por ejemplo, para crear un Dock que detecte las aplicaciones abiertas\:

1. Enumeras las ventanas del escritorio.
2. Identificas cuáles son visibles y representan aplicaciones.
3. Obtienes sus identificadores de proceso.
4. Recuperas sus iconos.
5. Agrupas ventanas pertenecientes a una misma aplicación.
6. Actualizas el Dock cuando aparecen, desaparecen o cambian de estado.

No necesitas estar consultando todas las ventanas constantemente. Puedes combinar eventos de Windows con una sincronización periódica para evitar perder cambios.

##### 3.3. ¿Cómo consigue el efecto Liquid Glass?

El desarrollador publicó un detalle bastante importante: su implementación experimental de Liquid Glass captura imágenes del fondo en segundo plano y las utiliza para producir el efecto de cristal.

Esto tiene consecuencias\:

- Necesitas capturar el contenido que queda detrás del Dock.
- Debes procesar esa imagen mediante shaders.
- Aplicar desenfoque, distorsión y efectos de iluminación.
- Actualizar el resultado cuando cambia el escritorio.
- Controlar la memoria de vídeo y la frecuencia de actualización.

La documentación de sus actualizaciones también confirma el uso de HLSL, Direct3D 11 y optimizaciones de recursos GPU.[1][4][5]

**Una observación importante\:** no recomendaría capturar y procesar toda la pantalla a 60 FPS constantemente. Para nuestro proyecto sería mejor capturar únicamente la región necesaria y utilizar actualizaciones inteligentes.

---

#### 4\. ¿Qué sabemos de su código abierto original?

Aquí quiero ser muy preciso para no darte información inventada.

He buscado repositorios públicos con el nombre MyDockFinder, referencias a su código y documentación técnica. No he conseguido verificar un repositorio oficial que contenga el código fuente completo de la versión comercial.

Sí aparecen repositorios que replican la descripción del producto, pero eso no demuestra que tengan su implementación.

Por tanto, tenemos tres cuestiones pendientes\:

1. Identificar el repositorio original al que te refieres.
2. Comprobar quién lo publicó y bajo qué licencia.
3. Comparar su estructura con las características que tiene la versión de Steam.

No asumiría que podemos reutilizar código de terceros hasta verificar su licencia.

---

#### 5\. Tecnologías que deberíamos utilizar para recrearlo

Ahora viene mi recomendación. No tenemos que copiar necesariamente el stack de MyDockFinder. Tenemos que construir algo que pueda superarlo en calidad, rendimiento y posibilidades de expansión.

Estas son las tecnologías que evaluaría\:

**Motor nativo** (Mi elección)

**C++20 / C++23**

Integración con Windows, memoria, procesos y APIs nativas.

---

**Renderizado gráfico**

**Direct3D 11**

Renderizado GPU, texturas, shaders y efectos.

**Direct2D**

Gráficos 2D, geometrías, texto y composición de elementos.

**DirectComposition**

Composición de superficies y animaciones de escritorio.

---

**Interfaz de configuración**

**WinUI 3**

Configuración, preferencias y paneles administrativos.

---

**Shaders y animaciones**

**HLSL**

Blur, Liquid Glass, iluminación, distorsiones y sombras.

##### ¿Por qué separar Direct3D, Direct2D y DirectComposition?

Porque tienen responsabilidades diferentes\:

| Tecnología | Uso ideal |
|--------|--------|
| Direct3D 11 | Efectos GPU y shaders personalizados. |
| Direct2D | Dibujo 2D, texto y geometrías. |
| DirectWrite | Renderizado tipográfico avanzado. |
| DirectComposition | Composición de superficies y animaciones. |
| Win32 | Ventanas, eventos y control del sistema. |
| Windows Shell | Aplicaciones, iconos, archivos y servicios del escritorio. |

Documentación oficial\:

- [Direct3D 11](https://learn.microsoft.com/en-us/windows/win32/direct3d11/atoc-dx-graphics-d3d11)
- [Direct2D](https://learn.microsoft.com/en-us/windows/win32/direct2d/direct2d)
- [DirectComposition](https://learn.microsoft.com/en-us/windows/win32/directcomp/directcomposition-portal)
- [Windows Hooks](https://learn.microsoft.com/en-us/windows/win32/winmsg/about-hooks)

##### ¿Y Rust?

También podemos hacerlo en Rust, pero hay un matiz.

Rust es perfectamente válido para desarrollar aplicaciones nativas de Windows. Sin embargo, para este proyecto C++ tiene una ventaja práctica: acceso directo al ecosistema de DirectX, COM, Win32 y ejemplos de implementación.

Mi decisión sería\:

- C++ para el motor gráfico y la integración nativa.
- C++ para el administrador de ventanas.
- HLSL para los efectos gráficos.
- WinUI 3 para las preferencias.
- Rust como alternativa si queremos desarrollar ciertos servicios independientes.

No introduciría Electron ni un navegador embebido en el proceso principal del Dock.

---

### 6\. Arquitectura que propondría para nuestro proyecto

No construiría un ejecutable monolítico. Lo dividiría en módulos independientes, con un núcleo que gestione el estado global.

#### Nuestra arquitectura propuesta

**CORE ENGINE**

Lifecycle · Configuración · Event Bus · IPC

**WINDOWS NATIVE LAYER**

Win32 · COM · DWM · Shell · DirectX

La ventaja de esta estructura es que podemos desarrollar y probar cada subsistema por separado.

Por ejemplo, si el motor de Liquid Glass falla, no debería bloquear el administrador de ventanas ni el sistema de notificaciones.

##### Estructura de carpetas inicial

```text
MyDesktop/
├── apps/
│   ├── desktop-shell/
│   ├── settings/
│   └── tray/
│
├── engine/
│   ├── core/
│   ├── graphics/
│   ├── animations/
│   ├── windows/
│   ├── desktop/
│   ├── shell/
│   ├── system/
│   └── ipc/
│
├── modules/
│   ├── dock/
│   ├── launchpad/
│   ├── finder/
│   ├── menu-bar/
│   ├── dynamic-island/
│   └── widgets/
│
├── shaders/
│   ├── blur/
│   ├── glass/
│   ├── shadows/
│   └── reflections/
│
├── plugins/
├── assets/
├── tests/
└── docs/
```

### 7\. Cómo investigaríamos el ejecutable original

Hay otra investigación que considero imprescindible: estudiar el comportamiento del programa mientras se ejecuta.

Si adquirimos o tenemos acceso a MyDockFinder, podemos realizar análisis estático y dinámico sin modificar sus archivos ni intentar acceder a contenido protegido.

Estas son las herramientas que utilizaría\:

| Herramienta | Para qué sirve |
|--------|--------|
| [Sysinternals](https://learn.microsoft.com/en-us/sysinternals/) | Procesos, hilos, módulos y archivos utilizados. |
| [Dependencies](https://github.com/lucasg/Dependencies) | Identificar DLL y dependencias nativas. |
| [FLARE-VM](https://github.com/mandiant/flare-vm) | Entorno de análisis de binarios. |
| [RenderDoc](https://renderdoc.org/) | Investigar capturas y operaciones gráficas compatibles. |
| [Windows Performance Toolkit](https://learn.microsoft.com/en-us/windows-hardware/test/wpt/) | CPU, GPU, memoria y rendimiento. |
| [WinDbg](https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/) | Diagnóstico de errores y depuración. |

Con esto podríamos investigar\:

- Cuántos procesos ejecuta.
- Qué DLL carga.
- Qué APIs utiliza.
- Cuánta memoria reserva.
- Cómo se comporta cuando se conecta otro monitor.
- Qué sucede cuando se suspende Windows.
- Cómo utiliza la GPU.
- Qué ocurre cuando se minimiza una aplicación.

Una pista interesante es que las publicaciones oficiales mencionan expresamente `dock_64.exe`, además de problemas de recursos D3D, recuperación del adaptador gráfico y gestión de VRAM. También documentan problemas relacionados con las APIs de escritorios virtuales. Esto nos da áreas concretas que estudiar.[1][4][5]

### 8\. ¿Qué funcionalidades podríamos superar?

No me limitaría a recrear MyDockFinder. Aprovecharía la oportunidad para construir una experiencia de escritorio completa.

**Dock avanzado**

Magnificación fluida, rebote, indicadores de ejecución, agrupación de ventanas, previews y carpetas inteligentes.

---

**Menu Bar**

Barra superior con reloj, controles del sistema, indicadores y menús contextuales.

---

**Dynamic Island**

Notificaciones, reproducción multimedia, descargas, temporizadores y actividades en segundo plano.

---

**Launchpad**

Aplicaciones organizadas en páginas, carpetas, búsqueda y animaciones.

---

**Liquid Glass Engine**

Cristal dinámico, refracción, distorsiones, iluminación y transparencias.

### 9\. Conclusiones de la investigación

Esta es la información que podemos dar por establecida hasta ahora\:

| Elemento | Resultado |
|--------|--------|
| Sistema operativo | Windows 10/11 |
| Framework declarado | WinUI |
| API gráfica | Direct3D 11 |
| Shaders | HLSL |
| Aceleración GPU | Confirmada |
| \.NET Framework | 4.8 requerido |
| Visual C++ Runtime | 2019, 32/64 bits |
| Código fuente comercial | No verificado |
| Lenguaje principal | No identificado |
| Arquitectura de procesos | Pendiente de análisis |
| Motor de animaciones | Implementación interna desconocida |

Fuentes principales: y \.

---

### 10\. Mi propuesta: pasar de la investigación a la ingeniería

Yo dividiría el proyecto en tres grandes etapas\:

1. **Research\:** descubrir el funcionamiento de MyDockFinder y documentar las tecnologías, los comportamientos y las APIs de Windows.
2. **Architecture\:** diseñar nuestro propio motor nativo, sus módulos, contratos y sistemas de comunicación.
3. **Implementation\:** construir primero el Dock y su motor gráfico, después el administrador de ventanas, Menu Bar, Dynamic Island y el resto.

Pero antes de comenzar a escribir código, hay una decisión arquitectónica que quiero definir contigo.

#### Decisiones para nuestro proyecto

**1\. ¿Qué lenguaje prefieres para el núcleo?**

C++20/23 — integración nativa y DirectX.

Rust — seguridad de memoria y rendimiento.

Híbrido C++ + Rust — separar responsabilidades.

---

**2\. ¿Qué queremos construir?**

Un reemplazo completo de MyDockFinder, ampliado con Dynamic Island.

Primero un Dock extremadamente avanzado.

Un Shell completo para Windows, inspirado en macOS.

---

**3\. ¿Qué enfoque gráfico prefieres?**

100% DirectX / DirectComposition.

DirectX + Direct2D + DirectComposition.

WinUI para interfaz y DirectX para efectos avanzados.

[Definir arquitectura del proyecto]

Mi recomendación inicial es C++ + Direct3D 11 + Direct2D + DirectComposition, con WinUI 3 para la configuración.

**Quiero que construyamos un verdadero Desktop Shell para Windows, no simplemente otro Dock con iconos bonitos.**

**Fuentes:**

1. [MyDockFinder on Steam](https://store.steampowered.com/app/1787090/) (store.steampowered.com)
2. [https://store.steampowered.com/news/posts/?enddate=1776581939&feed=steam_community_announcements](https://store.steampowered.com/news/posts/?enddate=1776581939&feed=steam_community_announcements) (store.steampowered.com)
3. [MyDockFinder on Steam](https://store.steampowered.com/app/1787090) (store.steampowered.com)
4. [Steam Community :: MyDockFinder](https://steamcommunity.com/app/1787090/allnews/) (steamcommunity.com)
5. [Save 20% on MyDockFinder on Steam](https://store.steampowered.com/app/1787090/MyDockFinder/%3Fl%3Dportuguese%26curator_clanid%3D37786280) (store.steampowered.com)

---

## #3 · Usuario · 23/11/2026, 11:02:21

![image(20261123-160138).png](files/image%2820261123-160138%29.png)

OK mee gusta sin embargo no queremos ir por los mismos pasos ya que ahora con la tecnologia podemos avanzar rapido y sacar nuestra propia version mejorada y luego con el pasar del tiempo agregarle mas cosas... por ahora el stack como lo logras ver? crees que hay alguna tecnologia que impulse un redimiento mucho mayor para lograr nuestros objetivos, por ejemplo utilizar rust en su lugar, ya que tambien hemos descubierto esa imagen... queremos recrearlo pero no copiarlo tal cual por que ahora con el avance tecnologico lo podemos realizar mucho mejor, por ejemplo ir por un camino mejor usando RUST y mejorando toda la estetica y que solo cuenta con efecto blur y algunas cosas adicionales... como crees tu en que campos podemos mejorarlo

---

## #4 · ChatGPT · 23/11/2026, 11:02:23 · gpt-6

Estoy bastante de acuerdo con tu planteamiento. De hecho, cambiaría algunas decisiones importantes de la arquitectura anterior.

**No deberíamos intentar reproducir MyDockFinder utilizando las mismas tecnologías ni sus mismas limitaciones. Deberíamos aprovechar lo que ha evolucionado el ecosistema de Windows y Rust para construir un Desktop Shell mucho más moderno.**

Y hay una oportunidad interesante: MyDockFinder tiene una arquitectura que parece bastante centrada en módulos tradicionales, pero nosotros podemos diseñar desde el principio un motor gráfico independiente, un sistema de eventos y una arquitectura reactiva.

Mi propuesta sería priorizar tres objetivos\:

1. **Rendimiento\:** consumo mínimo de CPU y RAM, renderizado acelerado por GPU y animaciones fluidas.
2. **Estética\:** una interfaz superior a MyDockFinder, con blur de calidad, transparencias, materiales, profundidad y animaciones.
3. **Extensibilidad\:** comenzar con Dock, ventanas y barra superior, pero poder incorporar Dynamic Island, widgets y otros módulos sin reconstruir el núcleo.

### 1\. Qué cambiaría de la arquitectura que muestras

La imagen tiene una buena separación entre aplicación, módulos, librerías y APIs del sistema. Mantendría esa organización conceptual, pero cambiaría varias decisiones.

| Componente actual | Mi propuesta |
|--------|--------|
| C++ nativo | Rust como lenguaje principal |
| WinUI para renderizado | Motor gráfico independiente |
| Direct3D 11 | Evaluar Direct3D 12 y wgpu |
| LevelDB | SQLite o redb, según necesidades |
| pugixml / cJSON | Serde + JSON |
| OpenHardwareMonitor | Hardware monitoring mediante APIs específicas |
| Win32 / WinRT | Windows API mediante crates de Rust |
| Steam SDK | Adaptador independiente, no dependencia del núcleo |

La diferencia más importante es que no quiero que nuestra aplicación dependa de WinUI para dibujar el Dock.

WinUI puede ser útil para configurar la aplicación, pero el Dock debería tener su propio motor gráfico.

---

### 2\. ¿Rust puede superar a C++ en este proyecto?

(Sí, lo utilizaría como primera opción)

**Rust**

Lenguaje principal propuesto

Seguridad de memoria, concurrencia, abstracciones de coste reducido y control de recursos.

No obstante, quiero aclarar algo: Rust no produce automáticamente un programa más rápido que C++. Ambos pueden alcanzar un rendimiento prácticamente equivalente.

La ventaja de Rust está en cómo podemos construir y mantener el sistema\:

- Evitar numerosos errores de memoria.
- Facilitar la concurrencia segura.
- Crear subsistemas independientes.
- Gestionar recursos gráficos con ciclos de vida más controlados.
- Reducir errores difíciles de reproducir en un programa que permanece abierto durante horas.

Para un Desktop Shell que controla ventanas, monitores, eventos y renderizado continuamente, estas ventajas son importantes.

#### 2\. El stack gráfico: aquí está la decisión más importante

No elegiría simplemente Direct3D 12 porque tenga un número mayor que Direct3D 11.

Para nuestro caso tenemos tres alternativas\:

**Opción A — Direct3D 11** (Muy buena base)

Maduro, ampliamente documentado, compatible con DirectComposition y suficiente para un Dock de alta calidad.

---

**Opción B — Direct3D 12** (Mayor control)

Más control sobre recursos y sincronización de GPU, pero también más complejidad. No garantiza una interfaz más rápida.

---

**Opción C — wgpu** (Muy interesante)

API gráfica moderna desde Rust, con backend Direct3D 12 en Windows. Abstrae buena parte de la complejidad gráfica.

Mi elección sería estudiar seriamente **wgpu + Windows Composition**, sin descartar Direct3D nativo.

¿Por qué?

- wgpu permite desarrollar shaders y pipelines gráficos sin acoplar toda nuestra lógica a una API concreta.
- Puede utilizar Direct3D 12 como backend en Windows.
- Nos permite diseñar un motor gráfico organizado y preparado para evolucionar.
- Windows Composition puede encargarse de la composición de superficies y determinadas animaciones del escritorio.

La documentación de wgpu confirma su backend Direct3D 12 y Microsoft documenta la interoperabilidad entre Composition y superficies DirectX.[1][2]

Una advertencia: wgpu no sustituye a Win32 ni a las APIs de composición de Windows. Tendremos que conectar ambos mundos.

##### Mi arquitectura gráfica ideal

```text
           RUST APPLICATION
                  │
           GRAPHICS ENGINE
                  │
       ┌──────────┴──────────┐
       │                     │
   Scene Graph          Animation Engine
       │                     │
       └──────────┬──────────┘
                  │
              WGPU
                  │
             DX12 BACKEND
                  │
          GPU / SHADERS
                  │
       WINDOWS COMPOSITION
                  │
                 DWM
```

Esta arquitectura es una propuesta de diseño, no una obligación de que todos los píxeles pasen por wgpu. Algunas superficies podrían componerse directamente mediante APIs de Windows.

---

### 3\. Los campos donde realmente podemos mejorar MyDockFinder

Aquí es donde pondría nuestro esfuerzo. No quiero que la mejora sea únicamente visual.

#### A. Motor de renderizado

(Prioridad máxima)

MyDockFinder ya tiene aceleración GPU, pero podemos diseñar un motor mucho más organizado.

Implementaría\:

- Scene Graph retenido.
- Renderizado por lotes.
- Texture atlas para iconos.
- Caché inteligente de texturas.
- Actualización selectiva de elementos.
- Renderizado condicionado por cambios.
- Gestión de recursos GPU.
- Escalado independiente por monitor.

**Objetivo\:** que el Dock no tenga que reconstruir y dibujar toda su interfaz porque un único icono haya cambiado.

#### B. Motor de animaciones

(Prioridad máxima)

Esta es una de las oportunidades más importantes.

Desarrollaría un motor propio con\:

- Spring Physics.
- Bézier curves.
- Interpolación avanzada.
- Animaciones encadenadas.
- Animaciones basadas en gestos.
- Animaciones independientes del framerate.
- Transiciones con interrupción y reversión.

Por ejemplo, cuando el usuario mueve el cursor por el Dock, los iconos no deberían simplemente cambiar de tamaño.

Podemos calcular la distancia entre el cursor y cada icono y aplicar una función de influencia para conseguir una magnificación continua.

También podemos combinar esa función con desplazamiento lateral de los iconos vecinos.

#### C. Blur Engine y materiales

(Prioridad máxima)

Aquí quiero evitar un error: no necesitamos capturar toda la pantalla constantemente para conseguir un efecto visual excelente.

Diseñaría varios materiales\:

**Frosted Glass**

Desenfoque y transparencia.

**Liquid Glass**

Refracción y distorsión.

**Dark Glass**

Material oscuro y profundidad.

**Light Glass**

Material claro y luminoso.

Implementaría dos niveles\:

1. Composición y backdrop nativos de Windows cuando sean apropiados.
2. Shaders propios para materiales y efectos personalizados.

No confundiría el desenfoque del fondo con el desenfoque de nuestros propios elementos: son problemas gráficos diferentes.

#### D. Windows Manager

Aquí podemos mejorar mucho la experiencia.

- Detección de ventanas mediante eventos.
- Agrupación inteligente por aplicación.
- Previsualización de ventanas.
- Restauración rápida.
- Seguimiento de minimización.
- Indicadores de aplicaciones abiertas.
- Gestión de múltiples escritorios virtuales.

La clave será un sistema reactivo basado en eventos, no un bucle que consulte continuamente todo el sistema.

#### E. Gestión de recursos

Este apartado es fundamental para que nuestro programa pueda permanecer abierto todo el día.

Diseñaría\:

- Un sistema centralizado de gestión de texturas.
- Caché LRU para iconos y recursos.
- Liberación de recursos cuando un monitor desaparezca.
- Detección de suspensión y reanudación.
- Recuperación ante pérdida del dispositivo GPU.
- Frecuencia de renderizado adaptativa.
- Pausa de animaciones cuando no sean necesarias.

Por ejemplo, si el Dock está oculto y no tiene ninguna animación activa, no tiene sentido mantener un ciclo de renderizado constante a 144 FPS.

---

### 4\. El stack tecnológico definitivo que propondría

Después de comparar las alternativas, esta sería mi primera propuesta\:

### Desktop Shell — Proposed Stack

**Lenguaje principal** (Rust)

**Rust stable**

Núcleo, servicios, módulos y concurrencia.

---

**Gráficos**

- wgpu — abstracción de GPU y pipelines.
- WGSL — shaders principales.
- HLSL — opcional para integraciones específicas de DirectX.
- Direct3D 12 — backend gráfico.
- DirectComposition / Windows Composition — composición nativa.
- DirectWrite — tipografía.
  
  ---
  
  **Integración con Windows**
- `windows` / `windows-sys` — APIs Win32, COM y WinRT.
- Windows Shell — aplicaciones, iconos y metadatos.
- DWM — composición y atributos de ventanas.
- WMI — información del sistema.
  
  ---
  
  **Interfaz**
- Motor visual propio para Dock y componentes flotantes.
- WinUI 3 o Slint para configuración (decisión pendiente).
- Sistema propio de animaciones.
  
  ---
  
  **Persistencia y comunicación**
- SQLite — configuración y preferencias.
- Serde — serialización.
- Tokio — tareas asíncronas cuando sean necesarias.
- Crossbeam / canales — comunicación entre subsistemas.
- IPC — comunicación con futuros procesos independientes.
  
  ---
  
  **Herramientas**
- Cargo workspace.
- Tracing — logging y diagnóstico.
- Criterion — benchmarks.
- Tracy — profiling.
- Windows Performance Toolkit — diagnóstico del sistema.

Microsoft mantiene actualmente el proyecto `windows-rs`, que proporciona bindings de Rust para Win32, COM y WinRT. Incluso está desarrollando crates específicos para ventanas, composición, dibujo y animaciones. No tenemos que construir todos esos puentes desde cero.[3][4][5]

Documentación para comenzar\:

- [Windows-rs](https://github.com/microsoft/windows-rs)
- [wgpu](https://wgpu.rs/)
- [Documentación wgpu](https://docs.rs/wgpu/latest/wgpu/)
- [Vello — motor gráfico 2D en Rust](https://github.com/linebender/vello)
- [Xilem — framework de interfaz en Rust](https://github.com/linebender/xilem)

Una observación: investigaría Vello como posible referencia para nuestro sistema de dibujo 2D, pero no lo incorporaría automáticamente. Primero probaría su rendimiento y compatibilidad con las ventanas transparentes que necesitamos.

### 5\. Cómo organizaría los subsistemas

Quiero que el núcleo sea pequeño y que los módulos puedan evolucionar independientemente.

**RUST CORE**

Lifecycle · Event Bus · Config · Resource Manager

**WINDOWS PLATFORM ADAPTER**

Win32 · COM · DWM · Shell · WMI

Inicialmente mantendría todo en un proceso principal, con hilos y tareas independientes. No introduciría microservicios ni varios ejecutables innecesarios. Separaría procesos únicamente cuando exista una razón real de aislamiento, recuperación o permisos.

### 6\. ¿Qué construiría primero?

No intentaría implementar todas las funcionalidades de MyDockFinder desde el primer lanzamiento.

Nuestro primer producto debería ser pequeño, pero visualmente excelente.

#### Roadmap — Primera versión

1. **Fase 1 — Graphics Foundation**
   
   (Prioridad máxima)
   
   - Ventana transparente nativa.
   - Motor GPU.
   - Blur y materiales.
   - Escalado DPI.
   - Múltiples monitores.
2. **Fase 2 — Dock Engine**
   
   - Iconos de aplicaciones.
   - Magnificación.
   - Animaciones spring.
   - Aplicaciones abiertas.
   - Lanzamiento de aplicaciones.
3. **Fase 3 — Window Manager**
   
   - Detección de ventanas.
   - Agrupación.
   - Previews.
   - Minimización y restauración.
4. **Fase 4 — Settings**
   
   - Personalización visual.
   - Posición y tamaño.
   - Temas.
   - Configuración de monitores.
5. **Fase 5 — Primera versión pública**
   
   - Instalador.
   - Inicio automático.
   - Recuperación de errores.
   - Optimización y benchmarks.

---

**Después de la primera versión**

- Menu Bar.
- Dynamic Island.
- Launchpad.
- Widgets.
- Sistema de plugins.

### 7\. Mi recomendación final

Hay cuatro decisiones que considero especialmente importantes\:

| Área | Decisión |
|--------|--------|
| Lenguaje | Rust |
| Gráficos | wgpu + integración nativa Windows |
| Composición | Windows Composition / DirectComposition |
| Arquitectura | Modular, reactiva y orientada a eventos |

Y hay tres cosas que evitaría\:

- No utilizaría Electron ni Chromium para el Dock.
- No renderizaría continuamente cuando no haya cambios visuales.
- No capturaría el escritorio completo constantemente para simular transparencia.

**Tampoco cambiaría Direct3D 11 por Direct3D 12 únicamente buscando FPS.** Hay que medir el resultado real. Para un Dock, reducir el trabajo innecesario, las copias de texturas y los despertares de CPU puede aportar mucho más que cambiar de API gráfica.

---

#### 8\. Una última decisión antes de diseñar la arquitectura definitiva

Hay algo que quiero definir porque cambiará bastante nuestro diseño gráfico.

**1\. ¿Qué motor gráfico prefieres investigar primero?**

wgpu + Direct3D 12 (mi recomendación inicial).

Direct3D 12 nativo desde Rust.

Direct3D 11 + Windows Composition.

Arquitectura híbrida y benchmarks antes de elegir.

---

**2\. ¿Cómo queremos construir la interfaz?**

Motor gráfico propio para Dock y ventanas; UI nativa para configuración.

Todo en Rust, incluyendo configuración y componentes visuales.

WinUI 3 para configuración y motor gráfico propio para Dock.

---

**3\. ¿Qué compatibilidad buscamos?**

Windows 11 principalmente, con compatibilidad Windows 10.

Windows 10 y 11 desde el principio.

Exclusivamente Windows 11 para aprovechar las APIs modernas.

[Definir stack definitivo]

Mi objetivo sería que tengamos una primera versión que se sienta como una aplicación nativa de macOS, pero que aproveche Windows de verdad, sin cargar un navegador, sin animaciones artificiales y sin sacrificar rendimiento por estética.

**Fuentes:**

1. [wgpu_hal - Rust](https://wgpu.rs/doc/wgpu_hal/index.html) (wgpu.rs)
2. [Composition native interoperation for WinUI and Windows App SDK - Windows apps | Microsoft Learn](https://learn.microsoft.com/en-us/windows/apps/develop/composition/composition-native-interop) (learn.microsoft.com)
3. [GitHub - microsoft/windows-rs: Rust for Windows · GitHub](https://github.com/microsoft/windows-rs/) (github.com)
4. [windows-rs/docs/crates/windows.md at master · microsoft/windows-rs · GitHub](https://github.com/microsoft/windows-rs/blob/master/docs/crates/windows.md) (github.com)
5. [Rust for Windows – July 2026 · Issue #4769 · microsoft/windows-rs · GitHub](https://github.com/microsoft/windows-rs/issues/4769) (github.com)

---

## #5 · Usuario · 23/11/2026, 11:09:47

Perfecto un muy buen avance ahora quiero que investigues todo lo que quedo pendiente para no dejar cabos sueltos, luego de ello hablame un poco del stack y de la arquitectura que crees que funcionara de maravilla y que la IA lo pueda entender sin trabajarse ya que es un trabajo delicado... aparte de ello hablame un poco de cual sera la forma de compilacion del programa ya que sabemos que usaremos RUST pero queda pendiente como lo vamos a compilar todo para subirlo, tambien si hay posibilidades de agregar React ya que tiene componentes webs muy bien avanzados con animaciones realmente buenas, no digo que usemos todo por que gran parte lo podemos cubrir pero hay algunas cosillas que serian muy buenas usarlas no lo crees?

---

## #6 · ChatGPT · 23/11/2026, 11:09:49 · gpt-6

Perfecto. Ahora sí estamos entrando en una etapa importante: **cerrar las decisiones tecnológicas antes de comenzar el desarrollo**.

Hay tres temas que debemos resolver correctamente:

1. Qué tecnologías modernas podemos aprovechar y cuáles quedaron pendientes.
2. Cómo organizar el proyecto para que tanto nosotros como los agentes de IA podamos comprenderlo y modificarlo sin romper otros subsistemas.
3. Cómo compilar, empaquetar, distribuir y actualizar una aplicación Rust nativa para Windows.

También quiero abordar algo que me parece muy interesante de tu propuesta: utilizar React selectivamente. Creo que sí podemos aprovechar su ecosistema de animaciones y componentes, pero debemos hacerlo sin convertir nuestro Desktop Shell en una aplicación web disfrazada.

Voy a separar las tecnologías verificables de mis decisiones arquitectónicas propuestas.

### 1. Investigación adicional: tecnologías que quedaron pendientes

He encontrado una evolución importante del ecosistema de Rust para Windows que cambia parte de mi recomendación anterior.

#### 1.1. Microsoft está construyendo una pila nativa de Windows para Rust

Hallazgo importante — noviembre de 2026

El repositorio oficial windows-rs ha evolucionado bastante.

No se limita a proporcionar bindings de Win32. Actualmente documenta una familia de crates específicos para desarrollar aplicaciones nativas:

| Crate | Función |
|---|---|
| `windows-window` | Ventanas y ciclo de mensajes. |
| `windows-composition` | Composición visual nativa. |
| `windows-canvas` | Dibujo 2D mediante Direct2D y DirectWrite. |
| `windows-text` | Renderizado y disposición de texto. |
| `windows-animation` | Animaciones nativas. |
| `windows-webview` | Integración con WebView2. |
| `windows-reactor` | Framework declarativo basado en WinUI 3. |
| `windows-reactor-setup` | Preparación del runtime de Windows App SDK. |

La documentación y las publicaciones del proyecto muestran que estas bibliotecas han empezado a ofrecer una pila bastante más completa para aplicaciones nativas escritas en Rust.[1][2][3]

Esto es importante porque podríamos evitar desarrollar desde cero funcionalidades que Microsoft ya está exponiendo mediante APIs de Rust.

Documentación:

- [Repositorio oficial](https://github.com/microsoft/windows-rs)
- [Catálogo de crates](https://github.com/microsoft/windows-rs/tree/master/docs/crates)
- [Windows Composition](https://github.com/microsoft/windows-rs/blob/master/docs/crates/windows-composition.md)
- [Windows Canvas](https://github.com/microsoft/windows-rs/blob/master/docs/crates/windows-canvas.md)

**Mi recomendación:** estudiar primero estos crates antes de incorporar dependencias externas. Son especialmente interesantes porque están diseñados alrededor de las APIs nativas de Windows.

Eso sí: al ser una generación relativamente nueva de bibliotecas, fijaría versiones y realizaría pruebas de estabilidad antes de convertirlas en dependencias fundamentales.

#### 1.2. Una corrección importante sobre wgpu y DirectComposition

Quiero ajustar una recomendación anterior.

Decir que podemos conectar directamente wgpu, Direct3D 12 y Windows Composition como si fueran tres piezas intercambiables sería simplificar demasiado el problema.

Microsoft explica que las superficies de Composition se respaldan mediante texturas DirectX y que la aplicación debe proporcionar el dispositivo gráfico correspondiente. También establece reglas concretas para actualizar las superficies y recuperar dispositivos perdidos.[4]

Por tanto:

- wgpu nos proporciona un motor gráfico moderno.
- Direct3D 12 nos proporciona acceso de bajo nivel a la GPU.
- Windows Composition nos proporciona un árbol visual retenido y su composición nativa.
- Necesitamos resolver explícitamente la interoperabilidad entre los recursos gráficos.

No asumiría que una superficie de presentación normal de wgpu se puede insertar directamente en un árbol de Composition sin trabajo adicional.

##### La alternativa que ahora me parece más interesante

Windows Native Graphics Stack

**Rust Graphics Runtime**
Scene Graph · Animation · Resource Manager

**Windows Composition**
Árbol visual, superficies y animaciones retenidas.

**Windows Canvas**
Dibujo 2D, geometrías y texto.

**Direct3D**
Shaders y efectos gráficos especializados.

**wgpu Experimental**
Renderizado GPU independiente y pruebas de interoperabilidad.

**DWM / Windows Desktop**

Esto es lo que probaría antes de decidir definitivamente entre wgpu y Direct3D nativo.

Mi nueva postura: **Windows Composition + Windows Canvas como primera ruta de integración nativa, y wgpu como candidato para el motor gráfico personalizado.**

No introduciría dos motores gráficos completos si no existe una ventaja demostrable.

#### 1.3. ¿Qué sabemos realmente de MyDockFinder?

Volví a contrastar la ficha de Steam y sus publicaciones.

![MyDockFinder 1.19.1](files/place-MyDockFinder-1-19-1.jpg)

**MyDockFinder 1.19.1**

Publicación oficial del 8 de noviembre de 2026

[Historial de actualizaciones](https://steamcommunity.com/app/1787090/announcements/)

Su actualización confirma algo importante: el efecto Liquid Glass experimental mantiene capturas del escritorio en segundo plano y puede aumentar el uso de GPU, hasta el punto de que el desarrollador recomienda desactivarlo mientras se juega. También menciona cambios en SSE y geometrías Bezier.[5]

La ficha comercial confirma WinUI, renderizado GPU, DirectX 11, Windows 10 1809 o superior y sus dependencias de.NET Framework 4.8 y Visual C++ 2019.[1]

Pero hay que separar lo que conocemos de lo que no:

| Elemento de la arquitectura que investigamos | Estado |
|---|---|
| WinUI y GPU rendering | Confirmado |
| DirectX 11 | Confirmado |
| HLSL para determinadas sombras | Documentado |
| SSE y optimizaciones gráficas | Documentado |
| LevelDB como caché | No verificado |
| pugixml / cJSON | No verificado |
| OpenHardwareMonitor | No verificado |
| Arquitectura exacta de procesos | No verificada |
| Lenguaje de todo el código | No verificado |

Esos últimos elementos aparecían en el diagrama que estamos utilizando como referencia, pero no tenemos evidencia suficiente para atribuirlos al programa original.

Tampoco he podido verificar el repositorio original de código abierto ni su licencia histórica. No debemos diseñar nuestra aplicación suponiendo que tenemos acceso a ese código.

---

### 2. React: sí, pero con una arquitectura híbrida

Aquí estoy de acuerdo contigo.

React tiene un ecosistema enorme de componentes, animaciones, gráficos, interfaces y herramientas de diseño. Sería desperdiciar esas posibilidades por querer escribir absolutamente todo en Rust.

Pero hay que comprender una diferencia:

**Una animación web y una animación de escritorio nativa no son necesariamente lo mismo.**

React puede producir animaciones excelentes, pero su renderizado ocurre dentro de WebView2. El Dock nativo tiene que integrarse con las ventanas, el escritorio, la GPU y los eventos de Windows.

Por eso no utilizaría React para absolutamente todo.

#### 2.1. La arquitectura híbrida que propongo

Hybrid Desktop Architecture

**RUST — NATIVE CORE**
System APIs · Graphics · Windows · Events · IPC

Nativo
**Dock Renderer**
Rust + Composition + GPU

Nativo
**Dynamic UI**
Notificaciones y overlays.

Nativo
**Window Manager**
Win32 y eventos del sistema.

Nativo
**Animation Runtime**
Física y animaciones centrales.

IPC / Typed Commands / Events

![File:React-icon.svg - Wikimedia Commons](files/picture-File-React-icon-svg---Wikimedia-.jpg)

**WEB UI — React + TypeScript**

**Settings**
Configuración visual.

**Theme Editor**
Diseño de temas.

**Plugin Center**
Extensiones.

**Advanced Widgets**
Componentes complejos.

WebView2 como anfitrión del frontend.

**WINDOWS WEBVIEW2 RUNTIME**
Chromium integrado en Windows.

#### 2.2. ¿Dónde utilizaría React?

| Componente | Tecnología |
|---|---|
| Dock principal | Rust nativo |
| Magnificación | Rust + motor gráfico |
| Blur | Windows Composition / shaders |
| Previews de ventanas | Nativo |
| Dynamic Island | Nativo para sus interacciones principales |
| Panel de configuración | React |
| Editor de temas | React |
| Editor de widgets | React |
| Centro de plugins | React |
| Explorador de personalización | React |
| Animaciones de paneles y configuraciones | React + Motion |

Así aprovechamos dos mundos.

Para las animaciones web, investigaría especialmente:

![Motion](files/place-Motion.jpg)

**Motion**

Animaciones declarativas, transiciones, gestos, layout animations y spring physics.

[Documentación](https://motion.dev/)

---

![GSAP](files/place-GSAP.jpg)

**GSAP**

Secuencias complejas, timelines, transiciones y control preciso.

[Documentación](https://gsap.com/)

---

![Lottie](files/place-Lottie.jpg)

**Lottie**

Animaciones vectoriales exportadas desde herramientas de diseño.

[Documentación](https://airbnb.io/lottie/)

Mi primera elección sería Motion para el panel de configuración y GSAP cuando necesitemos secuencias más elaboradas.

No pondría ambas librerías en cada componente. Mantendría una selección pequeña.

#### 2.3. ¿Cómo conectamos React con Rust?

Tenemos una opción bastante interesante: WebView2.

Microsoft documenta el modelo de aplicación híbrida: un host nativo controla WebView2 y la interfaz web puede comunicarse con las APIs nativas mediante mensajería.[6][7]

Además, el propio proyecto `windows-rs` ya documenta un crate `windows-webview` que permite alojar WebView2 desde Rust.[1][7]

Por ejemplo, imaginemos que el usuario cambia el tamaño del Dock desde React:

```text
React Settings
      │
      │ setDockSize(72)
      ▼
WebView2 Message Bridge
      │
      ▼
Rust Command Handler
      │
      ▼
Configuration Service
      │
      ▼
Dock Renderer
      │
      ▼
Native Windows Composition
```

El mensaje debería validarse, convertirse en un comando tipado y pasar por el servicio de configuración.

No permitiría que React ejecute comandos arbitrarios del sistema.

**Y algo fundamental:** React nunca debería ser responsable de mantener el estado real del Dock. Rust sería la única fuente de verdad.

### 3. ¿Tauri o WebView2 directamente?

Esta es otra decisión que merece atención.

Podemos incorporar React de distintas maneras:

| Alternativa | Ventaja | Desventaja |
|---|---|---|
| Tauri 2 | Backend Rust, frontend web y herramientas integradas. | Añade una arquitectura de aplicación que no necesitamos para todo el Shell. |
| WebView2 directo | Control total del host nativo. | Hay que desarrollar nuestro puente de comunicación. |
| Electron | Ecosistema web completo. | Mayor consumo y runtime propio. |
| React + motor nativo independiente | Separación de responsabilidades. | Requiere diseñar bien la integración. |

Mi elección WebView2 directamente desde Rust para los paneles que realmente necesiten React.

Tauri es una alternativa válida y utiliza Rust con un WebView del sistema operativo, pero no lo elegiría como arquitectura principal. Nuestro programa tiene requisitos especiales: múltiples ventanas flotantes, integración profunda con el escritorio y composición gráfica nativa.[8][7]

##### ¿Qué pasa con el consumo de recursos?

WebView2 utiliza Chromium, por lo que debemos tratarlo como un subsistema relativamente costoso.

Una buena estrategia:

- No iniciar WebView2 al arrancar el Dock.
- Abrir el panel React solamente cuando el usuario lo solicite.
- Mantenerlo vivo mientras el panel esté abierto.
- Descargarlo o cerrarlo después de un periodo de inactividad.
- No utilizarlo para animaciones permanentes del escritorio.
- Evitar múltiples instancias de WebView2 innecesarias.

Además, el runtime Evergreen se comparte con otras aplicaciones y se actualiza automáticamente. Microsoft lo recomienda para la mayoría de los casos. La alternativa Fixed Version puede añadir más de 250 MB al paquete.[9][7]

Esto nos lleva a otra decisión: React será una capacidad adicional, no un requisito para que el Dock funcione.

---

### 4. Arquitectura definitiva: preparada para humanos y agentes de IA

Este punto me parece incluso más importante que elegir entre wgpu y Direct3D.

Cuando desarrollamos con agentes de IA, uno de los mayores problemas es que terminan modificando código de subsistemas que no comprenden, duplicando lógica o creando dependencias circulares.

Necesitamos una arquitectura que sea fácil de explicar, investigar, probar y modificar.

Mi recomendación es utilizar una combinación de:

- Modular Monolith.
- Clean Architecture en los módulos importantes.
- Event-Driven Architecture.
- Hexagonal Architecture para la integración con Windows.
- Contratos explícitos entre módulos.

No empezaría con microservicios.

#### 4.1. Organización del repositorio

Esta sería mi estructura:

```text
desktop-shell/
│
├── apps/
│   ├── shell-app/
│   ├── settings-app/
│   └── diagnostics-app/
│
├── crates/
│   │
│   ├── foundation/
│   │   ├── core/
│   │   ├── events/
│   │   ├── messaging/
│   │   ├── config/
│   │   └── logging/
│   │
│   ├── platform/
│   │   ├── windows-api/
│   │   ├── window-host/
│   │   ├── composition/
│   │   ├── shell-integration/
│   │   ├── display/
│   │   └── system-monitor/
│   │
│   ├── graphics/
│   │   ├── renderer/
│   │   ├── scene/
│   │   ├── animation/
│   │   ├── materials/
│   │   ├── shaders/
│   │   └── resources/
│   │
│   ├── features/
│   │   ├── dock/
│   │   ├── window-manager/
│   │   ├── menu-bar/
│   │   ├── dynamic-island/
│   │   ├── widgets/
│   │   └── launchpad/
│   │
│   └── services/
│       ├── persistence/
│       ├── application-discovery/
│       ├── theme-service/
│       └── plugin-runtime/
│
├── frontend/
│   ├── settings/
│   ├── theme-editor/
│   ├── plugin-center/
│   └── shared-ui/
│
├── assets/
├── installers/
├── tools/
├── tests/
│
├── Cargo.toml
├── Cargo.lock
├── rust-toolchain.toml
├── rustfmt.toml
├── .cargo/
└── docs/
```

La ventaja es que cada carpeta tiene una responsabilidad concreta.

#### 4.2. Las reglas que evitarán que la IA rompa el proyecto

Quiero que definamos unas reglas arquitectónicas obligatorias.

Architecture Rules

**Un único propietario del estado.** Rust mantiene el estado real de la aplicación.
**Sin dependencias circulares.** Los módulos no pueden importarse mutuamente de forma arbitraria.
**Contratos explícitos.** Cada módulo define sus comandos, eventos, modelos y errores.
**Windows aislado.** Las llamadas Win32 y COM pertenecen a los adaptadores de plataforma.
**Gráficos aislados.** Las funcionalidades no acceden directamente al dispositivo GPU.
**Sin lógica duplicada.** Una funcionalidad debe tener un propietario claro.
**Pruebas obligatorias.** Las modificaciones deben incluir pruebas relevantes.
**Versionado de contratos.** Los mensajes entre React y Rust deben tener esquemas definidos.

#### 4.3. ¿Cómo hacemos que la IA comprenda el proyecto?

No confiaría únicamente en un archivo README enorme.

Crearía documentación estructurada:

```text
docs/
│
├── architecture/
│   ├── SYSTEM_OVERVIEW.md
│   ├── MODULE_BOUNDARIES.md
│   ├── DEPENDENCY_RULES.md
│   ├── EVENT_SYSTEM.md
│   ├── GRAPHICS_PIPELINE.md
│   └── WINDOWS_INTEGRATION.md
│
├── modules/
│   ├── DOCK.md
│   ├── WINDOW_MANAGER.md
│   ├── GRAPHICS.md
│   ├── ANIMATION.md
│   └── SETTINGS.md
│
├── decisions/
│   ├── ADR-001-RUST.md
│   ├── ADR-002-GRAPHICS.md
│   ├── ADR-003-REACT.md
│   └── ADR-004-PROCESS-MODEL.md
│
├── development/
│   ├── BUILD.md
│   ├── TESTING.md
│   ├── DEBUGGING.md
│   └── CONTRIBUTING.md
│
└── AI/
    ├── PROJECT_CONTEXT.md
    ├── CODING_RULES.md
    ├── MODULE_GUIDELINES.md
    └── TASK_PROTOCOL.md
```

##### El detalle que marcará la diferencia

Cada crate debe tener un pequeño contrato.

Por ejemplo:

```text
dock/
├── README.md
├── ARCHITECTURE.md
├── API.md
├── src/
├── tests/
└── examples/
```

Su `ARCHITECTURE.md` debe explicar:

- Qué hace el módulo.
- Qué no hace.
- Qué módulos puede utilizar.
- Qué módulos no puede utilizar.
- Qué eventos consume.
- Qué eventos publica.
- Cómo se prueba.
- Qué invariantes debe respetar.

Así, cuando un agente trabaje sobre `dock`, no necesitará comprender todo el proyecto.

**Mi recomendación adicional:** utilizar ADR (Architecture Decision Records). Cada decisión importante debe registrar qué elegimos, qué alternativas descartamos y por qué. Si dentro de tres meses cambiamos wgpu por otra solución, tendremos el razonamiento original documentado.

---

### 5. Compilación: cómo convertiremos todo en un programa instalable

Ahora vamos a una parte muy importante.

Rust no requiere un runtime como.NET para ejecutar el código compilado. Cargo administra la compilación, las dependencias y los perfiles.

Pero nuestro programa no será exclusivamente Rust: también tendrá recursos gráficos, shaders, frontend React, fuentes, iconos y posiblemente dependencias nativas de Windows.

Por eso necesitamos un pipeline de compilación completo.

#### 5.1. Herramientas de compilación

![Cargo](files/place-Cargo.jpg)

**Cargo**

Compilación, dependencias y workspace.

---

![rustc + LLVM](files/place-rustc-LLVM.jpg)

**rustc + LLVM**

Compilador y optimización del código.

---

![MSVC Linker](files/place-MSVC-Linker.jpg)

**MSVC Linker**

Enlazado de los ejecutables Windows.

---

![Bun + Vite](files/place-Bun-Vite.jpg)

**Bun + Vite**

Instalación de dependencias y compilación de React.

El target principal que elegiría es:

**`x86_64-pc-windows-msvc`**
Windows de 64 bits · ABI MSVC

Rust documenta este target como compatible oficialmente con las herramientas de Windows y recomienda utilizar Visual Studio Build Tools y un Windows SDK reciente. También existe el target ARM64 para una futura versión.[4][10]

#### 5.2. ¿Dónde compilaremos?

Hay tres posibilidades:

| Entorno | Recomendación |
|---|---|
| Windows 11 + Visual Studio Build Tools | Principal |
| GitHub Actions con runner Windows | Automatización |
| Linux / PikaOS | Desarrollo y pruebas parciales; no sería nuestro entorno principal de compilación MSVC. |

La compilación cruzada hacia MSVC desde Linux no está soportada oficialmente como flujo normal. Podemos desarrollar parte del código en Linux, pero para obtener nuestros binarios Windows con MSVC utilizaría Windows o un runner Windows.[4][10]

#### 5.3. El pipeline de compilación

Este sería el proceso:

Release Pipeline

**Source Code**
Rust workspace + React + shaders + assets.

**Frontend Build**
Bun instala dependencias y Vite genera los archivos web.

**Resource Preparation**
Se incorporan shaders, iconos, fuentes y frontend.

**Rust Compilation**
Cargo + rustc + LLVM + MSVC Linker.

**Testing**
Tests, Clippy, validación de recursos y pruebas gráficas.

**Packaging**
Ejecutable, dependencias, instalador y desinstalador.

**Release**
Firma digital, publicación y actualización.

#### 5.4. Cómo compilaríamos realmente

Primero prepararíamos el entorno:

```powershell
rustup update stable

rustup target add x86_64-pc-windows-msvc

rustup component add rustfmt clippy

rustc --version
cargo --version
```

Necesitaríamos instalar Visual Studio Build Tools con:

- Desktop development with C++.
- MSVC x64/x86 build tools.
- Windows 10/11 SDK.
- Herramientas de enlace y compilación.

Después compilaríamos React:

```powershell
bun install --frozen-lockfile
bun run build
```

Y finalmente Rust:

```powershell
cargo check --workspace
cargo test --workspace
cargo clippy --workspace -- -D warnings

cargo build --workspace `
  --release `
  --target x86_64-pc-windows-msvc
```

El resultado principal será un ejecutable PE de Windows, junto con los recursos y dependencias que decidamos distribuir.

##### Configuración de Cargo para producción

Propondría comenzar con este perfil:

```toml
[profile.release]
opt-level = 3
lto = "thin"
codegen-units = 1
strip = "symbols"
debug = false
incremental = false
panic = "unwind"
```

¿Por qué estos valores?

| Parámetro | Objetivo |
|---|---|
| `opt-level = 3` | Optimización de rendimiento. |
| `lto = "thin"` | Optimización entre crates sin el coste máximo de LTO completo. |
| `codegen-units = 1` | Dar más oportunidades de optimización global. |
| `strip = "symbols"` | Reducir símbolos innecesarios del binario. |
| `panic = "unwind"` | Permitir estrategias de recuperación controlada ante ciertos pánicos. |

No aplicaría `panic = "abort"` inicialmente. Tampoco eliminaría todos los símbolos de diagnóstico de nuestros builds internos.

Mantendría una compilación de producción reproducible y otra de diagnóstico con símbolos PDB y trazas suficientes para investigar fallos.

Cargo permite configurar perfiles de compilación de esta manera, y documenta las diferencias entre `dev` y `release`.[11][2]

#### 5.5. ¿Cómo incorporamos React al ejecutable?

Hay dos estrategias.

**Opción A: frontend empaquetado dentro del ejecutable o sus recursos.**

```text
settings/
   ├── React source
   └── dist/
       ├── index.html
       ├── assets/
       └── styles/
```

Rust puede incorporar archivos mediante recursos embebidos o `include_bytes!`.

Ventajas:
- Distribución sencilla.
- No dependemos de un servidor externo.
- El frontend y el backend tienen versiones sincronizadas.

Desventajas:
- Si actualizamos React, debemos recompilar el paquete.
- Los recursos embebidos dificultan algunas actualizaciones independientes.

**Opción B: frontend distribuido como archivos locales.**

```text
DesktopShell/
├── DesktopShell.exe
├── resources/
│   └── web/
│       ├── index.html
│       ├── assets/
│       └── fonts/
└── shaders/
```

Ventajas:
- Más fácil de inspeccionar.
- Podemos actualizar determinados recursos por separado.
- No necesitamos reconstruir todo el ejecutable para modificar un tema o contenido web.

Mi elección sería la segunda para comenzar, con un manifiesto de versiones y verificación de integridad. Más adelante podríamos incorporar recursos embebidos para componentes críticos.

En ningún caso permitiría que el panel React cargue scripts remotos arbitrarios.

---

### 6. Cómo distribuiremos e instalaremos el programa

Compilar un `.exe` no es lo mismo que entregar una aplicación profesional.

Necesitamos pensar en:

- Instalación.
- Desinstalación.
- Inicio automático.
- Actualizaciones.
- Firma digital.
- Recuperación de errores.
- Migración de configuraciones.

##### ¿Qué instalador utilizaría?

![Inno Setup](files/place-Inno-Setup.jpg)

**Inno Setup**

Mi elección inicial

Instalador EXE, instalación por usuario, accesos directos, registro de inicio automático y desinstalador.

[Sitio oficial](https://jrsoftware.org/isinfo.php)

---

![WiX Toolset](files/place-WiX-Toolset.jpg)

**WiX Toolset**

Alternativa para crear paquetes MSI e instalaciones empresariales más elaboradas.

[Sitio oficial](https://wixtoolset.org/)

---

![MSIX](files/place-MSIX.jpg)

**MSIX**

Paquetización moderna de Windows, aunque debemos evaluar sus restricciones para integración con el Shell.

[Documentación](https://learn.microsoft.com/en-us/windows/msix/overview)

¿Por qué Inno Setup?

Porque para nuestra primera versión necesitamos controlar aspectos como:

- Instalación para el usuario actual.
- Inicio automático mediante mecanismos permitidos por Windows.
- Registro de protocolos y asociaciones si posteriormente hacen falta.
- Creación y eliminación de accesos directos.
- Limpieza de versiones anteriores.
- Desinstalación completa sin borrar configuraciones del usuario accidentalmente.

No utilizaría MSIX como primera opción sin probar antes las necesidades de integración del escritorio. La tecnología de empaquetado de Windows tiene distintos modelos y restricciones según el tipo de aplicación.[12]

#### 6.1. ¿Qué pasa con Steam?

Podemos distribuir el programa por dos vías:

![Valve's 'Steam Link' App Now Available on iOS - MacRumors](files/picture-Valve-s-Steam-Link-App-Now-Avail.jpg)

**Steam**
Steamworks, depots, builds y actualizaciones.

**Distribución propia**
Instalador EXE y actualizador independiente.

Mi recomendación sería que el programa no dependa de Steam para funcionar.

El Steam SDK debe ser un adaptador opcional, responsable de:

- Logros.
- Workshop, si incorporamos temas o extensiones compartidas.
- Información de Steam.
- Integración con Steamworks.

El núcleo debe arrancar y funcionar aunque Steam esté cerrado.

Para publicar en Steam, prepararíamos los builds y depots mediante SteamPipe. Así podremos mantener una distribución independiente y otra en Steam sin duplicar la lógica de la aplicación.

---

### 7. Arquitectura de compilación y distribución que utilizaría

Este sería el pipeline final:

Build & Distribution System

**Git Repository**
Rust · React · Shaders · Assets · Cargo.lock

**Bun / Vite**
Frontend build.

**Cargo / LLVM**
Rust build.

**Windows Release Artifacts**
EXE · DLL · Resources · PDB separado

**Inno Setup**
Instalador independiente.

**SteamPipe**
Build y depots de Steam.

También incorporaría GitHub Actions con runners Windows para automatizar:

1. Verificación del código.
2. Tests.
3. Compilación Release.
4. Generación del instalador.
5. Firma digital.
6. Publicación de artefactos.
7. Preparación de la publicación en Steam.

No necesitamos que cada agente tenga que saber ejecutar manualmente todo el pipeline. La IA debe poder ejecutar comandos estandarizados como `build`, `test`, `lint` y `package`.

---

### 8. Qué tecnologías adicionales investigaría para mejorar el producto

Hay otras áreas que no hemos cubierto suficientemente y que pueden aportar bastante valor.

| Área | Tecnología candidata | Motivo |
|---|---|---|
| Persistencia | SQLite + `rusqlite` o `sqlx` | Configuración, historial y preferencias. |
| Caché ligera | `moka` | Caché concurrente y expiración. |
| Serialización | `serde` | JSON, configuración y mensajes. |
| IPC | Named Pipes / canales tipados | Comunicación entre procesos. |
| Logging | `tracing` | Diagnóstico estructurado. |
| Métricas | `tracing` + métricas propias | CPU, memoria y tiempos de renderizado. |
| Hardware | WMI / APIs específicas | Temperaturas, GPU y CPU cuando estén disponibles. |
| Plugins | WebAssembly mediante Wasmtime, a futuro | Extensiones aisladas y controladas. |
| Actualizaciones | Actualizador propio firmado | Distribución independiente de Steam. |
| Assets | Atlas de texturas y caché GPU | Optimización de iconos y recursos. |

Dos decisiones adicionales:

**Persistencia:** comenzaría con SQLite. Es maduro, fácil de inspeccionar y suficiente para configuraciones, temas, preferencias y metadatos. No necesitamos LevelDB ni una base de datos compleja desde el principio.

**Plugins:** no permitiría que los plugins ejecuten código Rust arbitrario dentro del proceso principal. En el futuro investigaría WebAssembly para ofrecer extensiones con permisos limitados.

---

### 9. Cómo mediremos si realmente somos mejores

No quiero que el proyecto termine siendo visualmente precioso, pero consuma más recursos que MyDockFinder.

Definiría objetivos de rendimiento desde la primera versión.

Objetivos de ingeniería iniciales
Metas propuestas, no resultados medidos ni garantías.
| Indicador | Objetivo inicial |
|---|---:|
| FPS de animación | 60 FPS estables |
| Monitores de alta frecuencia | 120/144 Hz |
| CPU en reposo | Aproximarse a 0% |
| Renderizado inactivo | Sin bucle continuo innecesario |
| Inicio del núcleo | Menos de 2 segundos |
| Fugas de memoria | Ninguna sostenida |
| Recuperación GPU | Sin cerrar toda la aplicación |
| DPI | Escalado independiente por monitor |

---

**Pruebas obligatorias**
- Arranque automático.
- Suspensión y reanudación.
- Cambio de resolución.
- Conexión y desconexión de monitores.
- Cambio de GPU.
- Aplicaciones a pantalla completa.
- Recuperación después de perder el dispositivo gráfico.

Para tu PC con RTX 3080 y 32 GB de RAM, podemos probar los efectos gráficos sin estar limitados por una GPU modesta. Pero también necesitamos un perfil de pruebas con gráficos integrados o hardware de menor potencia.

---

### 10. Mi propuesta definitiva de stack

Después de toda esta investigación, esta sería mi arquitectura recomendada para comenzar.

Desktop Shell
Arquitectura recomendada
Rust-first · Native Windows · Hybrid UI

---

**CORE**

![Building a cross platform Rust CI/CD pipeline with GitHub Actions](files/place-Rust.jpg)

**Rust stable + Cargo Workspace**

Estado, módulos, concurrencia, eventos y servicios.

---

**GRAPHICS**
- Windows Composition
- Windows Canvas
- Direct3D / Direct2D
- HLSL y WGSL según el motor elegido
- wgpu como alternativa experimental
- DirectWrite

---

**WINDOWS INTEGRATION**
- windows-rs
- Win32 / COM / WinRT
- DWM
- Windows Shell
- Display APIs

---

**FRONTEND**

![React Logo, Interactive, JavaScript, Web Development, Library PNG](files/picture-React-Logo-Interactive-JavaScrip.jpg)

**React + TypeScript + Vite + Bun**

WebView2, Motion y GSAP para interfaces secundarias.

---

**DATA**
- SQLite
- Serde
- Tracing
- IPC tipado

---

**BUILD & RELEASE**
- rustc + LLVM + MSVC
- Cargo Release
- Bun Build
- Inno Setup
- GitHub Actions
- SteamPipe opcional

#### 11. Qué decisiones cerraría y cuáles dejaría pendientes

No quiero que confundamos tener una propuesta de stack con haber demostrado que todas las tecnologías funcionan perfectamente juntas.

| Decisión | Estado |
|---|---|
| Rust como lenguaje principal | Elegido |
| Cargo Workspace | Elegido |
| React + TypeScript | Elegido para UI secundaria |
| WebView2 | Elegido para React |
| SQLite | Elegido inicialmente |
| Windows Composition | Base nativa |
| wgpu vs. Direct3D nativo | PoC pendiente |
| Windows Canvas | Validar integración y madurez |
| WinUI / Slint / React para settings | Prototipo comparativo |
| IPC entre procesos | Diseño pendiente |
| Plugins WASM | Futuro |
| Steamworks | Opcional |

---

### 12. Mi recomendación: antes de programar, hagamos tres pruebas técnicas

En lugar de comenzar a crear cientos de archivos y que después descubramos que la integración gráfica no funciona como esperábamos, desarrollaría tres prototipos independientes.

**PoC 01 — Graphics**
Crítico

Una ventana nativa Rust con transparencia, blur, Composition, GPU y animaciones.

Debemos comprobar que podemos dibujar superficies y controlar sus actualizaciones sin utilizar un navegador.

---

**PoC 02 — Hybrid UI**
Crítico

Un host Rust + WebView2 + React + comunicación tipada.

Debemos comprobar que React puede modificar la configuración del Dock y recibir eventos del núcleo.

---

**PoC 03 — Build System**
Crítico

Un workspace Rust con frontend Bun, recursos, compilación MSVC e instalador.

Debemos comprobar que podemos generar un paquete instalable desde un único pipeline.

Una vez superadas esas pruebas, congelamos las decisiones arquitectónicas y comenzamos el desarrollo del producto.

#### 13. Una última recomendación sobre cómo trabajaremos con IA

Quiero añadir algo: no dejaría que un agente de IA tenga libertad para modificar cualquier parte del proyecto.

Establecería roles:

- **Architect:** controla las decisiones arquitectónicas y los contratos.
- **Graphics Engineer:** trabaja exclusivamente en renderizado, materiales y shaders.
- **Windows Engineer:** administra Win32, COM, DWM y ventanas.
- **Frontend Engineer:** desarrolla React y los paneles WebView2.
- **Integration Engineer:** conecta los módulos y ejecuta pruebas.
- **QA Engineer:** comprueba rendimiento, estabilidad y regresiones.

Cada agente recibe el contrato del módulo sobre el que trabaja. Los cambios que afecten a varios módulos pasan por revisión arquitectónica.

Esto es especialmente importante para un proyecto que tendrá interacción con el escritorio y el sistema operativo.

---

**Mi conclusión:** Rust + Windows Composition + React selectivo es una dirección mucho más interesante que intentar reproducir el stack original de MyDockFinder.

Pero haría una modificación a nuestra idea inicial: no apostaría todavía todo a wgpu + Direct3D 12. Primero demostraría qué combinación ofrece la mejor integración con Windows Composition. Es la decisión técnica con mayor riesgo de afectar el resto del proyecto.

Y conservaría una regla: **la aplicación debe funcionar perfectamente sin React, sin Steam y sin conexión a Internet.** Esas tres cosas deben ser complementos, nunca dependencias del núcleo.

Con esto tenemos una base tecnológica bastante sólida para comenzar a redactar el SDD y los ADR del proyecto.

**Fuentes:**

1. [GitHub - microsoft/windows-rs: Rust for Windows · GitHub](https://github.com/microsoft/windows-rs/) (github.com)
2. [Rust for Windows - August 2026 · Issue #4867 · microsoft/windows-rs · GitHub](https://github.com/microsoft/windows-rs/issues/4867) (github.com)
3. [Rust for Windows - November 2026 · Issue #5445 · microsoft/windows-rs · GitHub](https://github.com/microsoft/windows-rs/issues/5445) (github.com)
4. [*-pc-windows-msvc - The rustc book](https://doc.rust-lang.org/rustc/platform-support/windows-msvc.html) (doc.rust-lang.org)
5. [Steam Community :: MyDockFinder](https://steamcommunity.com/app/1787090/announcements/) (steamcommunity.com)
6. [Rust for Windows, and the windows crate | Microsoft Learn](https://learn.microsoft.com/en-us/windows/dev-environment/rust/rust-for-windows) (learn.microsoft.com)
7. [GitHub - microsoft/windows-rs: Rust for Windows · GitHub](https://github.com/microsoft/windows-rs?rev=a4f7b2cb7c63c6bb7fc77a2affe57145be1d8c4f) (github.com)
8. [Tauri Architecture | Tauri](https://v2.tauri.app/concept/architecture/) (v2.tauri.app)
9. [rust/src/doc/rustc/src/platform-support/windows-msvc.md at main · rust-lang/rust · GitHub](https://github.com/rust-lang/rust/blob/main/src/doc/rustc/src/platform-support/windows-msvc.md) (github.com)
10. [rust/INSTALL.md at main · rust-lang/rust · GitHub](https://github.com/rust-lang/rust/blob/main/INSTALL.md) (github.com)
11. [*-pc-windows-msvc - The rustc book](https://doc.rust-lang.org/beta/rustc/platform-support/windows-msvc.html) (doc.rust-lang.org)
12. [Packaging overview - Windows apps | Microsoft Learn](https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/packaging/) (learn.microsoft.com)

---

## #7 · Usuario · 23/11/2026, 11:19:02

Bueno verdaderamente un analisis imprecionante, agradezco tus servicios ahora tambien investiga los temas que quedaron pendientes y algo a tener en cuenta es que no queremos usar react para todo el frontend, simplemente usar ciertos componentes y efecto que ya conozco y no los quiero transformar a rust por que podria llevarnos tiempo... pero si hay alguna puente que ayude en esto entonces mucho mejor, por ejemplo usaria react para ciertas animaciones, componentes, no para todo una ventana de configuracion entre otros...

---

## #8 · ChatGPT · 23/11/2026, 11:19:06 · gpt-6

### 1. El descubrimiento que cambia nuestra arquitectura

He encontrado algo que mejora bastante nuestra propuesta anterior: **podemos integrar componentes web dentro de una aplicación nativa de Rust sin tener que convertir toda la interfaz en una aplicación web.**

Y hay una segunda novedad: el ecosistema oficial de Microsoft para Rust ya ofrece componentes específicos para composición, dibujo, ventanas y WebView2.

Esto permite plantear una arquitectura mucho más elegante:

- Rust controla el escritorio.
- Windows Composition controla la composición visual.
- Los componentes web se incorporan únicamente donde aporten valor.
- Las animaciones sencillas y permanentes se ejecutan nativamente.
- Las animaciones web complejas se ejecutan en su propio contexto.

#### 1.1. La pieza fundamental: WebView2 Composition Controller

Microsoft WebView2 tiene dos formas especialmente relevantes de alojar contenido:

1. `CoreWebView2Controller`: presenta el contenido dentro de una ventana host.
2. `CoreWebView2CompositionController`: permite integrar el contenido renderizado en una composición visual controlada por la aplicación.

La segunda opción es especialmente interesante para nuestro proyecto.

Microsoft documenta expresamente este modelo para aplicaciones que utilizan DirectComposition o Windows.UI.Composition.[1]

![시각적 계층 개요 - Windows apps | Microsoft Learn](files/picture-%EC%8B%9C%EA%B0%81%EC%A0%81-%EA%B3%84%EC%B8%B5-%EA%B0%9C%EC%9A%94---Windows-apps-Microso.jpg)

Podemos imaginarlo así:

```text
             RUST APPLICATION
                    │
             WINDOWS COMPOSITOR
                    │
             ROOT VISUAL TREE
                    │
          ┌─────────┴──────────┐
          │                    │
     NATIVE VISUALS       WEB CONTENT
          │                    │
     Rust / D2D           WebView2
          │                    │
     GPU / DWM             Chromium
                               │
                         React Components
                               │
                         Motion / GSAP
```

La diferencia respecto a una aplicación tradicional con Electron es que nuestro programa conserva el control de su ventana, su ciclo de vida y sus componentes nativos.

**Pero hay una precisión importante:** WebView2 Composition Controller no convierte React en un componente Rust. El navegador sigue siendo un subsistema independiente, con su propio ciclo de renderizado, memoria y gestión de entrada.

No podemos asumir que una animación web va a tener exactamente el mismo coste o sincronización que una animación nativa.

---

### 2. La arquitectura que realmente utilizaría para React

Quiero cambiar ligeramente nuestra propuesta anterior.

En lugar de tener una aplicación React de configuración completa, crearía un sistema llamado provisionalmente **Hybrid UI Bridge**.

Su objetivo sería permitir que cualquier módulo nativo pueda solicitar un componente web concreto cuando lo necesite.

Por ejemplo:

Hybrid UI Bridge

**Rust UI Host**
Window lifecycle · Input · Focus · Positioning

**Component Registry**
Registro y resolución de componentes visuales.

**Native Components**
Rust / Composition.

**Web Components**
React / WebView2.

**Typed UI Bridge**
Commands · Events · Properties · Lifecycle

La idea es que el núcleo no tenga que conocer React.

Solamente conoce un contrato:

```rust
pub trait UiComponentHost {
    fn mount(&mut self, component: ComponentId);
    fn update(&mut self, props: ComponentProps);
    fn unmount(&mut self);
}
```

Es una interfaz conceptual inicial, no una API definitiva. En la implementación real tendríamos que gestionar las operaciones asíncronas, el hilo UI y los identificadores de instancia.

#### 2.1. Ejemplo: Dynamic Island

Imaginemos que queremos implementar una isla dinámica con una animación espectacular.

No necesariamente tenemos que escribir toda su interfaz en Rust.

Podemos dividirla:

![Alcove — Dynamic Island for your Mac | TryMacApps](files/picture-Alcove-Dynamic-Island-for-your-M.jpg)

**Base nativa**
Posición, ventana, visibilidad, tamaño y entrada del usuario.

![Dynamic Island - Apple Music by Studio Frame on Dribbble](files/picture-Dynamic-Island---Apple-Music-by-.jpg)

**Contenido web opcional**
Visualizador, transiciones complejas y componentes especializados.

Por ejemplo:

```text
DynamicIslandController (Rust)
           │
           ├── Position
           ├── Visibility
           ├── Expansion
           ├── Input
           │
           └── Web Component
                    │
                    ├── MusicVisualizer
                    ├── ArtworkTransition
                    └── Complex Animation
```

Así, si WebView2 falla, el componente nativo todavía puede mostrar una isla simplificada.

#### 2.2. Qué componentes web conservaría

No convertiría toda la interfaz en React. Haría un catálogo de componentes reutilizables:

| Componente | Implementación |
|---|---|
| Spring transitions complejas | React + Motion |
| Visualizadores animados | React / Canvas / WebGL |
| Gráficos interactivos | React |
| Editor de temas | React |
| Efectos SVG sofisticados | React |
| Controles básicos | Rust / Composition |
| Magnificación del Dock | Rust |
| Blur de fondo | Windows Composition |
| Tooltips simples | Rust |
| Previsualización de ventanas | Rust |
| Menús contextuales | Rust |
| Transiciones de ventanas | Rust / Composition |

Hay una regla que considero fundamental: si una animación web se utiliza permanentemente y debe responder a cada movimiento del cursor, intentaría trasladar su lógica al motor nativo. React lo reservaría para experiencias visuales complejas cuyo coste adicional sea aceptable.

### 3. Una decisión adicional: no mezclar tres frameworks de interfaz

He investigado también las alternativas nativas de Rust y hay una que merece especial atención: `windows-reactor`.

Microsoft está desarrollando un framework declarativo de interfaz para Rust basado en WinUI 3.

Ofrece:
- Más de 60 controles generados.
- Componentes con estado.
- Gestión de múltiples ventanas.
- Layouts.
- Drag and drop.
- Accesibilidad.
- Integración con Windows Composition.
- Integración con WebView2.

[1][2]

Esto nos presenta tres alternativas:

| Tecnología | Función que le daría |
|---|---|
| `windows-composition` | Elementos visuales, overlays y animaciones del Dock. |
| `windows-reactor` | Controles nativos y formularios escritos en Rust. |
| React + WebView2 | Componentes web que queremos reutilizar. |

Pero no introduciría las tres como frameworks principales.

**Mi decisión sería utilizar `windows-composition` como base visual, y reservar `windows-reactor` para una evaluación futura.**

¿Por qué? Porque si incorporamos Reactor desde el principio, podemos terminar mezclando dos modelos de composición diferentes: `Windows.UI.Composition` y `Microsoft.UI.Composition`.

La documentación de Microsoft confirma que las dos modalidades de `windows-composition` tienen features incompatibles entre sí.[3][4]

Prefiero una arquitectura más sencilla y predecible.

#### 3.1. ¿Qué utilizaríamos para los controles nativos?

Para no desarrollar absolutamente todo desde cero:

- `windows-window`: ventanas y ciclo de mensajes.
- `windows-composition`: árbol visual.
- `windows-canvas`: dibujo 2D.
- `windows-text`: tipografía.
- `windows-animation`: animaciones.
- `windows-webview`: integración web.

El catálogo oficial está aquí: [Microsoft windows-rs](https://github.com/microsoft/windows-rs).

Una distinción muy importante: `windows-canvas` utiliza Direct2D, Direct3D 11, DXGI, DirectWrite y WIC. No es un motor basado en Direct3D 12.[5]

Y eso no es necesariamente malo. Direct3D 11 y Direct2D son tecnologías muy adecuadas para nuestro tipo de interfaz.

---

### 4. El motor gráfico: decisión que recomiendo cerrar

Después de revisar la documentación, cambiaría nuestra estrategia inicial.

No empezaría construyendo un motor completo con wgpu y Direct3D 12.

Utilizaría las capacidades nativas de Windows que ya resuelven buena parte del problema.

Native Graphics Engine

**Rust Graphics Runtime**
Scene management · Resource management · Input

**Composition**
Principal
Árbol visual retenido, superficies y animaciones.

**Canvas**
Principal
Dibujo 2D, geometrías, imágenes y texto.

**Direct3D**
Especializado
Efectos y shaders que requieran control adicional.

**wgpu**
Experimental
Evaluación de efectos gráficos personalizados.

**DWM — Desktop Window Manager**

La ventaja de Composition es que mantiene objetos visuales en un árbol. No necesitamos reconstruir toda la escena en cada frame. También permite animaciones ejecutadas independientemente del hilo de la interfaz.[4][6]

Esto encaja especialmente bien con un Dock.

##### ¿Cómo funcionaría nuestra magnificación?

En lugar de dibujar manualmente todo el Dock en cada frame:

1. Creamos un visual por icono.
2. Registramos la posición de cada uno.
3. Detectamos el movimiento del cursor.
4. Calculamos la escala y el desplazamiento de los iconos afectados.
5. Actualizamos sus propiedades.
6. Dejamos que Windows realice la composición.

Para animaciones simples podemos incluso utilizar animaciones implícitas y keyframes del propio compositor.

**Mi propuesta es que el motor de animaciones tenga dos niveles:**

- Animaciones nativas de Composition para transformaciones y movimientos.
- Un motor Rust propio para físicas, cálculos, interacciones y animaciones complejas que necesiten lógica dinámica.

Así evitamos mantener un ciclo de renderizado constante para todo.

### 5. El blur: otro tema que debemos resolver bien

Hay una diferencia entre tres efectos que visualmente pueden parecer iguales:

![Windows 應用程式中使用的材質 - Windows apps | Microsoft Learn](files/picture-Windows-%E6%87%89%E7%94%A8%E7%A8%8B%E5%BC%8F%E4%B8%AD%E4%BD%BF%E7%94%A8%E7%9A%84%E6%9D%90%E8%B3%AA---Windows-app.jpg)

**Acrylic / Backdrop**
Translucidez y desenfoque del contenido detrás de una ventana.

![Glassmorphism Notification Panel with Rounded Rectangle Transparent Glass Effect for Mobile App Popup Alert and Web Interface Design](files/picture-Glassmorphism-Notification-Panel.jpg)

**Frosted Glass**
Material difuso con desenfoque y transparencia.

![Glassmorphism in iOS Update: A New Era of UI/UX Design | Laliteshwar Suman posted on the topic | LinkedIn](files/picture-Glassmorphism-in-iOS-Update-A-Ne.jpg)

**Glassmorphism**
Estética de vidrio, sombras, bordes y gradientes.

![Glassmorphism vs neumorphism vs liquid glass (2026) | Setproduct Blog](files/picture-Glassmorphism-vs-neumorphism-vs-.jpg)

**Liquid Glass**
Distorsión, refracción y efectos ópticos personalizados.

No intentaría implementar los cuatro mediante una captura permanente del escritorio.

La estrategia sería:

| Efecto | Implementación |
|---|---|
| Transparencia | Composition |
| Material de fondo | Backdrop disponible en Windows |
| Bordes y sombras | Composition / Canvas |
| Gradientes | Composition |
| Refracción | Shader especializado |
| Distorsión | Shader especializado |
| Reflejos | Shader especializado |

Una consideración: no debemos prometer que el backdrop nativo siempre podrá desenfocar cualquier contenido de cualquier aplicación. Depende del tipo de ventana, composición y APIs disponibles.

Para la primera versión me concentraría en Acrylic/Frosted Glass. Liquid Glass sería una característica posterior.

### 6. El puente React-Rust: contratos y seguridad

Esta parte necesita especial cuidado.

No utilizaría una comunicación genérica como:

```javascript
window.chrome.webview.postMessage({
    command: "execute",
    code: "..."
});
```

Eso sería una mala arquitectura y una superficie de riesgo innecesaria.

Definiría mensajes tipados:

```typescript
type UIMessage =
  | {
      type: "dock.set_size";
      payload: {
        size: number;
      };
    }
  | {
      type: "theme.set";
      payload: {
        themeId: string;
      };
    }
  | {
      type: "widget.request";
      payload: {
        widgetId: string;
      };
    };
```

Y en Rust:

```rust
enum UiCommand {
    SetDockSize {
        size: u16,
    },
    SetTheme {
        theme_id: String,
    },
    RequestWidget {
        widget_id: String,
    },
}
```

Estos son ejemplos del contrato, no una implementación completa.

El puente tendría:

- Validación de esquemas.
- Identificadores de mensajes.
- Versionado.
- Respuestas y errores.
- Lista de comandos permitidos.
- Control de origen.
- Límites de frecuencia para eventos.
- Cancelación de operaciones cuando un componente desaparezca.

Microsoft recomienda validar los mensajes, comprobar el origen del contenido y evitar proxies genéricos entre WebView2 y el código nativo.[1]

También utilizaría contenido local mediante virtual host mapping, por ejemplo:

```text
https://shell.local/
```

Así podemos mantener un origen consistente para los recursos de React sin depender de un servidor externo. Microsoft documenta esta técnica para contenido local.[2]

### 7. Compilación y distribución: una actualización importante

Hay un detalle que quiero corregir respecto a nuestra conversación anterior.

No todas las combinaciones de Windows Composition requieren Windows App SDK.

Si utilizamos el stack `system` de `windows-window` y `windows-composition`, podemos trabajar con las APIs de composición del sistema sin introducir necesariamente WinUI 3 y su runtime.

En cambio, si elegimos el stack `reactor`, entramos en la ruta de Microsoft UI Composition y Windows App SDK.

Esta distinción importa mucho para la distribución.[3][4][7]

Mi elección:

**Distribución principal**
- Ejecutable Rust MSVC.
- Recursos gráficos.
- Frontend React compilado.
- WebView2 Evergreen Runtime.
- Instalador Inno Setup.

---

**Dependencias**

Windows Composition
Sistema

WebView2
Evergreen

Windows App SDK
No necesario inicialmente

Para WebView2 elegiría Evergreen. Se actualiza automáticamente, comparte runtime con otras aplicaciones y ocupa menos espacio que distribuir una versión fija. La versión Fixed puede superar los 250 MB adicionales.[3][5]

Para la compilación Rust mantendría:

- `x86_64-pc-windows-msvc` como target inicial.
- `aarch64-pc-windows-msvc` para una futura versión ARM64.
- `Cargo.lock` versionado.
- Compilación Release reproducible.
- PDB de diagnóstico conservados fuera del instalador.
- Firma digital Authenticode para los ejecutables y el instalador.

Rust clasifica ambos targets principales de Windows como Tier 1.[8]

Una actualización importante más: el repositorio de Microsoft ya muestra `windows-reactor` en versión 0.101.0 y Rust 1.95 como versión mínima en su manifiesto actual. Por tanto, no fijaría versiones antiguas copiando ejemplos de 0.100.0. Mantendría todas las dependencias de esa familia en versiones compatibles y fijadas.[2][8]

---

### 8. Los temas pendientes que todavía debemos validar

No quiero que nos engañemos pensando que ya tenemos resuelta toda la arquitectura. Estos son los puntos que considero pendientes de investigación práctica.

| Tema | Qué debemos comprobar |
|---|---|
| Multi-monitor | DPI, monitores con diferentes frecuencias y escalas. |
| Window Manager | Eventos de ventanas, agrupación y previews. |
| Taskbar | Interacción con la barra de tareas original y ventanas del sistema. |
| Autostart | Inicio, recuperación y cierre limpio. |
| GPU | Pérdida del dispositivo y recuperación. |
| Blur | Backdrop, transparencias y comportamiento en pantalla completa. |
| WebView2 | Input, foco, composición y coste de memoria. |
| Accessibility | Teclado, lectores de pantalla y navegación. |
| Plugins | Aislamiento y permisos. |
| Updates | Migraciones, rollback y actualización segura. |
| Seguridad | Firma, integridad de recursos y comunicación IPC. |
| Perfiles | Consumo en reposo, uso de GPU y memoria por componente. |

Hay algo que merece una prueba independiente: el multi-monitor.

No podemos asumir que una ventana transparente se comportará correctamente en todos los monitores, especialmente cuando tienen diferentes DPI y frecuencias.

También debemos probar el comportamiento con juegos a pantalla completa y aplicaciones que utilizan diferentes modos de presentación.

### 9. La arquitectura que finalmente elegiría

Esta sería mi propuesta consolidada:

Project Architecture
Propuesta consolidada
Native-first · Rust · Selective Web UI

**APPLICATION CORE**
Rust · Event Bus · State · Lifecycle · Configuration

**Native Graphics**
Composition · Canvas · Animation · Direct3D

**Windows Platform**
Win32 · Shell · DWM · Display · COM

**Feature Modules**
Dock · Windows · Menu Bar · Widgets

**Data Services**
SQLite · Cache · Themes · Plugins

Hybrid UI Bridge · Typed Messages

**Selective Web Components**

![React Logo, Interactive, JavaScript, Web Development, Library PNG](files/picture-React-Logo-Interactive-JavaScrip.jpg)

**React + TypeScript**

Motion · GSAP · SVG · Canvas · Specialized components

![File:Microsoft Edge logo (2019).svg - Wikimedia Commons](files/picture-File-Microsoft-Edge-logo-2019-sv.jpg)

**WebView2 Composition Controller**

**Windows Desktop / DWM**

#### Stack definitivo recomendado

| Capa | Tecnología |
|---|---|
| Lenguaje | Rust |
| Workspace | Cargo |
| Ventanas | windows-window |
| Composición | windows-composition |
| Dibujo | windows-canvas |
| Animación | windows-animation + motor propio |
| APIs del sistema | windows-rs |
| GPU especializada | Direct3D |
| UI web selectiva | React + TypeScript |
| Host web | windows-webview / WebView2 |
| Animaciones web | Motion + GSAP |
| Comunicación | IPC y mensajes tipados |
| Persistencia | SQLite |
| Compilación | rustc + LLVM + MSVC |
| Frontend build | Bun + Vite |
| Instalador | Inno Setup |
| CI/CD | GitHub Actions |
| Distribución | Instalador propio + Steam opcional |

---

### 10. Mi recomendación para el siguiente paso

No empezaría todavía por el Dock completo.

Primero construiría un pequeño laboratorio técnico llamado provisionalmente `desktop-shell-lab`.

Tendría cuatro demostraciones:

01
**Native Composition Lab**

Ventana transparente, blur, sombras, formas, animaciones y escalado DPI.

---

02
**Hybrid UI Lab**

Rust + WebView2 Composition Controller + React + Motion. Integrar un componente web en un árbol visual nativo.

---

03
**GPU Lab**

Comparación de Composition, Canvas, Direct3D y wgpu para efectos concretos.

---

04
**Build Lab**

Workspace Rust, Bun, compilación MSVC, empaquetado e instalador.

Cada laboratorio tendrá sus propias métricas, pruebas y documentación. Cuando terminemos, podremos trasladar las soluciones verificadas a la aplicación principal.

**Mi conclusión más importante:** no necesitamos elegir entre una aplicación Rust y una aplicación React. Podemos construir una aplicación de escritorio realmente nativa y utilizar React como un motor de componentes visuales especializado.

Eso nos permite reutilizar efectos y componentes que ya conoces, sin sacrificar el control que necesitamos sobre Windows.

Y conservaría esta regla de diseño durante todo el desarrollo:

> Rust controla el sistema. Windows compone el escritorio. React aporta las experiencias visuales que realmente merecen ser web.

Es la arquitectura por la que apostaría para este proyecto.

**Fuentes:**

1. [windows-rs/crates/libs/reactor/readme.md at master · microsoft/windows-rs · GitHub](https://github.com/microsoft/windows-rs/blob/master/crates/libs/reactor/readme.md) (github.com)
2. [windows-rs/docs/readme.md at master · microsoft/windows-rs · GitHub](https://github.com/microsoft/windows-rs/blob/master/docs/readme.md) (github.com)
3. [windows-rs/docs/crates/windows-composition.md at master · microsoft/windows-rs · GitHub](https://github.com/microsoft/windows-rs/blob/master/docs/crates/windows-composition.md) (github.com)
4. [GitHub - microsoft/windows-rs: Rust for Windows · GitHub](https://github.com/microsoft/windows-rs/) (github.com)
5. [GitHub - microsoft/windows-rs: Rust for Windows · GitHub](https://github.com/microsoft/windows-rs) (github.com)
6. [GitHub - HeyVasily/rust-desktop-comparison · GitHub](https://github.com/HeyVasily/rust-desktop-comparison) (github.com)
7. [windows-rs/crates/libs/webview/readme.md at master · microsoft/windows-rs · GitHub](https://github.com/microsoft/windows-rs/blob/master/crates/libs/webview/readme.md) (github.com)
8. [Rust for Windows - August 2026 · Issue #4867 · microsoft/windows-rs · GitHub](https://github.com/microsoft/windows-rs/issues/4867) (github.com)

---

## #9 · Usuario · 23/11/2026, 13:06:29

puedes consultar el otro chat de: [https://chatgpt.com/c/6b04698a-917c-83e9-b584-88253bb08a67](https://chatgpt.com/c/6b04698a-917c-83e9-b584-88253bb08a67) es nuestro solo que hemos abierto una session nueva para que revise los puntos que no hemos cubiertos... si no logras abrir el enlace, esto fue lo que me dijo:

### **2. Los principales cabos sueltos que he encontrado**

8 puntos por resolver

#### **2.1. Todavía no existe una decisión definitiva sobre el motor gráfico**

En la conversación aparecen:

- Windows Composition.
- Direct2D.
- Direct3D 11.
- Direct3D 12.
- wgpu.
- Vello.
- Windows Canvas.
- HLSL y WGSL.

El problema no es que sean malas tecnologías. El problema es que todavía no se ha definido qué responsabilidad tendrá cada una.

Por ejemplo, una cosa es utilizar Direct3D para renderizar una textura personalizada y otra es utilizarlo para gestionar toda la interfaz.

Mi recomendación es evitar tener tres motores gráficos completos compitiendo por controlar las mismas superficies.

**La arquitectura debería tener un compositor principal y motores auxiliares especializados.**

#### **2.2. La integración entre React y Rust está incompleta**

Esta es una de las partes más importantes de tu idea.

La conversación propone WebView2 Composition Controller, pero falta resolver:

- Cómo se integran sus superficies con el árbol visual nativo.
- Cómo se sincronizan las animaciones.
- Cómo se gestiona el foco y la entrada del ratón.
- Cómo se calcula el tamaño de los componentes.
- Cómo se destruye una instancia sin dejar recursos abandonados.
- Cómo se recupera el sistema si Chromium falla.
- Cómo se evita que React bloquee una interacción nativa.

Hay una diferencia considerable entre abrir una ventana WebView2 y conseguir que un componente React se comporte como una pieza más de nuestro escritorio.

No daría esta integración por resuelta hasta tener un prototipo funcional.

#### **2.3. No se ha definido el modelo de procesos**

La conversación propone una arquitectura modular, pero no establece si todo estará en:

- Un solo proceso.
- Varios procesos independientes.
- Un proceso principal con servicios auxiliares.

Esto afecta directamente al consumo de memoria, estabilidad y comunicación.

Mi recomendación inicial sería un proceso nativo principal, con WebView2 bajo demanda y procesos auxiliares solamente cuando exista una razón concreta.

#### **2.4. No existe una estrategia para la barra de tareas de Windows**

Este es un problema bastante más importante de lo que parece.

Si queremos un Desktop Shell inspirado en macOS, tenemos que decidir qué ocurrirá con la barra de tareas original:

- ¿Se mantiene visible?
- ¿Se oculta automáticamente?
- ¿Se sustituye visualmente?
- ¿Nuestro Dock convivirá con ella?
- ¿Qué sucede con el menú Inicio?
- ¿Qué ocurre con Win+Tab y Alt+Tab?

No es suficiente con crear una ventana flotante encima de la barra de tareas.

Windows tiene comportamientos propios que debemos respetar.

#### **2.5. El sistema de ventanas todavía está demasiado simplificado**

Se habla de EnumWindows, SetWinEventHook y DWM, pero falta definir cómo resolveremos:

- Ventanas pertenecientes al mismo proceso.
- Aplicaciones con múltiples ventanas.
- Ventanas ocultas y ventanas auxiliares.
- Aplicaciones UWP y Win32.
- Ventanas elevadas con privilegios diferentes.
- Restauración de aplicaciones minimizadas.
- Escritorios virtuales.
- Previsualizaciones.
- Aplicaciones que no exponen correctamente sus iconos.

Este subsistema puede convertirse en uno de los más complejos del proyecto.

#### **2.6. El sistema de plugins está demasiado adelantado**

Ya aparece un Plugin Engine en la arquitectura, pero todavía no tenemos una API estable para que los módulos se comuniquen.

No desarrollaría un sistema de plugins antes de definir:

- Contratos.
- Permisos.
- Ciclo de vida.
- Aislamiento.
- Versionado.
- Gestión de errores.

De lo contrario, terminaríamos manteniendo una API que cambia constantemente.

#### **2.7. Falta una estrategia de rendimiento medible**

La conversación habla de bajo consumo y 144 FPS, pero no establece objetivos concretos.

Necesitamos distinguir entre:

- Consumo en reposo.
- Consumo con el Dock visible.
- Consumo durante animaciones.
- Consumo al abrir Dynamic Island.
- Consumo con WebView2 activo.
- Consumo con varios monitores.
- Consumo de memoria gráfica.

Sin métricas, decir que nuestra solución será más rápida que MyDockFinder es solamente una hipótesis.

#### **2.8. No se ha definido el comportamiento ante fallos**

¿Qué pasa si:

- Se reinicia el controlador gráfico?
- Se desconecta un monitor?
- WebView2 se cierra inesperadamente?
- Windows entra en suspensión?
- El proceso del Dock se bloquea?
- Una aplicación cambia su ventana mientras se está animando?

Un Desktop Shell debe poder recuperarse sin obligar al usuario a reiniciar todo Windows.

### **3. Hay tres problemas técnicos que quiero destacar especialmente**

He contrastado algunos de los puntos de la conversación con la documentación técnica disponible actualmente.

#### **3.1. Windows-rs es una oportunidad real, pero hay que controlar su madurez**

Hallazgo confirmado

La propuesta de utilizar la nueva familia de bibliotecas de Microsoft para Rust es acertada.

Actualmente encontramos:

| |
| - |

Biblioteca

| |
| - |

Función

| |
| - |

`windows-window`

| |
| - |

Ventanas y mensajes

| |
| - |

`windows-composition`

| |
| - |

Composición visual

| |
| - |

`windows-canvas`

| |
| - |

Dibujo 2D

| |
| - |

`windows-animation`

| |
| - |

Animaciones

| |
| - |

`windows-webview`

| |
| - |

WebView2

| |
| - |

`windows-reactor`

| |
| - |

Interfaz declarativa basada en WinUI 3

| |
| - |

`windows-text`

| |
| - |

Tipografía

Microsoft publicó esta nueva generación de bibliotecas durante 2026.&#x20;

microsoft/windows-rs: Rust for Windows · GitHub+2

Sin embargo, hay dos detalles:

- Son tecnologías relativamente nuevas. No asumiría que tienen la misma madurez y ecosistema que Win32, Direct2D o las APIs tradicionales de Windows.
- Algunas bibliotecas tienen dependencias y modelos de composición incompatibles entre sí.

Por ejemplo, `windows-composition` dispone de dos modalidades:

- `system`: utiliza Windows.UI.Composition.
- `reactor`: utiliza Microsoft.UI.Composition.

No podemos mezclarlas arbitrariamente.&#x20;

GitHub+1

**Mi recomendación:** utilizar inicialmente la modalidad `system`, sin introducir Windows App SDK como dependencia obligatoria del núcleo.

#### **3.2. Windows Canvas no es un motor Direct3D 12**

Este es un detalle que puede generar confusión.

`windows-canvas` utiliza Direct2D, Direct3D 11, DXGI, DirectWrite y WIC.

No es un wrapper de Direct3D 12.&#x20;

GitHub

Pero esto no representa una desventaja.

Para un Dock, necesitamos fundamentalmente:

- Dibujar geometrías.
- Renderizar imágenes.
- Procesar iconos.
- Dibujar texto.
- Crear superficies.
- Aplicar efectos.
- Integrar contenido con Composition.

Direct2D y Windows Composition son herramientas perfectamente razonables para estas tareas.

No perseguiría Direct3D 12 simplemente por ser una API más moderna.

#### **3.3. WebView2 sí permite lo que quieren hacer, pero hay una limitación importante**

Integración documentada

Microsoft confirma que `CoreWebView2CompositionController` permite integrar el contenido de WebView2 en árboles de composición de escritorio.

Puede conectarse a:

- `IDCompositionVisual`.
- `IDCompositionTarget`.
- `Windows.UI.Composition.ContainerVisual`.

Microsoft Learn+1

Esto es excelente para nuestra idea.

Pero hay una restricción fundamental: el controlador de composición de WebView2 no admite directamente los objetos visuales de `Microsoft.UI.Composition` utilizados por WinUI 3.&#x20;

Microsoft Learn

Por tanto, si queremos integrar React en nuestro compositor nativo, debemos diseñar la arquitectura alrededor de esa compatibilidad.

No podemos elegir Reactor y asumir que cualquier WebView2 se podrá insertar en su árbol visual.

**Mi decisión:** para el primer prototipo, utilizaría Rust + `windows-window` + `windows-composition` en modalidad `system` + WebView2 Composition Controller.

Es la ruta que mejor encaja con la integración que están buscando.

### **4. La arquitectura que yo cambiaría**

Aquí es donde haría una modificación importante a la propuesta anterior.

No construiría todo alrededor de un único motor de renderizado.

Construiría un sistema con tres niveles.

**DESKTOP SHELL CORE**

Rust · Estado · Eventos · Ciclo de vida · Gestión de recursos

#### **Native UI**

Principal

Windows Composition

- Dock
- Magnificación
- Tooltips
- Overlays
- Animaciones
- Menús

#### **Hybrid UI**

Selectivo

WebView2 + React

- Componentes especiales
- Visualizadores
- Widgets
- Efectos SVG
- Interfaces complejas
- Editores

**GRAPHICS & PLATFORM SERVICES**

Direct2D · DirectWrite · DXGI · DWM · Win32 · Shell API · GPU resources

**WINDOWS 10 / 11**

Desktop · Applications · Monitors · GPU · Input

La diferencia es que React no es un segundo frontend que controla el escritorio. Es un proveedor de componentes visuales.

Esto también permite que un componente tenga dos implementaciones:

- Una nativa, ligera y siempre disponible.
- Otra web, más elaborada y utilizada cuando realmente aporte valor.

Por ejemplo, una Dynamic Island podría tener una estructura nativa, pero utilizar React para determinados visualizadores o transiciones complejas.

#### **Una mejora adicional: no confundir animación con renderizado**

Quiero separar tres responsabilidades:

| |
| - |

Subsistema

| |
| - |

Responsabilidad

| |
| - |

Animation Runtime

| |
| - |

Física, springs, curvas y estados

| |
| - |

Composition

| |
| - |

Movimiento, transformaciones y composición

| |
| - |

React

| |
| - |

Presentación de componentes web

Motion y GSAP pueden seguir formando parte del proyecto, pero no deberían controlar las animaciones fundamentales del Dock.

Una animación de magnificación debe responder al movimiento del cursor sin depender de que React procese y actualice componentes.

### **5. Tecnologías que añadiría a la investigación**

Hay algunas que no aparecen suficientemente desarrolladas en la conversación.

[PPT - Introducing DirectComposition: Smooth composition and animations for desktop applications PowerPoint Presentation - ID:2193122](https://images.openai.com/static-rsc-4/2XuPQca6fbScKdjNBGTux3FWxYojQ_UW5bEDmIefVTNJCjbMITnMWfb_ibvj_q53736jY2Lfbv-Ed-x5aDSyEPoIOnS96wjtze1xY9MBJcqd6rdXj_7dA6nseJBJRTyhxGmzMju9ve5nZzjmyx0tdFnvKNYx6fcm_1fsbP90D4Y?purpose=inline)

**1. DirectComposition**

Merece una investigación independiente. Es especialmente interesante para superficies, ventanas y composición de contenido gráfico.

[Documentación de Microsoft](https://learn.microsoft.com/en-us/windows/win32/directcomp/directcomposition-portal?utm_source=chatgpt.com)

[상호 운용성 개요 - Win32 apps | Microsoft Learn](https://images.openai.com/static-rsc-4/rKsOUFZuNW1_MDx0ObsIXbVurK4ahDCdxJOJPT3jgz0rFnSF-VTom9NemNW02HSyKN2-R5LnPbnoYpWyGmIBa1iJ2lhy7mdYjFCM2SGXTumUTrNbnzsFrUygPYkIjtkISX6m_ZvHm_j5ODLKLE6sDEQwcA-9JBtyQ91wXj1j_Qc?purpose=inline)

**2. DirectWrite + Direct2D**

Tipografía, geometrías, dibujo y renderizado 2D. Son importantes para conseguir una interfaz nativa de gran calidad.

[Direct2D](https://learn.microsoft.com/en-us/windows/win32/direct2d/direct2d-portal?utm_source=chatgpt.com)

[Linebender in September 2025 - Linebender](https://images.openai.com/static-rsc-4/fpqt3D9DmZEuoQRjA9lRzk_joZpZd_SvMQPIX5uhTgNURkz1Nryt6Ykpbq_-zT4H_q_0gAVWxdTPv_77Tdv9sxf-6BwmfVg9ORbuKZPOPMJE9XRrwL21mq40ZTyLK5QPxJsBtcADQEXkcRKEgiTrOQe2mIZaKA88-0zzZHVwIJw?purpose=inline)

**3. Vello**

Lo mantendría en investigación. Es un renderer 2D en Rust con distintas implementaciones CPU y GPU. Su variante GPU todavía tiene diferentes niveles de madurez según el backend.

No lo incorporaría al núcleo sin benchmarks.&#x20;

GitHub

[Repositorio oficial](https://github.com/linebender/vello?utm_source=chatgpt.com)

[GitHub - build1024/GraphicsCaptureCSharp: Sample of C# project using features of Windows.Graphics.Capture through a C++/WinRT bridge library · GitHub](https://images.openai.com/static-rsc-4/he_vAYVlDzlxIIv5KsKzqEZLfnBFKrrgI7y4BVFIS0uHMqD3uhGqM5GDarPr9NU1yQ4rvzCZmCUqQpp1-fzao2F8PGNFXSVKJugP39FvlGrGnTI_Y-Jk6I-U1lQco5-QxJZMdskX9UjwOUUwcuXnQ7N6QDa5bkTV8ZCoe-DgMYQ?purpose=inline)

**4. Windows Graphics Capture**

Investigar captura de ventanas y contenido del escritorio para efectos visuales y previews, evitando implementar mecanismos de captura innecesariamente costosos.

[Documentación de Windows Graphics Capture](https://learn.microsoft.com/en-us/uwp/api/windows.graphics.capture?utm_source=chatgpt.com)

[通知設計基本概念 - Windows apps | Microsoft Learn](https://images.openai.com/static-rsc-4/glc0tEr-ZAOFRYKSEy-n02_fjC2wiyo02aXJ80cum8Im7MMVZTMO-wtK8cvtlZvXVFBj5TaOJf9U7wYyNFn_qko5eR8kwRwFHVBuGsn5B1XSKAMngo6oqjVqJUJ1g8zjRFcZgLdWqjbBYlaejZCQMGeoAZnSQcyGlo4Q4TrfcJ4?purpose=inline)

**5. Windows Notifications**

Necesitamos investigar cómo interceptar, presentar y gestionar notificaciones sin intentar reemplazar innecesariamente todo el sistema de notificaciones de Windows.

[Documentación de notificaciones](https://learn.microsoft.com/en-us/windows/apps/develop/notifications/?utm_source=chatgpt.com)

### **6. Otro cabo suelto: la gestión de ventanas y el escritorio**

Hay algo que considero imprescindible y que no está suficientemente desarrollado: nuestro programa debe entender cómo funciona Windows, no solamente dibujar encima.

Yo crearía un subsistema específico llamado `Desktop Integration`.

Sus responsabilidades:

| |
| - |

Área

| |
| - |

Tecnología que investigaría

| |
| - |

Detección de ventanas

| |
| - |

Win32 + SetWinEventHook

| |
| - |

Aplicaciones instaladas

| |
| - |

Windows Shell

| |
| - |

Iconos

| |
| - |

Shell APIs + caché

| |
| - |

Previsualizaciones

| |
| - |

DWM + captura de ventanas

| |
| - |

Monitores

| |
| - |

DisplayConfig + DPI APIs

| |
| - |

Escritorios virtuales

| |
| - |

Virtual Desktop APIs

| |
| - |

Notificaciones

| |
| - |

Windows Notifications

| |
| - |

Barra de tareas

| |
| - |

Shell APIs + AppBar

| |
| - |

Inicio automático

| |
| - |

Registro / Startup

| |
| - |

Procesos

| |
| - |

Windows Process APIs

Una advertencia: no todas las funcionalidades de Windows tienen una API pública, estable y documentada para controlarlas completamente. Especialmente los escritorios virtuales y determinados comportamientos de la barra de tareas.

No basaría una característica esencial en interfaces privadas sin estudiar primero sus limitaciones.

### **7. Qué desarrollaría primero**

No empezaría por Dynamic Island, plugins ni Launchpad.

Construiría cuatro laboratorios independientes y después comenzaría el producto.

### **Roadmap técnico**

1. **Graphics Lab**

   Prioridad 1
   - Ventana transparente nativa.
   - Blur y materiales.
   - Sombras y bordes.
   - Animaciones Composition.
   - Escalado DPI.
   - Consumo de GPU.
2. **Hybrid UI Lab**

   Prioridad 2
   - Rust + WebView2.
   - React + Motion.
   - Integración mediante Composition.
   - Comunicación tipada.
   - Gestión del ciclo de vida.
   - Comparación de memoria.
3. **Desktop Integration Lab**

   Prioridad 3
   - Detección de ventanas.
   - Iconos y aplicaciones.
   - Monitores y DPI.
   - Eventos de Windows.
   - Restauración y minimización.
4. **Build & Recovery Lab**
   - Compilación MSVC.
   - Instalador.
   - Inicio automático.
   - Recuperación de GPU.
   - Recuperación de WebView2.
   - Actualizaciones.

Después de validar estos cuatro laboratorios, comenzaría el primer producto: Dock + administrador de ventanas + configuración.

#### **8. Los objetivos de rendimiento que establecería**

No prometería superar MyDockFinder sin comparaciones reales. Pero sí definiría objetivos internos desde el primer prototipo.

Estos serían objetivos iniciales de ingeniería, no resultados medidos:

| |
| - |

Métrica

| |
| - |

Objetivo inicial

| |
| - |

CPU en reposo

| |
| - |

Menos del 1%

| |
| - |

Renderizado en reposo

| |
| - |

Sin bucle constante

| |
| - |

Animaciones

| |
| - |

60–144 FPS según pantalla

| |
| - |

Respuesta a interacción

| |
| - |

Menos de 16 ms como objetivo

| |
| - |

React

| |
| - |

Desactivado cuando no se necesita

| |
| - |

Recuperación gráfica

| |
| - |

Sin reiniciar Windows

| |
| - |

Estado del Dock

| |
| - |

Independiente de WebView2

También mediría memoria RAM y VRAM por separado.

Un detalle importante: si el monitor funciona a 144 Hz, no significa que debamos mantener todos los componentes renderizando a 144 FPS. Las animaciones deben ejecutarse cuando sean necesarias.

### **9. Mi arquitectura tecnológica recomendada**

Después de revisar todo, esta es la dirección que elegiría:

| |
| - |

Capa

| |
| - |

Tecnología

| |
| - |

Lenguaje principal

| |
| - |

Rust

| |
| - |

Integración Windows

| |
| - |

windows-rs

| |
| - |

Ventanas

| |
| - |

windows-window

| |
| - |

Composición

| |
| - |

windows-composition (`system`)

| |
| - |

Dibujo 2D

| |
| - |

windows-canvas

| |
| - |

Tipografía

| |
| - |

DirectWrite

| |
| - |

Animaciones

| |
| - |

Composition + motor Rust

| |
| - |

Efectos especializados

| |
| - |

Direct3D / HLSL

| |
| - |

Captura

| |
| - |

Windows Graphics Capture

| |
| - |

UI complementaria

| |
| - |

React + TypeScript

| |
| - |

Host web

| |
| - |

WebView2 Composition

| |
| - |

Animaciones web

| |
| - |

Motion

| |
| - |

Secuencias complejas

| |
| - |

GSAP, cuando sea necesario

| |
| - |

Comunicación

| |
| - |

Mensajes tipados

| |
| - |

Persistencia

| |
| - |

SQLite

| |
| - |

Compilación frontend

| |
| - |

Bun + Vite

| |
| - |

Compilación nativa

| |
| - |

Cargo + MSVC

| |
| - |

Distribución

| |
| - |

Inno Setup

| |
| - |

Automatización

| |
| - |

GitHub Actions

**No incluiría inicialmente:**

- Electron.
- Tauri como framework principal.
- wgpu como segundo motor gráfico permanente.
- Vello como dependencia obligatoria.
- Windows Reactor en el núcleo.
- Un sistema de plugins completo.
- Microservicios.

No porque sean tecnologías malas, sino porque todavía no justifican su complejidad.

### **10. Mi veredicto sobre la idea**

### **La dirección es correcta, la arquitectura aún no está cerrada.**

**Visión del producto**

Muy buena

**Elección de Rust**

Acertada

**Integración React + Rust**

Viable

**Motor gráfico**

Por validar

**Gestión de ventanas**

Incompleta

**Modelo de procesos**

Pendiente

**Rendimiento**

Sin benchmarks

Hay algo que quiero recomendarte especialmente: no intentaría superar MyDockFinder incorporando más funcionalidades desde el primer día.

Intentaría superarlo en tres aspectos:

1. **Calidad visual:** materiales, animaciones, transiciones y consistencia estética.
2. **Rendimiento:** arquitectura nativa, renderizado inteligente y consumo reducido.
3. **Experiencia:** integración real con Windows, personalización y comportamiento coherente.

La arquitectura híbrida que planteas es perfectamente razonable y permite aprovechar tus conocimientos de React sin renunciar a Rust.

---

## #10 · ChatGPT · 23/11/2026, 13:06:32 · gpt-6-t-mini

¡Excelente! Este aporte del otro chat es importante porque identifica problemas que todavía no habíamos convertido en decisiones técnicas.

Voy a tomarlo como una segunda revisión arquitectónica y consolidar ambos análisis, sin volver a dar por resuelto aquello que solamente hemos propuesto.

Hay una precisión: no puedo garantizar que haya abierto directamente la conversación privada mediante su enlace. Sin embargo, has compartido aquí el contenido relevante, así que puedo revisar sus ocho puntos y contrastarlos con documentación técnica actual.

**Mi conclusión inicial:** la arquitectura debería evolucionar hacia un Shell nativo con tres responsabilidades claramente separadas: núcleo Rust, composición visual nativa y componentes web selectivos. Además, necesitamos definir explícitamente el comportamiento de Windows Explorer, la barra de tareas y la recuperación ante fallos.

### 1. Revisión de los ocho cabos sueltos

Estoy de acuerdo con prácticamente todo lo que plantea el otro análisis. Hay una diferencia importante entre tener una arquitectura visualmente atractiva en un diagrama y tener una arquitectura que podamos implementar, compilar y mantener.

He contrastado varios puntos con la documentación técnica disponible. Estos son los resultados.

| Punto pendiente | Mi decisión |
|---|---|
| Motor gráfico | Un compositor principal: Windows Composition (`system`). |
| React + Rust | WebView2 Composition Controller como proveedor visual secundario. |
| Procesos | Un proceso Rust principal y WebView2 bajo demanda. |
| Barra de tareas | Convivencia inicial con Explorer; personalización progresiva. |
| Window Manager | Subsistema independiente basado en eventos y reconciliación. |
| Plugins | Posponer hasta estabilizar los contratos. |
| Rendimiento | Benchmarks por escenario desde el primer prototipo. |
| Recuperación | Supervisión de subsistemas y reconstrucción de recursos. |

Vamos a profundizar en los puntos más delicados.

#### 1.1. Motor gráfico: una arquitectura con un único compositor

Decisión recomendada

El hallazgo más importante de esta investigación es que el propio repositorio de Microsoft explica cómo combinar Composition y Canvas.

`windows-composition` está diseñado para mantener árboles de elementos visuales, mientras que `windows-canvas` permite dibujar contenido 2D y presentarlo mediante superficies de composición.[1][2]

Por eso, nuestro stack gráfico no necesita tres motores completos.

Graphics Architecture

**Rust Graphics Runtime**
Scene model · Resource lifecycle · Animation state

**Windows Composition — SYSTEM**
Compositor principal
ContainerVisual · SpriteVisual · ShapeVisual · Brushes

**Windows Canvas**
Dibujo, geometrías, iconos y texto.

**Direct3D**
Efectos y recursos gráficos especializados.

**DWM — Windows Desktop**

La separación sería:

- Composition mantiene las superficies y sus transformaciones.
- Canvas dibuja contenido que no resulta práctico representar con elementos nativos.
- Direct3D se incorpora únicamente cuando necesitemos efectos que justifiquen su complejidad.
- DWM realiza la composición final del escritorio.

No incluiría wgpu ni Vello en el núcleo inicial. Los conservaría como candidatos para pruebas comparativas.

También adoptaría la modalidad `system` de `windows-composition`, no `reactor`, porque así mantenemos un compositor independiente de WinUI 3. Microsoft confirma que ambos modelos tienen tipos y objetos incompatibles y no deben mezclarse.[1][3]

#### 1.2. React y Rust: integración real, no simplemente abrir una ventana

Esta es una de las pruebas técnicas más importantes.

El otro análisis acierta: necesitamos probar la integración completa del `CoreWebView2CompositionController`, no solamente cargar una página React.

La arquitectura debe contemplar:

| Responsabilidad | Propietario |
|---|---|
| Árbol visual principal | Rust / Composition |
| Creación y destrucción de ventanas | Rust |
| Renderizado web | WebView2 |
| Componentes visuales web | React |
| Animaciones web | Motion / GSAP |
| Estado global | Rust |
| Foco y teclado | Host nativo + WebView2 |
| Comunicación | Puente tipado |
| Recuperación web | UI Host |

Además, hay una decisión de compatibilidad que no podemos ignorar: debemos utilizar el modelo de Composition compatible con las interfaces que expone WebView2. No podemos asumir que el controlador se integra directamente en cualquier árbol de composición de WinUI.

La documentación de WebView2 describe el uso de `IDCompositionVisual`, `IDCompositionTarget` y `Windows.UI.Composition.ContainerVisual` para los distintos modelos de composición.[2]

**Mi decisión:** Rust + `windows-window` + `windows-composition` en modo `system` + WebView2 Composition Controller, sujetos a una prueba funcional.

#### 1.3. Modelo de procesos

Decisión recomendada

Empezaría con un único proceso nativo:

```text
DesktopShell.exe
│
├── Main Thread
│   └── Windows messages / UI lifecycle
│
├── Window Events Worker
│   └── Event ingestion
│
├── Graphics Runtime
│   └── Composition / Canvas
│
├── Application Discovery
│   └── Icons / process metadata
│
├── Persistence Worker
│   └── SQLite
│
├── Configuration Service
│
└── Web UI Host
    └── WebView2 — lazy initialized
```

Aunque estén dentro de un proceso, los subsistemas tendrán responsabilidades e interfaces separadas.

No utilizaría un proceso independiente para cada módulo. Añadiría aislamiento cuando exista una necesidad demostrada.

WebView2 tiene su propio modelo multiproceso basado en Chromium, por lo que incluso estando alojado desde nuestro ejecutable existirá actividad de procesos de navegador. Por eso será fundamental controlar su inicialización y ciclo de vida.

Más adelante podríamos separar un servicio auxiliar si necesitamos recuperar el Dock independientemente de un bloqueo del proceso principal.

---

#### 1.4. Barra de tareas y Windows Explorer

Este es uno de los puntos donde debemos ser especialmente cuidadosos.

No intentaría reemplazar la barra de tareas de Windows en la primera versión.

Windows proporciona `SHAppBarMessage`, que permite registrar barras de aplicaciones y negociar su posición con la barra de tareas. Entre sus operaciones están `ABM_NEW`, `ABM_REMOVE`, `ABM_QUERYPOS` y `ABM_SETPOS`.[4][5]

Pero esto no convierte nuestra aplicación en un reemplazo completo del Shell de Windows.

**Mi estrategia sería progresiva:**

| Versión | Comportamiento |
|---|---|
| V1 | Nuestro Dock convive con la barra de tareas. |
| V1.1 | Posicionamiento inteligente y modo autohide. |
| V1.2 | Integración opcional con AppBar, tras validación. |
| V2 | Experiencia visual coordinada con la barra original. |
| Futuro | Modo de personalización avanzada del escritorio. |

Mantendría Explorer funcionando.

No intentaría matar `explorer.exe`, reemplazar el Shell, modificar claves sensibles ni ocultar forzosamente la barra de tareas mediante hacks.

También preservaría:

- `Win` para Inicio.
- `Alt + Tab` para cambiar entre aplicaciones.
- `Win + Tab` para la vista de tareas.
- Explorador de archivos.
- Bandeja del sistema.
- Menús contextuales del sistema.

Nuestro producto debe mejorar Windows, no convertirlo en un sistema inestable.

#### 1.5. Window Manager: cómo lo implementaría

Este módulo merece su propio diseño porque probablemente será uno de los más complejos.

No podemos tratar todas las ventanas enumeradas por Windows como aplicaciones que deben aparecer en el Dock.

Propondría un pipeline de descubrimiento:

Window Discovery Pipeline

**Windows Events**
SetWinEventHook · EVENT_OBJECT_CREATE · SHOW · DESTROY · LOCATIONCHANGE

**Window Registry**
HWND · PID · Process · Owner · Visibility

**Window Classifier**
Aplicación · Tool window · Dialog · System window

**Application Grouping**
Agrupación por identidad de aplicación.

**Icon Resolver**
Iconos y metadatos de Shell.

**Dock State**
Ventanas agrupadas · Indicadores · Previews

Las APIs `EnumWindows` y `SetWinEventHook` permiten enumerar ventanas superiores y recibir eventos del sistema. No reemplazaría el descubrimiento inicial con un polling constante.[4][2]

Pero hay que añadir una etapa de reconciliación: periódicamente compararemos el registro interno con el estado real de Windows para reparar eventos perdidos.

##### Identidad de una aplicación

No utilizaría solamente el nombre del proceso.

Una aplicación puede tener varias ventanas y procesos auxiliares. Necesitamos combinar:

- PID y ruta ejecutable.
- Identidad de aplicación cuando esté disponible.
- AUMID para aplicaciones empaquetadas.
- Propietario de ventana.
- Relaciones entre ventanas principales y secundarias.
- Información de Shell.

Las ventanas elevadas también pueden presentar restricciones de acceso. No intentaría superarlas mediante inyección de código.

##### Previews

Diferenciaría dos funcionalidades:

1. **Miniaturas de ventanas:** investigar DWM Thumbnails para mostrar contenido de una ventana dentro del Dock.
2. **Captura personalizada:** utilizar Windows Graphics Capture cuando necesitemos procesar los fotogramas.

Windows Graphics Capture permite capturar ventanas y pantallas mediante sesiones y frame pools, y requiere respetar el modelo de selección y consentimiento del sistema. No lo usaría indiscriminadamente para capturar todas las ventanas a 60 FPS.[6][7]

##### Monitores y DPI

Utilizaría `GetDpiForWindow`, las notificaciones de cambio de DPI y las APIs de configuración de pantallas.

No almacenaría posiciones del Dock exclusivamente en píxeles físicos. Internamente utilizaría coordenadas lógicas y transformaciones por monitor.

[8]

Los escritorios virtuales merecen un adaptador separado: no basaría una función esencial en interfaces COM privadas que puedan romperse con una actualización de Windows.

---

#### 1.6. Notificaciones y Dynamic Island

Aquí hay otra limitación importante que conviene resolver antes de diseñar la experiencia.

Windows tiene una Notification Listener API que permite acceder a notificaciones de otras aplicaciones, pero requiere la capacidad correspondiente y autorización del usuario. La documentación describe este modelo mediante el User Notification Listener.[9][1]

Por tanto, no diseñaría Dynamic Island suponiendo que siempre podremos interceptar todas las notificaciones de Windows.

La dividiría en dos fuentes:

**Fuente nativa:** notificaciones que genera nuestra propia aplicación y actividades que conocemos directamente.

**Fuente del sistema:** notificaciones de otras aplicaciones, únicamente cuando Windows permita obtenerlas y el usuario haya concedido los permisos correspondientes.

Así podemos implementar desde el principio:

- Reproductor multimedia.
- Temporizadores.
- Descargas iniciadas desde nuestro programa.
- Notificaciones propias.
- Estados de conectividad.
- Actividades de aplicaciones compatibles.

Y después ampliar la integración con notificaciones de terceros.

#### 1.7. Recuperación gráfica

Este punto también queda concretado.

Cuando la GPU pierde su dispositivo, Windows puede devolver errores como `DXGI_ERROR_DEVICE_REMOVED` o `DXGI_ERROR_DEVICE_RESET`. La recuperación consiste en destruir los recursos afectados y recrear el dispositivo y sus recursos.[6][10]

Implementaría un controlador de estados:

```text
GPU_READY
    |
    v
DEVICE_LOST
    |
    v
RELEASE_RESOURCES
    |
    v
RECREATE_DEVICE
    |
    v
REBUILD_TEXTURES
    |
    v
RESTORE_COMPOSITION
    |
    v
GPU_READY
```

Si la recuperación falla, se activaría un modo degradado:

- Dock estático.
- Iconos en caché.
- Sin shaders especiales.
- Sin efectos de desenfoque personalizados.

La interfaz básica no debe desaparecer porque se haya perdido temporalmente la aceleración gráfica.

---

### 2. React: cerramos la arquitectura de integración

Quiero introducir una distinción que será muy útil para evitar confusiones en el futuro:

**No todos los componentes web tienen que convertirse en ventanas independientes.**

Tendremos tres categorías:

| Categoría | Ejemplo | Tecnología |
|---|---|---|
| Componente nativo | Magnificación, tooltip, menú | Rust + Composition |
| Componente híbrido | Visualizador musical o efecto especial | WebView2 Composition |
| Panel web | Editor de temas o personalización | WebView2 + React |

El `Hybrid UI Bridge` debería tener un catálogo con componentes como:

```text
Component Registry
│
├── native/
│   ├── dock-icon
│   ├── tooltip
│   ├── context-menu
│   └── window-preview
│
└── web/
    ├── audio-visualizer
    ├── theme-preview
    ├── animated-widget
    └── complex-transition
```

Así, un agente que desarrolle un visualizador no necesita conocer cómo funcionan las ventanas nativas.

##### Las limitaciones reales del WebView2 Composition Controller

Hay cuatro aspectos que debemos implementar explícitamente:

1. **Entrada:** el host recibe los eventos de ratón, teclado y otros dispositivos y los reenvía cuando corresponde.
2. **Foco:** debemos sincronizar el cambio de foco entre la ventana nativa y el navegador.
3. **Escalado:** hay que controlar `RasterizationScale`, los límites y las dimensiones del contenido.
4. **Ciclo de vida:** debemos cerrar correctamente el controlador y liberar las referencias COM.

Microsoft documenta estas responsabilidades, incluyendo el reenvío de entrada y los eventos de foco del controlador de composición.[11][12]

Por eso la primera prueba no será un simple formulario React: será un componente que se monte dentro del árbol visual nativo, reciba interacción, cambie de tamaño, pierda el foco, vuelva a recuperarlo y finalmente se destruya sin dejar recursos huérfanos.

---

### 3. Arquitectura final consolidada

Esta sería la versión que utilizaría como base del futuro SDD.

Desktop Shell Architecture
Rust-first · Native compositor · Selective hybrid UI

**SHELL CORE**
State · Events · Lifecycle · Configuration · Supervisor

**Native UI**
Principal
Dock, menú, previews, tooltips, overlays.

**Hybrid UI**
Selectivo
React, WebView2 y componentes complejos.

**Desktop Integration**
Windows, Explorer, ventanas y monitores.

**Resource Services**
SQLite, caché, iconos y recursos gráficos.

**WINDOWS PLATFORM**
Win32 · COM · Shell · DWM · Composition · DXGI

El núcleo será un proceso Rust principal, con WebView2 inicializado bajo demanda y servicios adicionales solamente cuando se justifiquen.

No implementaría plugins en la primera versión. Primero estabilizaría los contratos internos.

---

### 4. Objetivos de rendimiento: hay que hacerlos verificables

Los objetivos que teníamos antes eran demasiado generales. Los convertiría en una matriz de pruebas.

Estos son objetivos iniciales propuestos, no benchmarks conseguidos:

| Escenario | Qué mediremos |
|---|---|
| Recién iniciado | Tiempo de arranque y RAM |
| Dock visible | CPU, GPU y latencia |
| Dock sin interacción | CPU en reposo y actividad de composición |
| Magnificación | FPS y frame time p95 |
| Animación compleja | Frame time p95/p99 |
| WebView2 abierto | RAM y procesos Chromium |
| Dos o tres monitores | CPU, GPU y VRAM |
| Suspensión/reanudación | Tiempo de recuperación |
| Reinicio del controlador | Éxito de reconstrucción |
| Desconexión de monitor | Recuperación del layout |

Establecería una regla para aceptar cambios gráficos:

**Ninguna nueva animación debería incorporarse al producto sin medir su coste y establecer qué sucede cuando está inactiva.**

También separaría completamente las métricas de CPU, RAM y VRAM.

---

### 5. Qué más falta investigar y qué podemos considerar cerrado

He consolidado todos los hallazgos en esta tabla:

| Área | Estado actual |
|---|---|
| Rust como lenguaje principal | Decidido |
| Cargo Workspace | Decidido |
| Composition `system` | Decidido |
| Canvas para dibujo 2D | Decidido |
| Direct3D especializado | Decidido |
| React selectivo | Decidido |
| WebView2 Composition | PoC requerido |
| Modelo de procesos | Definido inicialmente |
| Convivencia con Explorer | Decidido para V1 |
| Gestión de ventanas | Diseño detallado pendiente |
| Multi-monitor / DPI | PoC requerido |
| Dynamic Island | Fuentes de eventos pendientes |
| Plugins | Pospuesto |
| Recuperación GPU | Estrategia definida |
| Recuperación WebView2 | PoC requerido |
| Compilación MSVC | Definida |
| Instalador y actualizaciones | Implementación pendiente |
| Benchmarks | Pendientes |

#### 6. Orden de desarrollo que recomiendo

Roadmap técnico consolidado

**Graphics Lab**

Rust, ventanas nativas, Composition, Canvas, Direct3D, blur, DPI y animaciones.

**Hybrid UI Lab**

WebView2 Composition Controller, React, Motion, input, foco, escalado y recuperación.

**Desktop Integration Lab**

Window discovery, Shell APIs, iconos, agrupación, monitores y convivencia con Explorer.

**Build & Recovery Lab**

Cargo, Bun, MSVC, instalador, actualizador y recuperación ante fallos.

**Core Product**

Dock, Window Manager y configuración.

**Expansion**

Menu Bar, Dynamic Island, widgets y posteriormente plugins.

#### 7. Fuentes técnicas que debemos conservar como referencia

Estas son algunas de las más importantes de esta revisión:

**Gráficos y ventanas**

- Windows Composition para Rust
- Windows Canvas
- [DirectComposition](https://learn.microsoft.com/en-us/windows/win32/directcomp/directcomposition-portal)
- Recuperación de dispositivos gráficos

**Integración web**

- WebView2: Composition Controller, input y foco
- Eventos y administración de WebView2

**Integración con Windows**

- Application Desktop Toolbars
- SetWinEventHook
- EnumWindows
- Windows Graphics Capture
- Notification Listener

**Distribución**

- Opciones de distribución de aplicaciones Windows
- Packaging, deployment y procesos

---

#### Mi veredicto

El otro análisis ha identificado correctamente los puntos débiles y ahora tenemos una arquitectura mucho más coherente.

Hay una decisión que considero especialmente acertada: **no reemplazar Explorer en la primera versión y no hacer que React controle el escritorio.**

Eso nos permite concentrarnos en construir un producto estable, rápido y visualmente atractivo sin asumir responsabilidades innecesarias sobre Windows.

Antes de escribir el SDD definitivo, yo haría una última cosa: convertir los cuatro laboratorios en especificaciones técnicas independientes, con criterios de aceptación, APIs, riesgos y pruebas.

De esta manera, la IA podrá trabajar en cada laboratorio sin inventar arquitectura, y podremos validar con código real las decisiones que todavía son hipótesis.

Ese sería el siguiente paso natural: dejar de acumular tecnologías en un diagrama y empezar a demostrar que nuestra combinación tecnológica funciona.

**Fuentes:**

1. [windows-rs/docs/crates/windows-composition.md at master · microsoft/windows-rs · GitHub](https://github.com/microsoft/windows-rs/blob/master/docs/crates/windows-composition.md) (github.com)
2. [windows-rs/docs/crates/windows-canvas.md at master · microsoft/windows-rs · GitHub](https://github.com/microsoft/windows-rs/blob/master/docs/crates/windows-canvas.md) (github.com)
3. [windows-rs/crates/libs/composition/readme.md at master · microsoft/windows-rs · GitHub](https://github.com/microsoft/windows-rs/blob/master/crates/libs/composition/readme.md) (github.com)
4. [GitHub - microsoft/windows-rs: Rust for Windows · GitHub](https://github.com/microsoft/windows-rs) (github.com)
5. [windows-rs/docs/readme.md at master · microsoft/windows-rs · GitHub](https://github.com/microsoft/windows-rs/blob/master/docs/readme.md) (github.com)
6. [Handle device removed scenarios in Direct3D 11 - UWP applications | Microsoft Learn](https://learn.microsoft.com/en-us/windows/uwp/gaming/handling-device-lost-scenarios) (learn.microsoft.com)
7. [GitHub - microsoft/windows-rs: Rust for Windows · GitHub](https://github.com/microsoft/windows-rs/) (github.com)
8. [Windows apps--packaging, deployment, and process - Windows apps | Microsoft Learn](https://learn.microsoft.com/en-us/windows/apps/get-started/intro-pack-dep-proc) (learn.microsoft.com)
9. [Notification listener - Windows apps | Microsoft Learn](https://learn.microsoft.com/en-us/windows/apps/develop/notifications/app-notifications/notification-listener) (learn.microsoft.com)
10. [DXGI_ERROR (Winerror.h) - Win32 apps | Microsoft Learn](https://learn.microsoft.com/en-us/windows/win32/direct3ddxgi/dxgi-error) (learn.microsoft.com)
11. [Overview of WebView2 APIs - Microsoft Edge Developer documentation | Microsoft Learn](https://learn.microsoft.com/en-us/microsoft-edge/webview2/concepts/overview-features-apis?tabs=dotnetcsharp) (learn.microsoft.com)
12. [Handling device lost - Windows apps | Microsoft Learn](https://learn.microsoft.com/en-us/windows/apps/develop/win2d/handling-device-lost) (learn.microsoft.com)

---

## #11 · Usuario · 24/11/2026, 7:52:54

De acuerdo, crees que quedaron cabos sueltos por resolver, ya que no nos estamos enfocando en los detalles minusiosos

---

## #12 · ChatGPT · 24/11/2026, 7:52:57 · gpt-6

Sí. Y te diría algo: **todavía quedan cabos sueltos importantes, incluso algunos que pueden obligarnos a modificar la arquitectura si los descubrimos demasiado tarde.**

Hasta ahora hemos trabajado bastante bien el stack tecnológico, pero todavía hemos dedicado más tiempo a decidir qué tecnologías utilizar que a definir exactamente cómo se comportará el producto internamente.

Quiero que hagamos una auditoría de ingeniería, no otra lista de tecnologías.

Voy a separar tres cosas:

- **Decisiones arquitectónicas:** qué debemos decidir antes de desarrollar.
- **Detalles de implementación:** qué debemos especificar para que la IA no tenga que improvisar.
- **Riesgos técnicos:** qué debemos probar porque no podemos garantizar que funcione como esperamos.

Mi criterio será exigente: no consideraría un subsistema terminado simplemente porque ya elegimos una biblioteca para implementarlo.

### 1. Los cabos sueltos que todavía veo

He identificado 16 áreas que merecen una revisión adicional. Algunas son bastante más importantes que otras.

#### 1.2. Los detalles minuciosos que todavía faltan

##### A. Sistema de ventanas y comportamiento del Dock

Crítico

| ID | Tema pendiente | Qué necesitamos especificar |
|---|---|---|
| W01 | Identidad de ventanas | Cómo identificamos una aplicación y sus distintas ventanas. |
| W02 | Agrupación | Una aplicación con 5 ventanas, ¿muestra un icono o cinco? |
| W03 | Z-order | Cómo se comporta el Dock respecto a ventanas normales, topmost y pantalla completa. |
| W04 | Activación | Qué sucede al pulsar un icono de una aplicación activa. |
| W05 | Minimización | Animación, destino y restauración de ventanas. |
| W06 | Ventanas especiales | Diálogos, ventanas auxiliares, tooltips y ventanas invisibles. |
| W07 | Aplicaciones elevadas | Qué podemos detectar y controlar sin privilegios administrativos. |
| W08 | Shell restart | Qué ocurre si Windows reinicia Explorer. |

Hay una cuestión especialmente importante: debemos definir cómo interactúa el Dock con el modelo de ventanas de Windows.

Por ejemplo:

- ¿El Dock permanece visible cuando una aplicación está maximizada?
- ¿Se oculta automáticamente cuando una ventana entra en pantalla completa?
- ¿Puede una aplicación cubrirlo?
- ¿Qué sucede cuando hacemos clic en un icono de una aplicación que ya está abierta?
- ¿Qué pasa cuando hacemos clic otra vez sobre la aplicación activa?

Estas no son decisiones gráficas. Son decisiones de comportamiento del producto.

**También necesitamos definir las propiedades de las ventanas nativas:** `WS_EX_TOOLWINDOW`, `WS_EX_NOACTIVATE`, `WS_EX_TOPMOST`, `WS_EX_TRANSPARENT`, `WM_NCHITTEST` y las reglas de activación.

No utilizaría todas indiscriminadamente. Cada ventana tendrá una política explícita.

##### B. Sistema de entrada e interacción

Crítico

Este apartado prácticamente no lo hemos desarrollado.

| ID | Tema | Decisión pendiente |
|---|---|---|
| I01 | Mouse | Movimiento, clic, doble clic y rueda. |
| I02 | Hit testing | Determinar qué elemento recibe cada interacción. |
| I03 | Mouse passthrough | Permitir atravesar zonas transparentes. |
| I04 | Drag & Drop | Arrastrar aplicaciones, archivos y elementos. |
| I05 | Touch | Soporte para pantallas táctiles. |
| I06 | Gestos | Deslizamientos y gestos multitáctiles. |
| I07 | Teclado | Atajos y navegación. |
| I08 | Foco | Evitar robos de foco entre ventanas. |

Un ejemplo: imaginemos que tenemos una Dynamic Island expandida y un componente React en su interior.

El usuario pulsa una zona transparente. ¿La interacción llega a Windows, al Dock o a WebView2?

Necesitamos un sistema de hit testing unificado.

Mi propuesta sería que el host nativo sea responsable de la distribución de entrada y que WebView2 reciba los eventos únicamente cuando el área interactiva corresponda a su superficie.

##### C. Gestión gráfica y memoria

Crítico

Aquí todavía tenemos detalles importantes.

| ID | Tema | Qué falta |
|---|---|---|
| G01 | GPU ownership | Quién crea y administra los dispositivos gráficos. |
| G02 | Texturas | Formatos, tamaños, caché y liberación. |
| G03 | Texture atlas | Organización de iconos y recursos. |
| G04 | Sincronización | Coordinación entre GPU y CPU. |
| G05 | Surface lifecycle | Creación, actualización y destrucción de superficies. |
| G06 | Device loss | Recuperación completa del dispositivo. |
| G07 | VRAM | Límites y presupuestos de memoria. |
| G08 | Frecuencia | Cómo se decide cuándo animar y cuándo permanecer inactivo. |

Hay una decisión que tomaría desde el principio: **cada recurso gráfico debe tener un propietario y un ciclo de vida explícito.**

Por ejemplo, si desconectamos un monitor:

1. Se detecta el cambio de topología.
2. Se destruyen las superficies asociadas al monitor.
3. Se liberan los recursos que ya no se necesitan.
4. Se recalculan las posiciones.
5. Se reconstruye la composición.

No podemos dejar que cada módulo gestione su propia versión de este procedimiento.

---

#### 1.3. WebView2 y React: todavía hay más detalles

Esta parte es particularmente importante porque queremos reutilizar componentes que ya existen.

| ID | Tema | Qué falta resolver |
|---|---|---|
| H01 | Hosting | Crear y conectar el visual web. |
| H02 | Input | Ratón, teclado, puntero y drag & drop. |
| H03 | Focus | Transiciones de foco entre host y navegador. |
| H04 | DPI | Escalado y rasterización. |
| H05 | Resize | Redimensionamiento sin deformaciones. |
| H06 | Transparencia | Fondo transparente y composición con elementos nativos. |
| H07 | Animaciones | Coordinación de animaciones web y nativas. |
| H08 | Destrucción | Liberación de WebView y referencias COM. |
| H09 | Crash recovery | Recuperación del proceso de navegador. |
| H10 | Seguridad | Orígenes permitidos y mensajes autorizados. |
| H11 | Accesibilidad | Teclado, lectores de pantalla y semántica. |
| H12 | Recursos | Carga de fuentes, imágenes, SVG y shaders web. |

Hay un detalle que quiero destacar: WebView2 dispone de `RootVisualTarget`, `Bounds`, control del escalado y APIs para integrar su árbol visual con el compositor. También expone eventos para el foco y métodos para gestionar la entrada.[1][2]

Pero todavía debemos comprobar cómo se comporta todo esto en nuestro host Rust real.

**No daría por resuelta la integración hasta tener un prototipo con un componente React interactivo dentro de un árbol visual nativo.**

También investigaría IME, escritura en idiomas con composición de caracteres, portapapeles, menús contextuales y accesibilidad. Son detalles que suelen descubrirse demasiado tarde.

---

#### 1.4. Windows y sus particularidades

Aquí tenemos varios cabos sueltos que no deberían quedar para el final.

##### D. Multi-monitor y DPI

Crítico

No basta con detectar los monitores.

Debemos especificar:

- Identificación estable de cada monitor.
- Monitor principal.
- Resolución y frecuencia.
- DPI y escala.
- Área de trabajo disponible.
- Posición del Dock por monitor.
- Comportamiento al desconectar un monitor.
- Comportamiento al cambiar la resolución.
- Monitores verticales.
- Monitores con escalas diferentes.

Utilizaría Per-Monitor DPI Awareness V2 como objetivo de compatibilidad. Windows envía `WM_DPICHANGED` y espera que la aplicación adapte sus dimensiones y posiciones.[3][4][5]

Un escenario de prueba obligatorio sería:

**Configuración de prueba**

**Monitor A**
2560×1440
144 Hz · 100% DPI

**Monitor B**
1920×1080
60 Hz · 150% DPI

El Dock debe conservar el tamaño visual y la calidad de los iconos en ambos monitores.

##### E. Escritorios virtuales

Necesitamos decidir si el Dock:

- Es idéntico en todos los escritorios.
- Cambia sus indicadores según el escritorio.
- Muestra las aplicaciones abiertas en otros escritorios.
- Permite distinguir aplicaciones que están en otro escritorio.
- Cambia su comportamiento al mover ventanas.

No asumiría que podemos controlar todos los aspectos de los escritorios virtuales mediante APIs públicas.

Por ejemplo, `IVirtualDesktopManager` permite consultar si una ventana pertenece al escritorio virtual actual, pero eso no significa que dispongamos de una API pública completa para administrar todas las operaciones de escritorios.[6]

##### F. Integración con la barra de tareas

Ya sabemos que inicialmente conviviremos con Explorer, pero falta especificar:

- Dock inferior o lateral.
- Espacio reservado.
- Autohide.
- Posición de la bandeja del sistema.
- Comportamiento con múltiples monitores.
- Conflictos con otras AppBars.
- Restauración después de reiniciar Explorer.

`SHAppBarMessage` permite registrar barras y negociar sus posiciones, pero la negociación y el estado de autohide necesitan una implementación cuidadosa.[7][8][9]

Mi recomendación es que el primer Dock sea una ventana flotante administrada por nosotros. No lo registraría como AppBar hasta haber validado si realmente necesitamos reservar espacio de trabajo.

##### G. Inicio y ciclo de vida

Todavía debemos diseñar:

- Inicio automático.
- Inicio retrasado.
- Arranque sin mostrar ventanas.
- Reinicio después de un cierre inesperado.
- Cierre desde la bandeja.
- Cierre de sesión.
- Suspensión.
- Reanudación.
- Reinicio de Explorer.
- Actualización mientras está ejecutándose.

También tenemos que decidir qué sucede si el usuario abre dos instancias del programa.

Mi propuesta es un único proceso principal por sesión de usuario, con un mecanismo de instancia única y una comunicación local para enviarle comandos a la instancia existente.

---

#### 1.5. Persistencia, configuración y datos

Importante

Hasta ahora hemos dicho SQLite, pero todavía no hemos diseñado cómo almacenaremos la información.

Necesitamos definir:

| Área | Información |
|---|---|
| Configuración global | Idioma, temas, comportamiento general. |
| Dock | Tamaño, posición, magnificación y animaciones. |
| Monitores | Perfil individual de cada pantalla. |
| Aplicaciones | Rutas, iconos, identificadores y preferencias. |
| Ventanas | Preferencias de agrupación y comportamiento. |
| Temas | Colores, materiales, sombras y transparencias. |
| Widgets | Configuración y estado persistente. |
| Historial | Últimas aplicaciones o elementos utilizados, si se incorpora. |

También hay cinco detalles importantes:

1. Migraciones de base de datos.
2. Versionado del esquema.
3. Recuperación ante archivos corruptos.
4. Exportación e importación de configuraciones.
5. Sincronización de preferencias, si algún día añadimos sincronización en la nube.

No guardaría el estado transitorio de cada animación en SQLite. La base de datos es para información persistente, no para el estado de ejecución.

Separaría:

- `Persistent State`: configuraciones y preferencias.
- `Runtime State`: ventanas abiertas, animaciones, foco y recursos actuales.
- `Derived State`: información que puede reconstruirse desde Windows.

Esta separación ayudará muchísimo a los agentes de IA.

---

#### 1.6. Seguridad y estabilidad

Crítico

Este apartado está prácticamente ausente de nuestra arquitectura inicial.

| ID | Tema | Requisito |
|---|---|---|
| S01 | Privilegios | Ejecutar como usuario normal. |
| S02 | COM | Gestionar correctamente referencias y apartamentos. |
| S03 | IPC | Validar todos los mensajes recibidos. |
| S04 | WebView2 | Restringir orígenes y capacidades. |
| S05 | Archivos | Evitar rutas arbitrarias y traversal. |
| S06 | Actualizador | Verificar firmas e integridad. |
| S07 | Configuración | Recuperar datos inválidos. |
| S08 | Plugins futuros | Aislamiento y permisos. |
| S09 | Crash reporting | Diagnóstico sin recopilar datos innecesarios. |
| S10 | UAC | No solicitar privilegios administrativos permanentemente. |

Hay un detalle técnico especialmente importante: las APIs COM no se deben utilizar desde cualquier hilo arbitrariamente. Cada hilo que interactúe con componentes COM debe tener definido su modelo de apartamento y su ciclo de inicialización.

Esto debe documentarse en nuestra arquitectura de concurrencia.

Tampoco ejecutaría todo el programa como administrador. El Dock debería funcionar con los permisos normales del usuario y aceptar las limitaciones que Windows impone al interactuar con procesos elevados.

---

#### 1.7. Experiencia de usuario y diseño

Importante

Hasta ahora nos hemos centrado mucho en los motores gráficos, pero falta diseñar el comportamiento visual como un sistema coherente.

Necesitamos definir:

- Design tokens.
- Escalas de espaciado.
- Tipografía.
- Jerarquía visual.
- Radios y bordes.
- Sombras.
- Materiales.
- Duraciones de animación.
- Curvas de movimiento.
- Estados hover, pressed, focused y disabled.
- Tema claro y oscuro.
- Reducción de movimiento.
- Accesibilidad.
- Idiomas.

Esto es especialmente importante si combinaremos Rust y React.

No podemos tener dos implementaciones diferentes de los mismos estilos.

Crearía un sistema centralizado de tokens:

```text
design-system/
│
├── tokens/
│   ├── colors.json
│   ├── typography.json
│   ├── spacing.json
│   ├── radii.json
│   ├── shadows.json
│   ├── materials.json
│   └── motion.json
│
├── native/
│   └── generated Rust constants
│
└── web/
    └── generated CSS variables
```

Así, cuando cambiemos el material del Dock, podremos mantener la misma identidad visual en los componentes nativos y React.

---

#### 1.8. Compilación y distribución: detalles que aún faltan

Importante

Ya tenemos Cargo, MSVC, Bun, Vite e Inno Setup, pero necesitamos concretar:

1. Versionado semántico.
2. Build reproducible.
3. Firma Authenticode.
4. Gestión de certificados.
5. Actualizaciones diferenciales o completas.
6. Rollback de versiones.
7. Migración de configuración.
8. Compatibilidad entre versiones.
9. Distribución independiente de Steam.
10. Gestión de WebView2 Runtime.
11. Desinstalación y limpieza.
12. Instalación por usuario o por máquina.

También debemos establecer un manifiesto de release que indique qué versión de cada componente se ha utilizado.

Por ejemplo:

```text
release/
├── application/
│   ├── version.json
│   └── checksums.json
│
├── runtime/
│   └── webview2-policy.json
│
├── resources/
│   └── asset-manifest.json
│
└── installer/
    └── installer-config.json
```

El instalador y el actualizador deben validar las versiones antes de modificar una instalación existente.

---

#### 1.9. Testing y calidad

Crítico

Esta es otra omisión importante.

No tenemos todavía una estrategia completa de pruebas.

Yo utilizaría cinco niveles:

| Nivel | Qué valida |
|---|---|
| Unit tests | Lógica interna de cada crate. |
| Integration tests | Comunicación entre módulos. |
| Windows API tests | Comportamiento real de las APIs del sistema. |
| UI tests | Interacciones y comportamiento visual. |
| Performance tests | CPU, GPU, memoria y latencia. |

Añadiría pruebas específicas para:

- 100, 125, 150 y 200% DPI.
- Uno, dos y tres monitores.
- 60, 120 y 144 Hz.
- GPU integrada y dedicada.
- Suspensión y reanudación.
- Desconexión de monitor.
- Reinicio de Explorer.
- WebView2 cerrado inesperadamente.
- Dispositivo gráfico perdido.
- Ventanas elevadas.
- Aplicaciones UWP y Win32.

No todas estas pruebas deben automatizarse desde el primer día. Algunas requieren máquinas físicas y escenarios controlados.

---

### 2. Otros detalles que no quiero que olvidemos

Hay cuatro temas que merecen un lugar explícito en nuestro diseño.

##### 2.1. El sistema de eventos

No basta con crear un Event Bus.

Debemos definir:

- Eventos síncronos y asíncronos.
- Prioridades.
- Orden de ejecución.
- Cancelación.
- Eventos duplicados.
- Reintentos.
- Suscripciones y desuscripciones.
- Backpressure.
- Protección contra reentradas.

Por ejemplo, `SetWinEventHook` requiere que el hilo que registra el hook tenga un message loop. Sus callbacks pueden experimentar reentradas y debemos proteger el procesamiento frente a ellas.[7][10]

No permitiría que un callback de Windows ejecute operaciones gráficas pesadas directamente.

El callback debería capturar información mínima, enviarla al sistema de eventos y dejar que el subsistema correspondiente procese el cambio.

##### 2.2. Sistema de notificaciones

Tenemos que distinguir entre:

- Notificaciones del propio Shell.
- Notificaciones de Windows.
- Notificaciones de otras aplicaciones.
- Actividades multimedia.
- Actividades persistentes.

El acceso a notificaciones de terceros requiere permisos explícitos y no debe considerarse universalmente disponible.[4][11]

##### 2.3. Sistema de captura

Necesitamos diferenciar:

- DWM Thumbnail para previews.
- Windows Graphics Capture para captura de contenido.
- Capturas estáticas para miniaturas.
- Capturas continuas para efectos especiales.

Windows Graphics Capture tiene un ciclo de vida propio para sus frame pools y dispositivos gráficos. Cuando cambian las dimensiones o el dispositivo, puede ser necesario recrear el frame pool y descartar fotogramas anteriores.[12][13]

No debemos utilizar captura continua para resolver problemas que Composition puede resolver de forma nativa.

##### 2.4. Madurez de las bibliotecas Rust de Microsoft

Una advertencia adicional: las nuevas bibliotecas son prometedoras, pero su ecosistema todavía está evolucionando.

El boletín de Microsoft del 19 de noviembre de 2026 reconoce que existen experiencias de migración exitosas y dificultades de actualización relacionadas con cambios en metadatos, tipos e interfaces.[6][13]

Por eso establecería:

- Versiones exactas.
- `Cargo.lock` obligatorio.
- Actualizaciones controladas.
- Pruebas de compilación antes de actualizar.
- Adaptadores propios para las APIs que utilicemos.

No dejaría que un agente actualice indiscriminadamente las dependencias principales.

---

### 3. Priorización: qué debemos resolver antes de programar

No quiero que terminemos intentando investigar 40 temas durante meses antes de escribir una sola línea de código.

Hay que distinguir qué decisiones condicionan toda la arquitectura y cuáles pueden resolverse mientras construimos.

Prioridad de ingeniería

**P0 — Bloqueantes**
Antes del desarrollo principal

- Compositor y ownership de recursos gráficos.
- Integración WebView2 Composition.
- Modelo de procesos y concurrencia.
- Modelo de ventanas y entrada.
- Multi-monitor y DPI.
- Convivencia con Explorer.
- Recuperación gráfica.
- Pipeline de compilación.

---

**P1 — Necesarios para una V1 estable**
Durante los laboratorios

- Persistencia y migraciones.
- Gestión de aplicaciones e iconos.
- Sistema de temas.
- Accesibilidad.
- Seguridad del puente React-Rust.
- Actualizaciones.
- Logging y diagnóstico.
- Testing automatizado.

---

**P2 — Evolución del producto**
Después de la primera versión

- Plugins.
- Sincronización en la nube.
- Dynamic Island avanzada.
- Widgets de terceros.
- Escritorios virtuales avanzados.
- Integración profunda con notificaciones.
- Personalización avanzada del Shell.

### 4. Qué documentos técnicos nos faltan

Esta es probablemente la parte más importante para trabajar con IA.

No basta con tener `SYSTEM_OVERVIEW.md` y `CODING_RULES.md`. Necesitamos especificaciones concretas que eviten interpretaciones diferentes entre agentes.

Crearía los siguientes documentos:

| Documento | Contenido |
|---|---|
| `GRAPHICS_SPEC.md` | Compositor, superficies, GPU y recursos. |
| `WINDOWS_SPEC.md` | Ventanas, estilos, activación y z-order. |
| `INPUT_SPEC.md` | Ratón, teclado, foco y hit testing. |
| `DISPLAY_SPEC.md` | Monitores, DPI y coordenadas. |
| `WEBVIEW_SPEC.md` | Hosting, input, ciclo de vida y recuperación. |
| `PROCESS_MODEL.md` | Hilos, procesos, COM y comunicación. |
| `EVENT_CONTRACTS.md` | Eventos, comandos y orden de procesamiento. |
| `STATE_MODEL.md` | Estado persistente, transitorio y derivado. |
| `RECOVERY_SPEC.md` | Recuperación ante fallos. |
| `SECURITY_SPEC.md` | Privilegios, permisos y límites de confianza. |
| `TASKBAR_SPEC.md` | Explorer, AppBar y comportamiento del Dock. |
| `PERFORMANCE_SPEC.md` | Métricas y objetivos verificables. |
| `BUILD_SPEC.md` | Compilación, recursos y empaquetado. |
| `UPDATE_SPEC.md` | Actualizaciones, firma y rollback. |
| `TEST_PLAN.md` | Matriz de pruebas. |
| `DESIGN_SYSTEM.md` | Tokens compartidos entre Rust y React. |

Cada documento debe contener cuatro secciones obligatorias:

1. Responsabilidades.
2. Interfaces y contratos.
3. Restricciones y casos límite.
4. Criterios de aceptación.

Así podremos darle a un agente un documento específico y pedirle que implemente una funcionalidad sin que tenga que inventar cómo se conecta con el resto.

---

### 5. Mi evaluación final

Auditoría del proyecto

Sólida
**Dirección tecnológica**
Rust, composición nativa y React selectivo.

Parcial
**Arquitectura**
Faltan contratos e implementación de subsistemas.

Pendiente
**Validación técnica**
Todavía no tenemos PoC ni benchmarks propios.

Pendiente
**Especificación**
Falta convertir decisiones en documentación ejecutable.

Mi conclusión es que sí: todavía tenemos bastantes detalles por resolver, pero ahora sabemos exactamente dónde buscarlos.

**Hay algo que quiero evitar a toda costa:** empezar a desarrollar el Dock y descubrir posteriormente que la gestión de ventanas, el foco, la composición de WebView2 o el escalado DPI requieren rehacer partes importantes del núcleo.

Por eso no empezaría todavía con el producto completo.

#### 6. Lo que haría a continuación

Mi recomendación es realizar una última etapa de investigación denominada:

**Engineering Deep Dive — Desktop Shell**

La dividiría en seis investigaciones especializadas:

1. Windows Windowing & Shell Integration.
2. Graphics, Composition & GPU Resource Management.
3. Hybrid UI: Rust + WebView2 + React.
4. Concurrency, Events, IPC & Recovery.
5. Build, Security, Installation & Updates.
6. Performance, Testing & Quality Engineering.

El resultado no sería otro documento lleno de recomendaciones generales. Sería una especificación técnica con APIs concretas, contratos, limitaciones conocidas, casos límite y pruebas de aceptación.

**Y quiero proponerte una regla para todo el proyecto:** ningún subsistema se considera terminado hasta que tenga una especificación, una implementación comprobable y pruebas que demuestren que cumple su contrato.

Así podremos utilizar agentes de IA para desarrollar en paralelo sin convertir nuestro proyecto en un conjunto de soluciones improvisadas.

Ese nivel de detalle es el que creo que necesitamos para construir algo realmente superior a MyDockFinder.

**Fuentes:**

1. [CoreWebView2CompositionController | Microsoft Learn](https://learn.microsoft.com/en-us/microsoft-edge/webview2/reference/winrt/microsoft_web_webview2_core/corewebview2compositioncontroller?view=webview2-winrt-1.0.4255-prerelease) (learn.microsoft.com)
2. [Overview of WebView2 APIs - Microsoft Edge Developer documentation | Microsoft Learn](https://learn.microsoft.com/th-th/microsoft-edge/webview2/concepts/overview-features-apis?tabs=dotnetcsharp) (learn.microsoft.com)
3. [Función SetWinEventHook (winuser.h) - Win32 apps | Microsoft Learn](https://learn.microsoft.com/es-es/windows/win32/api/winuser/nf-winuser-setwineventhook) (learn.microsoft.com)
4. [Notification listener - Windows apps | Microsoft Learn](https://learn.microsoft.com/en-us/windows/uwp/design/shell/tiles-and-notifications/notification-listener) (learn.microsoft.com)
5. [Mensaje de WM_DPICHANGED (WinUser.h) - Win32 apps | Microsoft Learn](https://learn.microsoft.com/es-es/windows/win32/hidpi/wm-dpichanged) (learn.microsoft.com)
6. [IVirtualDesktopManager::IsWindowOnCurrentVirtualDesktop (shobjidl_core.h) - Win32 apps | Microsoft Learn](https://learn.microsoft.com/en-us/windows/win32/api/shobjidl_core/nf-shobjidl_core-ivirtualdesktopmanager-iswindowoncurrentvirtualdesktop) (learn.microsoft.com)
7. [SetWinEventHook function (winuser.h) - Win32 apps | Microsoft Learn](https://learn.microsoft.com/en-us/windows/win32/api/winuser/nf-winuser-setwineventhook) (learn.microsoft.com)
8. [ABM_QUERYPOS message (Shellapi.h) - Win32 apps | Microsoft Learn](https://learn.microsoft.com/en-us/windows/desktop/shell/abm-querypos) (learn.microsoft.com)
9. [Using Application Desktop Toolbars - Win32 apps | Microsoft Learn](https://learn.microsoft.com/en-us/windows/win32/shell/application-desktop-toolbars) (learn.microsoft.com)
10. [Registering a Hook Function - Win32 apps | Microsoft Learn](https://learn.microsoft.com/en-us/windows/win32/winauto/registering-a-hook-function) (learn.microsoft.com)
11. [UserNotificationListener Class (Windows.UI.Notifications.Management) - Windows apps | Microsoft Learn](https://learn.microsoft.com/en-us/uwp/api/windows.ui.notifications.management.usernotificationlistener?view=winrt-26100) (learn.microsoft.com)
12. [SetWinEventHook function (winuser.h) - Win32 apps | Microsoft Learn](https://learn.microsoft.com/en-us/windows/desktop/api/winuser/nf-winuser-setwineventhook) (learn.microsoft.com)
13. [Direct3D11CaptureFramePool Class (Windows.Graphics.Capture) - Windows apps | Microsoft Learn](https://learn.microsoft.com/en-us/uwp/api/windows.graphics.capture.direct3d11captureframepool?view=winrt-26100) (learn.microsoft.com)

---

## #13 · Usuario · 24/11/2026, 7:54:50

De acuerdo trata de cubrir todo eos puntos por favor, rescata informacion y trata de buscar las mejores formas optimas de r ealizarlo por favor

---

## #14 · ChatGPT · 24/11/2026, 7:54:51 · gpt-6

### Engineering Deep Dive — Desktop Shell

Vamos a llevar la investigación a un nivel más cercano al de un equipo de ingeniería que está preparando un producto comercial para Windows.

Mi objetivo no es acumular bibliotecas ni proponer tecnologías porque sean modernas. Quiero que terminemos con una arquitectura que tenga estas propiedades\:

1. **Rendimiento nativo\:** utilizar Windows y Rust para las operaciones que necesitan velocidad, precisión y bajo consumo.
2. **Flexibilidad visual\:** aprovechar React, Motion, GSAP y otros componentes web sin convertir todo el programa en una aplicación web.
3. **Estabilidad\:** evitar que un fallo de un componente visual derribe todo el escritorio.
4. **Mantenibilidad\:** permitir que varios agentes de IA desarrollen módulos independientes sin interferir entre sí.
5. **Distribución profesional\:** producir un instalador Windows fiable, actualizable y verificable.
6. **Evolución\:** poder añadir funcionalidades durante años sin tener que reconstruir la arquitectura.

Voy a distinguir las decisiones que recomiendo, las tecnologías que debemos comparar y los puntos que necesitan pruebas reales. No consideraremos una API viable simplemente porque exista documentación.

La investigación estará organizada en seis áreas, y al final consolidaré todo en una arquitectura y un plan de implementación.

### 2\. Graphics, Composition &amp; GPU Resource Management

Esta es la primera investigación y una de las más importantes.

#### 2.1. La elección del motor gráfico

He encontrado una distinción que debemos establecer definitivamente\:

- Windows Composition es un sistema de composición retenida.
- Windows Canvas es un sistema de dibujo 2D inmediato.
- Direct3D es una API de gráficos de bajo nivel.
- DWM es el compositor del escritorio de Windows.

No son cuatro alternativas equivalentes.

La documentación de Microsoft explica que Composition conserva un árbol de objetos visuales y permite modificar sus propiedades sin volver a dibujar toda la escena. Canvas, por el contrario, ejecuta instrucciones de dibujo cuando necesitamos generar contenido.[1][2][3]

#### Arquitectura gráfica recomendada

**Rust Scene Runtime**

Scene graph · Animation state · Resource ownership

**Windows.UI.Composition**

(Compositor principal)

Visual tree · Brushes · Shapes · Transforms · Implicit animations

**Direct2D / Canvas**

Geometría, iconos, texto y dibujo personalizado.

**Direct3D 11**

Texturas, procesamiento y efectos GPU especializados.

**DWM**

Composición final de las ventanas del escritorio.

##### ¿Direct3D 11 o Direct3D 12?

Mi elección inicial sería Direct3D 11.

No porque Direct3D 12 sea inferior, sino porque\:

- Nuestro objetivo principal no es crear un videojuego.
- No necesitamos administrar manualmente una compleja infraestructura de colas y sincronización GPU para cada icono.
- Direct2D y Windows Canvas ya utilizan una infraestructura compatible con Direct3D 11.
- La integración con Composition es una prioridad mayor que el control absoluto de la GPU.

Direct3D 12 quedaría reservado para una futura prueba si descubrimos un efecto que realmente lo justifique.

Tampoco utilizaría dos dispositivos gráficos independientes sin necesidad. Establecería un propietario central del dispositivo y adaptadores para los sistemas que necesiten consumirlo.

#### 2.2. Cómo dibujaremos el Dock

Un Dock típico puede tener\:

- 15–30 iconos.
- Indicadores de aplicaciones.
- Sombras.
- Fondos.
- Reflejos.
- Animaciones de magnificación.
- Tooltips.
- Previsualizaciones.

No necesitamos redibujar todos esos elementos continuamente.

Cada icono puede ser un `SpriteVisual` dentro de un `ContainerVisual`\.

Ejemplo conceptual\:

```text
DockRoot
│
├── BackgroundVisual
│
├── IconContainer
│   ├── FinderVisual
│   ├── BrowserVisual
│   ├── MusicVisual
│   ├── EditorVisual
│   └── ...
│
├── IndicatorContainer
│
├── SeparatorVisual
│
└── TooltipContainer
```

Cuando el cursor se aproxima a un icono, calculamos las escalas de los elementos afectados y actualizamos sus propiedades.

El compositor se encarga del movimiento visual.

##### Magnificación

Utilizaría una función de influencia basada en la distancia entre el cursor y el centro de cada icono.

Por ejemplo\:

\[
s_i = 1 + A \cdot e^{-\frac{d_i^2}{2\sigma^2}}
\]

Donde\:

- \(s_i\)\: escala del icono.
- \(A\)\: magnificación máxima.
- \(d_i\)\: distancia al cursor.
- \(\sigma\)\: radio de influencia.

La función se calcula en Rust, pero la transformación se aplica al visual de Composition.

No necesitamos que React participe en este proceso.

#### 2.3. Sistema de animaciones

Aquí hay una corrección importante respecto a nuestra propuesta anterior.

`windows-animation` es un wrapper de Windows Animation Manager. Calcula valores interpolados, pero no dibuja. Su integración documentada con `IDCompositionAnimation` no equivale a una integración directa con `Windows.UI.Composition`\.[1][4]

Por eso utilizaría tres mecanismos diferenciados\:

| Mecanismo | Uso |
|--------|--------|
| Composition animations | Opacidad, escala, posición y transformaciones retenidas. |
| Rust animation runtime | Física, springs, estados y cálculos dinámicos. |
| React Motion / GSAP | Secuencias y animaciones web especializadas. |

No intentaría sincronizar cada frame de GSAP con cada frame de Composition. Cada entorno debe animar su propio contenido.

#### 2.4. GPU Resource Manager

Crearía un módulo exclusivo\:

```text
graphics/
├── device/
│   ├── device_manager.rs
│   ├── adapter_selection.rs
│   └── device_recovery.rs
│
├── resources/
│   ├── texture_cache.rs
│   ├── bitmap_cache.rs
│   ├── font_cache.rs
│   └── resource_registry.rs
│
├── composition/
│   ├── scene.rs
│   ├── visual_factory.rs
│   └── surface_manager.rs
│
├── animation/
│   ├── spring.rs
│   ├── transition.rs
│   └── animation_scheduler.rs
│
└── diagnostics/
    ├── gpu_metrics.rs
    └── frame_metrics.rs
```

Cada recurso tendrá\:

- Identificador.
- Propietario.
- Tamaño.
- Formato.
- Referencias activas.
- Estado.
- Política de liberación.

No permitiría que los módulos de funcionalidades creen dispositivos D3D arbitrariamente.

##### Política de recursos

| Recurso | Estrategia |
|--------|--------|
| Iconos de aplicaciones | Caché persistente de archivos + caché GPU. |
| Iconos del sistema | Caché por identidad y versión. |
| Fuentes | Compartidas y reutilizables. |
| Shaders | Compilados y cacheados. |
| Previews | Liberación al dejar de utilizarse. |
| Superficies de monitores | Recreación cuando cambia la topología. |

##### Recuperación de GPU

Implementaría una máquina de estados\:

```text
READY
  ↓
DEVICE_REMOVED
  ↓
STOP_SUBMISSIONS
  ↓
RELEASE_GPU_RESOURCES
  ↓
RECREATE_DEVICE
  ↓
RECREATE_SURFACES
  ↓
RESTORE_VISUALS
  ↓
READY
```

Windows documenta la recuperación de Direct3D cuando cambia el adaptador, se reinicia el controlador o el dispositivo deja de estar disponible.[5][6]

**Decisión\:** mantener el estado lógico de la escena separado de los recursos GPU. Así podemos reconstruir las texturas y superficies sin perder el estado del Dock.

---

### 3\. Windows Windowing &amp; Shell Integration

Esta es posiblemente la parte que más trabajo nos dará después del motor gráfico.

Nuestro producto no puede limitarse a mostrar iconos. Tiene que entender las aplicaciones y ventanas de Windows.

#### 3.1. Window Discovery Engine

Utilizaría un sistema híbrido de descubrimiento y reconciliación.

#### Window Discovery

**Windows Event Sources**

SetWinEventHook + Initial Enumeration

**Event Normalizer**

Normalización de HWND, PID y tipos de eventos.

**Window Registry**

Estado actual de las ventanas conocidas.

**Classifier**

Clasificación de ventanas.

**Identity Resolver**

Identidad de aplicaciones.

**Application Model**

Agrupación y estado del Dock.

`EnumWindows` permite enumerar las ventanas superiores y `SetWinEventHook` notifica cambios. Pero debemos tener en cuenta que `EnumWindows` no enumera todas las ventanas hijas y, desde Windows 8, su comportamiento se limita a las ventanas superiores de aplicaciones de escritorio.[6][7]

##### Eventos que registraría

- `EVENT_OBJECT_CREATE`
- `EVENT_OBJECT_DESTROY`
- `EVENT_OBJECT_SHOW`
- `EVENT_OBJECT_HIDE`
- `EVENT_OBJECT_LOCATIONCHANGE`
- `EVENT_SYSTEM_FOREGROUND`
- `EVENT_SYSTEM_MINIMIZESTART`
- `EVENT_SYSTEM_MINIMIZEEND`

No procesaría todos los eventos con el mismo nivel de prioridad.

Los cambios de foco deben tener prioridad alta. Los cambios de posición pueden agruparse para evitar procesar cientos de actualizaciones innecesarias durante un movimiento.

##### Reconciliación

Los eventos no serán nuestra única fuente de verdad.

Realizaría una enumeración inicial y reconciliaciones periódicas, además de reconciliaciones después de\:

- Reanudación del sistema.
- Reinicio de Explorer.
- Cambio de sesión.
- Pérdida de eventos.
- Recuperación del proceso.

Esto evita que el registro interno quede desactualizado.

#### 3.2. Identidad de aplicaciones

Aquí hay un error que quiero evitar: utilizar el nombre del `.exe` como identificador universal.

Dos aplicaciones pueden tener ejecutables con el mismo nombre. Una aplicación puede tener procesos auxiliares y múltiples ventanas.

Utilizaría una identidad compuesta\:

```rust
struct ApplicationIdentity {
    executable_path: Option<String>,
    package_family: Option<String>,
    app_user_model_id: Option<String>,
    publisher: Option<String>,
    process_group: Option<String>,
}
```

Esto es un modelo conceptual. En la implementación, los identificadores se normalizarán y se utilizarán claves estables con reglas de precedencia.

La identidad de una ventana será independiente\:

```rust
struct WindowIdentity {
    hwnd: isize,
    process_id: u32,
    thread_id: u32,
    owner: Option<isize>,
    application_id: ApplicationId,
}
```

El `HWND` es una referencia temporal a una ventana, no un identificador persistente. Debemos validar que sigue siendo válido antes de utilizarlo y evitar conservarlo después de destruir la ventana.

#### 3.3. Agrupación de ventanas

Mi recomendación inicial\:

- Una aplicación genera un icono en el Dock.
- Sus ventanas se agrupan bajo ese icono.
- El usuario puede elegir entre mostrar una ventana o todas.
- Los indicadores muestran cuántas ventanas tiene abiertas.
- La ventana activa se distingue visualmente.

La agrupación debe ser configurable\:

```text
DockGroupingMode:
    Application
    IndividualWindow
    ApplicationWithWindowCount
```

#### 3.4. Activación de ventanas

No utilizaría una única operación para todos los casos.

El comportamiento debe considerar\:

- Si la ventana está minimizada.
- Si ya está activa.
- Si está en otro escritorio virtual.
- Si pertenece a otra sesión.
- Si tiene un diálogo modal.
- Si está bloqueada o no responde.

Una operación de activación debe devolver un resultado explícito\:

```rust
enum ActivationResult {
    Activated,
    Restored,
    AlreadyForeground,
    RequiresUserInteraction,
    WindowUnavailable,
    AccessDenied,
}
```

No debemos asumir que `SetForegroundWindow` siempre tendrá éxito. Windows impone restricciones para evitar que las aplicaciones roben el foco.

#### 3.5. Previsualizaciones

Aquí elegiría DWM Thumbnails como primera alternativa.

`DwmRegisterThumbnail` y `DwmUpdateThumbnailProperties` permiten mostrar una representación de otra ventana dentro de una ventana destino. No necesitamos capturar manualmente cada fotograma para una previsualización básica.[2][3]

Windows Graphics Capture quedaría para casos donde necesitemos procesamiento adicional.

Esta distinción nos permitirá reducir trabajo y memoria.

#### 3.6. Barra de tareas y Explorer

La integración AppBar debe ser opcional.

Microsoft proporciona `SHAppBarMessage` para registrar barras, retirar registros y negociar posiciones. El sistema también puede ajustar el rectángulo solicitado para evitar conflictos con otras barras.[1][8][4]

Mi decisión\:

- V1: Dock flotante, sin reemplazar Explorer.
- V1.1: Autohide propio.
- V1.2: AppBar opcional, después de pruebas.
- V2: Coordinación avanzada con el escritorio.

No intentaría implementar un reemplazo de la barra de tareas completa.

---

### 4\. Hybrid UI — Rust + WebView2 + React

Aquí quiero detenerme un momento porque esta es una de las características más interesantes de nuestro proyecto.

No queremos React para todo. Queremos poder utilizar componentes React que ya conocemos, sin reescribirlos en Rust.

La solución debe funcionar como un sistema de alojamiento de componentes.

#### 4.1. Hybrid UI Host

Crearía un crate dedicado\:

```text
crates/
└── hybrid-ui/
    ├── host/
    ├── controller/
    ├── component_registry/
    ├── bridge/
    ├── input/
    ├── focus/
    ├── lifecycle/
    ├── recovery/
    └── security/
```

Su trabajo no será desarrollar interfaces. Su trabajo será administrar componentes web.

Cada componente tendrá una definición\:

```typescript
interface ComponentDefinition {
  id: string;
  version: number;
  entrypoint: string;
  preferredSize: {
    width: number;
    height: number;
  };
  capabilities: string[];
  fallback: string;
}
```

Ejemplo\:

```typescript
const audioVisualizer = {
  id: "audio-visualizer",
  version: 1,
  entrypoint: "/components/audio-visualizer",
  preferredSize: {
    width: 320,
    height: 160
  },
  capabilities: [
    "audio-data",
    "animation"
  ],
  fallback: "native-audio-indicator"
};
```

El registro permite que Rust solicite un componente sin conocer sus detalles internos.

#### 4.2. Integración de superficies

La API `CoreWebView2CompositionController` expone `RootVisualTarget`, que admite un `IDCompositionVisual` o un `Windows.UI.Composition.ContainerVisual`\.

También requiere administrar sus dimensiones mediante `Bounds` y gestionar el dispositivo de composición correspondiente.[9][10]

Para nuestro diseño elegiría\:

- Una instancia de WebView2 para cada superficie web independiente que necesite composición.
- Un árbol visual nativo para alojarla.
- Un registro de instancias.
- Un mecanismo de montaje y desmontaje.
- Un host de contenido local.

No crearía un WebView2 por cada pequeño componente React.

Por ejemplo, un reproductor multimedia puede contener varios componentes React dentro de una sola superficie\:

```text
WebView Instance: MediaPanel
│
└── React Application
    ├── AlbumArtwork
    ├── AudioVisualizer
    ├── PlaybackControls
    └── TrackInformation
```

Esto reduce la proliferación de instancias y permite reutilizar recursos.

#### 4.3. Comunicación tipada

No permitiría que React ejecute funciones nativas arbitrarias.

Diseñaría un protocolo\:

```typescript
interface BridgeRequest<T> {
  id: string;
  version: number;
  type: string;
  payload: T;
}

interface BridgeResponse<T> {
  id: string;
  success: boolean;
  payload?: T;
  error?: {
    code: string;
    message: string;
  };
}
```

Ejemplo de comunicación\:

```text
React
  │
  │ dock.get_state
  ▼
Bridge Validator
  │
  ▼
Rust Command Router
  │
  ▼
Dock Service
  │
  ▼
Response
  │
  ▼
React
```

Los comandos tendrán\:

- Identificador.
- Versión del contrato.
- Payload validado.
- Tiempo límite.
- Respuesta.
- Manejo de errores.

Para generar los tipos compartidos evaluaría `specta` o un esquema JSON Schema generado desde contratos centrales. La decisión final debe considerar las versiones y compatibilidad de las bibliotecas, no solo su comodidad.

#### 4.4. Entrada, foco y escalado

WebView2 dispone de métodos específicos para enviar eventos de ratón y puntero al controlador de composición, y de eventos para gestionar el cursor y el foco.[10][4]

Nuestro host debe administrar\:

1. Hit testing.
2. Captura del ratón.
3. Movimiento fuera de la superficie.
4. Foco de teclado.
5. Tab navigation.
6. Cambio de DPI.
7. Cambio de tamaño.
8. Cancelación de gestos.
9. Liberación de captura.

El reenvío de eventos tendrá una sola ruta de entrada, para evitar que el mismo clic llegue simultáneamente al Dock y al componente web.

#### 4.5. Recuperación de WebView2

Microsoft documenta el evento `ProcessFailed` y recomienda recargar o recrear los controles afectados según el tipo de fallo.[11]

Implementaría\:

```text
WEB_READY
    |
    v
PROCESS_FAILED
    |
    v
ISOLATE_FAILED_INSTANCE
    |
    v
RELEASE_CONTROLLER
    |
    v
RECREATE_WEBVIEW
    |
    v
RESTORE_COMPONENT_STATE
    |
    v
WEB_READY
```

Si falla el navegador, el Dock continúa funcionando.

Los componentes web deben tener un fallback nativo o una presentación degradada cuando sean críticos para la experiencia.

#### 4.6. Seguridad

Utilizaría\:

- Contenido local.
- Origen permitido.
- Navegación restringida.
- Desactivación de recursos remotos no autorizados.
- Comandos tipados.
- Validación de argumentos.
- Permisos por componente.
- Control del acceso a archivos.
- Límites de frecuencia.
- Sin evaluación de código nativo arbitrario.

También separaría los permisos de cada componente.

Un visualizador musical no debería tener permiso para modificar configuraciones del sistema operativo.

---

### 5\. Concurrency, Events, IPC &amp; Recovery

Esta área es fundamental para que la IA no produzca código lleno de bloqueos, carreras y llamadas a Windows desde hilos incorrectos.

#### 5.1. Modelo de hilos

No utilizaría Tokio para controlar todo el ciclo de vida de la interfaz.

Tokio es excelente para operaciones asíncronas, pero las ventanas y los objetos COM tienen requisitos específicos.

La documentación de Microsoft explica que un apartamento STA necesita un message loop y que bloquearlo mediante esperas tradicionales puede provocar deadlocks. También explica que los objetos COM tienen reglas de acceso según el apartamento al que pertenecen.[2]

Propondría\:

#### Threading Model

**UI / Windows Thread — STA**

HWND · Message Loop · Composition · Input · WebView2 host

---

**Event Processing**

Normalización, clasificación y actualización del estado.

---

**Background Workers**

Iconos, descubrimiento de aplicaciones, archivos y tareas lentas.

---

**Async Runtime**

Operaciones I/O y tareas asíncronas que realmente lo necesiten.

No establecería un número fijo de hilos para todo.

Utilizaría\:

- Un hilo propietario de ventanas y composición.
- Trabajadores para tareas de CPU e I/O.
- Un runtime asíncrono para operaciones apropiadas.
- Colas acotadas para comunicación.

La regla fundamental es que los objetos de UI se modifiquen desde su hilo propietario.

#### 5.2. Event Bus

Crearía un sistema de eventos tipados\:

```rust
enum ShellEvent {
    WindowCreated(WindowId),
    WindowDestroyed(WindowId),
    ForegroundChanged(WindowId),
    DisplayTopologyChanged,
    DpiChanged(DisplayId, u32),
    ExplorerRestarted,
    GpuDeviceLost,
    WebViewProcessFailed(ComponentId),
}
```

Los eventos de producción tendrán sus propios payloads y versiones. Este enum representa solamente la estructura conceptual.

También definiría\:

- Eventos efímeros.
- Eventos persistentes.
- Comandos.
- Consultas.
- Notificaciones de estado.

No todo debe pasar por un Event Bus global.

Por ejemplo, una operación que actualiza un visual debe utilizar un canal específico del subsistema gráfico, no publicar un evento global cada frame.

#### 5.3. Backpressure y eventos duplicados

Windows puede generar muchos eventos de posición mientras se mueve una ventana.

Si procesamos cada uno individualmente, podemos generar una cola innecesaria.

Aplicaría\:

- Coalescing para eventos de posición.
- Deduplicación para eventos repetidos.
- Prioridades para eventos críticos.
- Colas acotadas.
- Cancelación de tareas obsoletas.
- Reconciliación cuando se pierdan actualizaciones.

Ejemplo\:

```text
Window moved:
  10:00:00.001
  10:00:00.004
  10:00:00.007
  10:00:00.010
  10:00:00.013

             ↓

    Latest position only
```

Esto es especialmente importante para el Dock.

#### 5.4. ¿Cuándo utilizar IPC?

Inicialmente no crearía una arquitectura de microservicios.

Pero sí definiría desde el principio un protocolo IPC preparado para futuras separaciones.

Utilizaría Named Pipes para comunicaciones locales entre procesos Windows cuando necesitemos\:

- Reiniciar un componente aislado.
- Añadir un servicio auxiliar.
- Gestionar actualizaciones.
- Integrar herramientas de diagnóstico.

No usaría HTTP local para comunicar los módulos internos.

El proceso principal mantendría la autoridad sobre el estado.

#### 5.5. Supervisor y recuperación

Crearía un supervisor interno\:

```text
Supervisor
│
├── Graphics Supervisor
├── WebView Supervisor
├── Window Discovery Supervisor
├── Persistence Supervisor
└── Application Lifecycle Supervisor
```

Cada subsistema debe informar\:

- Estado.
- Último heartbeat cuando corresponda.
- Errores.
- Operaciones pendientes.
- Recursos asociados.
- Capacidad de recuperación.

Pero no reiniciaría automáticamente un módulo por cualquier error.

Cada error tendrá una política\:

| Error | Acción |
|--------|--------|
| Fallo de icono | Reintentar o utilizar icono genérico. |
| Error de base de datos | Recuperación y modo de solo lectura si procede. |
| WebView2 crash | Recrear la instancia afectada. |
| GPU device loss | Reconstruir recursos gráficos. |
| Explorer restart | Volver a descubrir ventanas. |
| Monitor desconectado | Recalcular composición. |
| Fallo del proceso principal | Cierre seguro y reinicio controlado, si existe supervisor externo. |

Una limitación importante: un supervisor dentro del propio proceso no puede recuperar ese proceso si este se bloquea completamente. Para una recuperación real del proceso principal, en una versión posterior introduciría un pequeño proceso watchdog.

---

### 6\. Build, Security, Installation &amp; Updates

Ahora pasamos a algo que muchas veces se deja para el final: cómo entregaremos el producto.

Quiero que podamos generar una versión instalable de forma automática y reproducible.

#### 6.1. Stack de compilación

#### Windows Build Pipeline

**Git Repository**

Rust Workspace · React · Assets · Shaders

**Bun + Vite**

Build frontend.

**Cargo + MSVC**

Build nativo.

**Validation**

Tests · Clippy · Security · Resource validation

**Release Artifacts**

EXE · Resources · Manifest · Checksums · Symbols

**Inno Setup**

Installer.

**SteamPipe**

Steam release.

Utilizaría `x86_64-pc-windows-msvc` como plataforma principal.

El target ARM64 lo incorporaría cuando el producto tenga suficiente madurez.

##### Una corrección importante sobre el tamaño

No intentaría conseguir un ejecutable de tamaño mínimo a costa de sacrificar diagnóstico.

Mantendría dos perfiles\:

| Perfil | Características |
|--------|--------|
| Release | LTO, optimización, sin información de depuración distribuida. |
| Diagnostic Release | Optimización con símbolos PDB y trazas de diagnóstico. |

Los PDB se conservarán como artefactos privados asociados a cada versión.

#### 6.2. Dependencias y reproducibilidad

Fijaría\:

- `rust-toolchain.toml`\.
- `Cargo.lock`\.
- `bun.lock`\.
- Versiones de WebView2 SDK.
- Versiones de Windows SDK.
- Versiones de herramientas de instalación.
- Versiones de shaders y assets.

No permitiría que una compilación de producción descargue dependencias sin una resolución bloqueada.

También incorporaría escaneo de dependencias y revisión de licencias.

#### 6.3. Instalador

Inno Setup es suficiente para comenzar.

Prepararía dos modos\:

- Instalación por usuario.
- Instalación por máquina, opcional y con los privilegios correspondientes.

No obligaría a ejecutar el Dock como administrador.

El instalador debe gestionar\:

- Archivos del programa.
- Recursos.
- Inicio automático.
- Accesos directos.
- Configuración.
- Desinstalación.
- Migración de versiones.

La configuración del usuario debe mantenerse fuera del directorio de instalación.

#### 6.4. Actualizador

Esta parte la diseñaría como un subsistema independiente.

```text
update/
├── manifest/
├── downloader/
├── verifier/
├── staging/
├── installer/
├── rollback/
└── recovery/
```

El flujo sería\:

1. Consultar un manifiesto de versión.
2. Verificar compatibilidad.
3. Descargar los artefactos.
4. Validar su integridad.
5. Verificar las firmas.
6. Preparar una instalación temporal.
7. Cerrar o coordinar el proceso principal.
8. Aplicar la actualización.
9. Ejecutar una comprobación de salud.
10. Restaurar la versión anterior si falla.

No implementaría un actualizador que sobrescriba directamente archivos mientras están en uso.

Utilizaría un pequeño ejecutable auxiliar independiente para ejecutar la actualización.

#### 6.5. Firma digital

La firma digital no será opcional para una distribución comercial.

Microsoft recomienda Authenticode, SHA-256 y sellado de tiempo RFC 3161. También recomienda firmar los ejecutables, DLL, instalador y desinstalador, no únicamente el paquete principal.[5][12]

Mantendría los certificados y claves fuera del repositorio.

Para CI utilizaría secretos protegidos y permisos mínimos.

---

### 7\. Performance, Testing &amp; Quality Engineering

Esta es la última investigación, pero no la menos importante.

Quiero que nuestra aplicación pueda demostrar con datos que consume pocos recursos.

No basta con mirar el Administrador de tareas y decir que utiliza poca CPU.

#### 7.1. Objetivos de rendimiento

Establecería estos objetivos iniciales para una máquina de referencia.

Metas de ingeniería propuestas; no son resultados medidos ni garantías de rendimiento.

| Métrica | Objetivo inicial |
|--------|--------|
| CPU en reposo | Menos del 1% promedio |
| Animaciones | 60–144 FPS según monitor |
| Frame time a 60 Hz | Menos de 16,67 ms |
| Frame time a 144 Hz | Menos de 6,94 ms |
| Respuesta de interacción | p95 inferior a 16 ms |
| Renderizado inactivo | Sin bucle continuo innecesario |
| React inactivo | Sin actividad periódica propia |
| Recuperación GPU | Sin reiniciar Windows |
| Fugas de memoria | Ninguna sostenida |

La respuesta de interacción y el frame time no son exactamente la misma métrica. Los mediremos por separado.

#### 7.2. Escenarios de benchmark

#### Performance Test Matrix

**Escenario A — Idle**

Dock visible, cursor alejado y ninguna animación activa.

Métricas: CPU, memoria, GPU y frecuencia de despertar.

---

**Escenario B — Magnification**

Movimiento continuo del cursor sobre 20 iconos.

Métricas: frame time, latencia, CPU y GPU.

---

**Escenario C — Web Components**

React, Motion y WebView2 activos.

Métricas: RAM, procesos Chromium, GPU y latencia.

---

**Escenario D — Multi-monitor**

Dos o tres monitores con DPI y frecuencias diferentes.

Métricas: memoria gráfica, CPU y sincronización.

---

**Escenario E — Recovery**

Desconexión de monitor, reinicio de Explorer y pérdida del dispositivo gráfico.

Métricas: tiempo de recuperación y estado restaurado.

#### 7.3. Herramientas de medición

Utilizaría\:

| Herramienta | Función |
|--------|--------|
| Windows Performance Recorder | Captura ETW. |
| Windows Performance Analyzer | Análisis de CPU, hilos y actividad. |
| GPUView | Investigación de actividad y colas gráficas. |
| PresentMon | Análisis de presentación y frame times. |
| Tracy | Profiling de secciones de código cuando resulte útil. |
| `tracing` | Trazas estructuradas de Rust. |
| Métricas propias | CPU, memoria, componentes y tiempos de operación. |

No elegiría una herramienta para todo. ETW y WPA serían nuestra base para investigar el comportamiento real de Windows.

#### 7.4. Testing automatizado

Separaría las pruebas en\:

```text
tests/
├── unit/
├── integration/
├── windows-api/
├── graphics/
├── webview/
├── ui/
├── recovery/
├── performance/
└── compatibility/
```

Las pruebas unitarias deben poder ejecutarse sin necesitar una GPU real.

Las pruebas de integración gráfica sí se ejecutarían en Windows con los recursos correspondientes.

##### Matriz de compatibilidad

No probaría únicamente Windows 11 con una RTX.

Como mínimo\:

- Windows 10 22H2, si decidimos mantener compatibilidad.
- Windows 11 soportado.
- GPU NVIDIA.
- GPU AMD.
- GPU Intel.
- Un monitor.
- Varios monitores.
- Diferentes DPI.
- Pantalla táctil.
- Escritorios virtuales.
- Aplicaciones Win32.
- Aplicaciones empaquetadas.

Aquí hay una decisión de producto que debemos tomar: si Windows 10 estará soportado en la primera versión. Si no existe una necesidad comercial, mi recomendación sería concentrarnos inicialmente en Windows 11 y evitar añadir compatibilidad histórica que aumente la complejidad.

---

### 8\. Arquitectura del repositorio que utilizaría

Ahora que conocemos las responsabilidades, podemos construir una estructura mucho más precisa.

No crearía un crate por cada archivo o pequeña función. Eso generaría fragmentación. Separaría los módulos según sus límites de responsabilidad.

Esta es mi propuesta\:

```text
desktop-shell/
│
├── apps/
│   ├── desktop-shell/
│   ├── shell-watchdog/
│   ├── shell-updater/
│   └── diagnostics/
│
├── crates/
│   │
│   ├── core/
│   │   ├── application/
│   │   ├── lifecycle/
│   │   ├── state/
│   │   ├── event-bus/
│   │   ├── command-router/
│   │   └── supervisor/
│   │
│   ├── platform/
│   │   ├── windows-window/
│   │   ├── windows-composition/
│   │   ├── windows-shell/
│   │   ├── windows-display/
│   │   ├── windows-input/
│   │   ├── windows-process/
│   │   └── windows-notifications/
│   │
│   ├── graphics/
│   │   ├── scene-runtime/
│   │   ├── device-manager/
│   │   ├── resource-manager/
│   │   ├── canvas-renderer/
│   │   ├── animation-runtime/
│   │   ├── shader-runtime/
│   │   └── diagnostics/
│   │
│   ├── hybrid-ui/
│   │   ├── webview-host/
│   │   ├── component-registry/
│   │   ├── bridge-protocol/
│   │   ├── input-forwarding/
│   │   ├── focus-manager/
│   │   └── recovery/
│   │
│   ├── desktop-integration/
│   │   ├── window-discovery/
│   │   ├── application-identity/
│   │   ├── window-grouping/
│   │   ├── window-activation/
│   │   ├── window-preview/
│   │   ├── virtual-desktop/
│   │   └── taskbar-integration/
│   │
│   ├── features/
│   │   ├── dock/
│   │   ├── menu-bar/
│   │   ├── dynamic-island/
│   │   ├── widgets/
│   │   └── launchpad/
│   │
│   ├── services/
│   │   ├── persistence/
│   │   ├── application-discovery/
│   │   ├── icon-cache/
│   │   ├── theme-service/
│   │   ├── configuration/
│   │   └── diagnostics/
│   │
│   └── shared/
│       ├── contracts/
│       ├── identifiers/
│       ├── errors/
│       └── utilities/
│
├── frontend/
│   ├── components/
│   ├── visualizers/
│   ├── theme-editor/
│   ├── shared/
│   └── assets/
│
├── design-system/
│   ├── tokens/
│   ├── motion/
│   └── materials/
│
├── installers/
├── tools/
├── benchmarks/
├── tests/
│
├── docs/
│   ├── architecture/
│   ├── decisions/
│   ├── specifications/
│   ├── contracts/
│   ├── testing/
│   ├── performance/
│   └── ai/
│
├── Cargo.toml
├── Cargo.lock
├── rust-toolchain.toml
└── README.md
```

##### Una regla importante para los agentes de IA

No todos los crates podrán importar cualquier otro.

Establecería estas dependencias\:

```text
Core
 ├── Shared
 └── Contracts

Platform
 ├── Core contracts
 └── Shared

Graphics
 ├── Platform adapters
 └── Core contracts

Features
 ├── Core
 ├── Graphics interfaces
 └── Platform interfaces

Hybrid UI
 ├── Core contracts
 └── Platform adapters

Services
 ├── Core contracts
 └── Shared
```

Los módulos de funcionalidades no podrán llamar directamente a Win32 ni manipular dispositivos GPU.

La comunicación deberá realizarse mediante interfaces y servicios definidos.

También utilizaría `cargo-deny` para controlar dependencias, licencias y duplicaciones problemáticas, y pruebas de arquitectura para detectar dependencias prohibidas.

---

### 9\. Decisiones tecnológicas finales

Después de las seis investigaciones, esta es la combinación por la que apostaría\:

### Desktop Shell — Engineering Stack

(Stack recomendado)

Windows-native · Rust-first · Selective React

**Core**

- Rust stable.
- Cargo Workspace.
- Serde.
- Tracing.
- SQLite.
  
  ---
  
  **Windows Platform**
- windows-rs.
- windows-window.
- Win32.
- COM / WinRT.
- Windows Shell APIs.
- DXGI / DWM.
  
  ---
  
  **Graphics**
- windows-composition (`system`\).
- windows-canvas.
- Direct2D.
- DirectWrite.
- Direct3D 11.
- HLSL.
  
  ---
  
  **Hybrid UI**
- WebView2 Composition Controller.
- React.
- TypeScript.
- Bun.
- Vite.
- Motion.
- GSAP selectivo.
  
  ---
  
  **Integration**
- SetWinEventHook.
- EnumWindows.
- DWM Thumbnails.
- Windows Graphics Capture.
- AppBar API opcional.
- Notification Listener opcional.
  
  ---
  
  **Build**
- rustc + LLVM.
- MSVC.
- Bun.
- Inno Setup.
- GitHub Actions.
- Authenticode.
  
  ---
  
  **Quality**
- Cargo Test.
- Clippy.
- WPR / WPA.
- GPUView.
- PresentMon.
- Tests de integración.

Documentación oficial de las bibliotecas Rust: \.

Una consideración: utilizaría las bibliotecas especializadas de `windows-rs` cuando cubran la API necesaria. Para funcionalidades que todavía no estén cubiertas, recurriría a bindings específicos generados mediante `windows-bindgen` o a `windows`/`windows-sys` con features limitadas. Microsoft recomienda evitar añadir innecesariamente el crate general a bibliotecas compartidas.[4][6]

### 10\. Qué no incorporaría todavía

Quiero evitar que nuestra arquitectura termine siendo innecesariamente complicada.

| Tecnología | Decisión |
|--------|--------|
| Electron | Descartado |
| Tauri como framework principal | Descartado |
| wgpu | Laboratorio experimental |
| Vello | Laboratorio experimental |
| Direct3D 12 | Pospuesto |
| Windows Reactor | No utilizar inicialmente |
| Tokio para toda la aplicación | Descartado |
| Microservicios | Descartados |
| Plugins WASM | Futuro |
| Windows App SDK | No obligatorio inicialmente |
| Captura continua de todas las ventanas | Descartada |
| WebView2 para todo el frontend | Descartado |

Hay una razón detrás de esta selección: no queremos mantener dos sistemas de composición, tres motores de renderizado y múltiples modelos de estado.

---

### 11\. Las decisiones que todavía necesito que validemos

Aunque ya hemos avanzado muchísimo, hay seis decisiones de producto que ninguna investigación técnica puede resolver por sí sola.

No quiero inventar tus preferencias.

### Product Architecture Decisions

Estas decisiones condicionarán el diseño de los módulos y los criterios de aceptación.

**1\. ¿Qué versiones de Windows queremos soportar?**

Windows 11 exclusivamente.

Windows 10 y 11.

Windows 11 y versiones futuras, priorizando las más recientes.

---

**2\. ¿Cómo quieres que conviva el Dock con la barra de tareas?**

Convivir inicialmente con ella.

Permitir sustituir visualmente la barra de tareas.

Ambos modos configurables.

---

**3\. ¿Cómo quieres mostrar las ventanas abiertas?**

Agrupadas por aplicación, con indicador de ventanas.

Cada ventana como un icono independiente.

Ambos modos configurables.

---

**4\. ¿Dónde debe aparecer el Dock?**

Solamente en el monitor principal.

En todos los monitores, con perfiles independientes.

En el monitor activo.

Configurable por monitor.

---

**5\. ¿Cómo quieres administrar WebView2?**

Inicialización bajo demanda y cierre cuando no se utilice.

Una instancia persistente durante toda la sesión.

Una instancia persistente compartida y otras bajo demanda.

---

**6\. ¿Cómo distribuiremos el programa?**

Instalador independiente.

Exclusivamente Steam.

Steam y distribución independiente.

[Confirmar decisiones]

---

### 12\. Mi recomendación para el siguiente gran paso

Una vez definamos esas decisiones, dejaría de ampliar la investigación general y pasaría a elaborar los documentos técnicos definitivos.

Los organizaría en este orden\:

#### Documentación que debemos producir

1. **System Architecture Specification**
   
   Arquitectura global, límites, dependencias y procesos.
2. **Graphics Engine Specification**
   
   Composition, Canvas, GPU, memoria, animaciones y recuperación.
3. **Windows Integration Specification**
   
   Ventanas, Explorer, monitores, DPI, entrada y Shell.
4. **Hybrid UI Specification**
   
   WebView2, React, protocolo, seguridad y ciclo de vida.
5. **Runtime &amp; Recovery Specification**
   
   Hilos, COM, eventos, supervisión y fallos.
6. **Build &amp; Release Specification**
   
   Compilación, instalación, firma, actualizaciones y rollback.
7. **Performance &amp; QA Specification**
   
   Benchmarks, pruebas, compatibilidad y criterios de aceptación.
8. **AI Development Protocol**
   
   Reglas de agentes, contratos, permisos de modificación y revisión.

#### Mi conclusión

Creo que ya hemos identificado los problemas técnicos que podrían comprometer seriamente el proyecto y tenemos una dirección razonable para solucionarlos.

Pero hay tres decisiones que considero especialmente determinantes\:

1. **Composition será nuestro compositor principal**, no un motor gráfico propio que tenga que redibujar el escritorio continuamente.
2. **React será un proveedor de componentes visuales**, no el propietario de la interfaz completa ni del estado de la aplicación.
3. **Rust será el propietario del estado y del ciclo de vida**, con módulos que puedan recuperarse sin reiniciar todo el programa.

Y una última recomendación: no intentemos implementar todas las características de MyDockFinder desde la primera versión. Primero construyamos un Dock extraordinariamente bueno, con integración correcta en Windows y una base capaz de crecer.

**Quiero que nuestro proyecto destaque por lo bien construido que está, no por la cantidad de tecnologías que utiliza.**

**Fuentes:**

1. [windows-rs/docs/crates/windows-composition.md at master · microsoft/windows-rs · GitHub](https://github.com/microsoft/windows-rs/blob/master/docs/crates/windows-composition.md) (github.com)
2. [windows-rs/docs/crates/windows-canvas.md at master · microsoft/windows-rs · GitHub](https://github.com/microsoft/windows-rs/blob/master/docs/crates/windows-canvas.md) (github.com)
3. [Performance Considerations and Best Practices - Win32 apps | Microsoft Learn](https://learn.microsoft.com/en-us/windows/win32/dwm/bestpractices-ovw) (learn.microsoft.com)
4. [GitHub - microsoft/windows-rs: Rust for Windows · GitHub](https://github.com/microsoft/windows-rs/) (github.com)
5. [Handle device removed scenarios in Direct3D 11 - UWP applications | Microsoft Learn](https://learn.microsoft.com/en-us/windows/uwp/gaming/handling-device-lost-scenarios) (learn.microsoft.com)
6. [windows-rs/docs/readme.md at master · microsoft/windows-rs · GitHub](https://github.com/microsoft/windows-rs/blob/master/docs/readme.md) (github.com)
7. [GitHub - microsoft/windows-rs: Rust for Windows · GitHub](https://github.com/microsoft/windows-rs) (github.com)
8. [windows-rs/crates/libs/composition/readme.md at master · microsoft/windows-rs · GitHub](https://github.com/microsoft/windows-rs/blob/master/crates/libs/composition/readme.md) (github.com)
9. [CoreWebView2CompositionController.RootVisualTarget Property (Microsoft.Web.WebView2.Core) | Microsoft Learn](https://learn.microsoft.com/en-us/dotnet/api/microsoft.web.webview2.core.corewebview2compositioncontroller.rootvisualtarget?view=webview2-dotnet-1.0.3800.47) (learn.microsoft.com)
10. [Window Management - Win32 apps | Microsoft Learn](https://learn.microsoft.com/en-us/windows/win32/uxguide/win-window-mgt) (learn.microsoft.com)
11. [Handling process-related events in WebView2 - Microsoft Edge Developer documentation | Microsoft Learn](https://learn.microsoft.com/en-us/microsoft-edge/webview2/concepts/process-related-events) (learn.microsoft.com)
12. [Rust for Windows - August 2026 · Issue #4867 · microsoft/windows-rs · GitHub](https://github.com/microsoft/windows-rs/issues/4867) (github.com)

---

## #15 · Usuario · 24/11/2026, 8:40:31

Se lo pase a otra IA para que nos pueda revisar todo nuestra investigacion y dedujo todos estos puntos claros que nos falta cubrir:&#x20;

### AUDITORÍA TÉCNICA EXHAUSTIVA — DESKTOP SHELL PARA WINDOWS

#### Contexto del proyecto

Estamos desarrollando un Desktop Shell para Windows inspirado en la experiencia visual y funcional de macOS, tomando MyDockFinder como referencia de producto, pero sin intentar copiar su arquitectura ni reproducir sus limitaciones.

Nuestro objetivo es desarrollar una solución propia, moderna, altamente personalizable, visualmente superior y con un consumo de recursos reducido.

No queremos construir simplemente un Dock. Queremos una plataforma de escritorio modular capaz de incorporar:

- Dock avanzado.
- Administrador de ventanas.
- Barra superior estilo macOS.
- Dynamic Island.
- Widgets.
- Launchpad.
- Previsualizaciones de ventanas.
- Materiales visuales avanzados.
- Componentes y animaciones personalizables.
- Futuro sistema de extensiones.

#### Dirección tecnológica actual

Esta es nuestra dirección propuesta:

**Core**

- Rust stable.
- Cargo Workspace.
- Arquitectura modular.
- Estado centralizado.
- Event-driven architecture.

**Windows Integration**

- windows-rs.
- Win32.
- COM / WinRT.
- Windows Shell APIs.
- DWM.
- DXGI.

**Graphics**

- Windows.UI.Composition, modalidad system.
- Windows Canvas.
- Direct2D.
- DirectWrite.
- Direct3D 11.
- HLSL para efectos especializados.

**Hybrid UI**

- React.
- TypeScript.
- Bun.
- Vite.
- WebView2 Composition Controller.
- Motion.
- GSAP selectivo.

**Persistence**

- SQLite.
- Serde.

**Build & Distribution**

- Cargo.
- rustc + LLVM.
- MSVC.
- Inno Setup.
- GitHub Actions.
- Authenticode.
- SteamPipe opcional.

Esta arquitectura es una dirección de trabajo, no significa que todas las integraciones estén verificadas. Debes identificar las que necesitan pruebas antes de considerarlas definitivas.

---

### OBJETIVO DE ESTA INVESTIGACIÓN

Quiero que realices una auditoría técnica exhaustiva de todo el proyecto.

No quiero otra explicación general de Rust, Windows Composition, Direct3D o React.

Tampoco quiero que repitas los mismos apartados que ya investigamos sin profundizar.

Necesito que encuentres los problemas que todavía no estamos considerando, los detalles de implementación que hemos omitido, las decisiones que entran en conflicto y los riesgos que podrían obligarnos a reconstruir partes de la arquitectura en el futuro.

Debes pensar como:

- Principal Software Architect.
- Windows Systems Engineer.
- Graphics Engineer.
- Rust Systems Engineer.
- Desktop Application Engineer.
- Performance Engineer.
- Security Engineer.
- QA Engineer.

Tu misión es encontrar todos los puntos débiles antes de que comencemos el desarrollo principal.

### 1. AUDITORÍA DEL COMPORTAMIENTO DEL DESKTOP SHELL

Investiga exhaustivamente:

- Gestión de ventanas y Z-order.
- Ventanas normales, topmost, modales y auxiliares.
- Aplicaciones a pantalla completa.
- Juegos y aplicaciones sin bordes.
- Convivencia con Explorer.
- Comportamiento del Dock frente a la barra de tareas.
- Reinicio de Explorer.
- Cambio de sesión.
- Bloqueo y desbloqueo de Windows.
- Suspensión e hibernación.
- Inicio y cierre de sesión.
- Múltiples instancias.
- Inicio automático.
- Recuperación después de un cierre inesperado.

Define qué APIs deben utilizarse, sus limitaciones y el comportamiento esperado en cada situación.

### 2. WINDOWS WINDOWING Y SHELL INTEGRATION

Investiga:

- EnumWindows.
- SetWinEventHook.
- GetForegroundWindow.
- SetForegroundWindow.
- DWM Thumbnails.
- Windows Shell.
- Application User Model IDs.
- Identidad de aplicaciones empaquetadas.
- Identidad de procesos y ventanas.
- Gestión de ventanas cloaked.
- Ventanas invisibles.
- Ventanas pertenecientes a procesos auxiliares.
- Aplicaciones UWP y Win32.
- Aplicaciones elevadas.
- Escritorios virtuales.
- AppBar API.
- System Tray.
- Inicio y asociaciones del sistema.

Identifica APIs públicas, interfaces privadas, limitaciones y alternativas.

Diseña un sistema de descubrimiento, clasificación, agrupación, activación y restauración de ventanas.

Incluye pseudocódigo y contratos de datos cuando resulte necesario.

### 3. INPUT SYSTEM

Diseña un sistema completo de entrada:

- Mouse.
- Keyboard.
- Hit testing.
- Mouse passthrough.
- Drag & Drop.
- Pointer capture.
- Touch.
- Gestos multitáctiles.
- Scroll.
- Atajos globales.
- Foco.
- IME.
- Portapapeles.
- Menús contextuales.
- Accesibilidad.

Especialmente, investiga cómo debe funcionar la distribución de eventos entre ventanas nativas, Composition y WebView2.

No permitas rutas de entrada duplicadas ni robos de foco.

### 4. GRAPHICS ENGINE Y GPU RESOURCE MANAGEMENT

Audita nuestra arquitectura gráfica.

Investiga la interoperabilidad real entre:

- Windows.UI.Composition.
- DirectComposition.
- Windows Canvas.
- Direct2D.
- DirectWrite.
- Direct3D 11.
- DXGI.
- DWM.
- Windows Graphics Capture.
- WebView2 Composition Controller.

Necesitamos definir:

- Compositor principal.
- Ownership del dispositivo gráfico.
- Creación de superficies.
- Compartición de recursos.
- Formatos de textura.
- Transparencia y alpha premultiplicado.
- Color spaces.
- HDR.
- Texture atlas.
- Caché GPU.
- VRAM budgeting.
- Sincronización CPU/GPU.
- Presentación.
- Recuperación del dispositivo.
- Liberación de recursos.
- Gestión de monitores.

Investiga cómo implementar materiales de calidad: Frosted Glass, Liquid Glass, sombras, reflejos, blur y distorsiones.

Compara las soluciones nativas con shaders personalizados.

No introduzcas múltiples motores gráficos sin una justificación técnica.

### 5. ANIMATION ENGINE

Diseña un sistema que separe:

- Estado de animación.
- Cálculos físicos.
- Interpolación.
- Timeline.
- Composition animations.
- Animaciones React.
- Animaciones GSAP.

Investiga:

- Spring physics.
- Curvas Bézier.
- Interrupción de animaciones.
- Reversión.
- Animaciones encadenadas.
- Animaciones basadas en gestos.
- Frame pacing.
- VSync.
- Frecuencia variable.
- Reducción de movimiento.
- Animaciones condicionadas por cambios.

El Dock no debe depender de React para magnificación, movimiento o interacciones fundamentales.

### 6. HYBRID UI — RUST + WEBVIEW2 + REACT

Esta parte es fundamental para nuestro proyecto.

Queremos reutilizar componentes React, efectos y animaciones existentes sin convertir toda la aplicación en una aplicación web.

Investiga a fondo:

- CoreWebView2CompositionController.
- RootVisualTarget.
- DirectComposition interop.
- Windows.UI.Composition interop.
- Entrada y foco.
- RasterizationScale.
- Bounds.
- Transparencia.
- Ciclo de vida.
- Múltiples componentes.
- Gestión de instancias.
- Memoria.
- Procesos Chromium.
- WebView2 Runtime.
- Recuperación ante crashes.
- Seguridad.
- Accesibilidad.
- Recursos locales.
- Carga de fuentes y SVG.
- Navegación.
- Portapapeles.
- Descargas.
- IME.

Propón una arquitectura donde React funcione como proveedor de componentes visuales.

Compara una instancia WebView2 compartida frente a varias instancias independientes.

Determina cuándo conviene reutilizar una superficie y cuándo crear otra.

Define el protocolo Rust-React, incluyendo:

- Commands.
- Events.
- Responses.
- Versionado.
- Validación.
- Permisos.
- Errores.
- Timeouts.

Incluye ejemplos de contratos TypeScript y Rust.

### 7. PROCESS MODEL Y CONCURRENCY

Define:

- Modelo de procesos.
- Modelo de hilos.
- Thread ownership.
- COM apartments.
- STA y MTA.
- Message loops.
- Event Bus.
- Colas.
- Backpressure.
- Deduplicación.
- Coalescing.
- Cancelación.
- Reentradas.
- Sincronización.
- Deadlocks.
- IPC.

Evalúa si conviene mantener un único proceso principal o separar determinados subsistemas.

No propongas microservicios innecesarios.

Determina cuándo se justifica un watchdog externo.

### 8. DISPLAY MANAGEMENT

Investiga exhaustivamente:

- Per-Monitor DPI Awareness V2.
- WM_DPICHANGED.
- DisplayConfig.
- Monitor identity.
- EDID.
- Coordenadas lógicas y físicas.
- Monitores ultrawide.
- Monitores verticales.
- HDR.
- Diferentes frecuencias.
- Diferentes DPI.
- Cambio de resolución.
- Hotplug.
- Remote Desktop.
- GPU switching.

Define cómo se guardarán los perfiles individuales de cada monitor y cómo se reconstruirá el layout después de desconectar una pantalla.

### 9. DYNAMIC ISLAND Y NOTIFICATION SYSTEM

Diseña el sistema de actividades contextuales.

Investiga las APIs disponibles para:

- Notificaciones.
- Actividades multimedia.
- Controles de reproducción.
- Temporizadores.
- Descargas.
- Actividades persistentes.
- Notificaciones de terceros.
- Permisos.
- Historial.
- Prioridades.
- Animaciones de expansión y contracción.

No presupongas que Windows permite interceptar todas las notificaciones de terceros.

Define una arquitectura extensible con fuentes de eventos y capacidades opcionales.

### 10. DATA, CONFIGURATION Y STATE MANAGEMENT

Diseña:

- Modelo de configuración.
- Estado persistente.
- Estado transitorio.
- Estado derivado.
- Esquemas SQLite.
- Migraciones.
- Versionado.
- Recuperación ante corrupción.
- Importación y exportación.
- Perfiles por monitor.
- Perfiles visuales.
- Preferencias de usuario.

Define qué módulo es propietario de cada dato y evita que React y Rust mantengan versiones contradictorias del mismo estado.

### 11. SECURITY Y PRIVACY

Realiza una auditoría de seguridad.

Investiga:

- Privilegios.
- UAC.
- COM.
- IPC.
- Named Pipes.
- WebView2.
- Navegación.
- Orígenes permitidos.
- Content Security Policy.
- Archivos locales.
- Permisos de componentes.
- Actualizaciones.
- Firma digital.
- Dependencias.
- Plugins futuros.
- Capturas de ventanas.
- Crash dumps.
- Telemetría.

Define un modelo de amenazas y las medidas de mitigación.

La aplicación debe funcionar como usuario normal y no solicitar privilegios administrativos permanentemente.

### 12. BUILD, COMPILATION Y DISTRIBUTION

Audita nuestro pipeline:

Bun + Vite → Recursos → Cargo → rustc → LLVM → MSVC → Instalador.

Investiga:

- Compilación reproducible.
- Targets.
- Features de Cargo.
- Build scripts.
- Recursos de Windows.
- Compilación de shaders.
- Empaquetado del frontend.
- DLL.
- WebView2 Runtime.
- Visual C++ Runtime cuando corresponda.
- PDB.
- Firma Authenticode.
- Inno Setup.
- GitHub Actions.
- SteamPipe.
- Instalación por usuario.
- Instalación por máquina.
- Actualizaciones.
- Rollback.
- Desinstalación.
- Migraciones.

Define comandos exactos para desarrollo, testing, release y packaging.

Propón una estructura de releases independiente de Steam.

No debemos depender de Steam para ejecutar el programa.

### 13. PERFORMANCE ENGINEERING

No quiero afirmaciones de rendimiento sin mediciones.

Define un plan para medir:

- CPU.
- RAM.
- VRAM.
- GPU.
- Frame times.
- FPS.
- Latencia.
- Tiempo de arranque.
- Tiempo de recuperación.
- Consumo energético.
- Wakeups.
- Consumo de WebView2.

Crea escenarios de pruebas para:

- Dock inactivo.
- Magnificación.
- 20–30 iconos.
- Previews.
- Dynamic Island.
- React activo.
- Varios monitores.
- HDR.
- Diferentes DPI.
- Recuperación gráfica.
- Suspensión y reanudación.

Establece objetivos realistas, una máquina de referencia y métodos de comparación con MyDockFinder.

Diferencia resultados medidos de objetivos propuestos.

### 14. UX, DESIGN SYSTEM Y ACCESSIBILITY

Diseña un sistema visual coherente entre Rust y React.

Investiga:

- Design tokens.
- Tipografía.
- Espaciado.
- Colores.
- Sombras.
- Materiales.
- Radios.
- Animaciones.
- Estados interactivos.
- Tema claro y oscuro.
- Accesibilidad.
- Reducción de movimiento.
- Localización.
- Escalado de fuentes.
- Contraste.

Define cómo compartir los tokens sin duplicar implementaciones.

### 15. QA, TESTING Y COMPATIBILITY

Diseña una estrategia completa de pruebas:

- Unit.
- Integration.
- Windows API.
- Graphics.
- WebView2.
- UI.
- Recovery.
- Performance.
- Security.
- Compatibility.

Incluye escenarios de fallo y pruebas de larga duración.

Investiga herramientas de automatización y profiling.

Define qué pruebas deben ejecutarse en CI y cuáles requieren hardware físico.

### 16. ROADMAP Y ARQUITECTURA EVOLUTIVA

Evalúa nuestro roadmap actual.

Determina qué debe entrar realmente en la primera versión y qué debería posponerse.

Quiero evitar desarrollar funcionalidades que obliguen a reconstruir el núcleo posteriormente.

Investiga cómo preparar la arquitectura para:

- Menu Bar.
- Dynamic Island.
- Widgets.
- Launchpad.
- Plugins.
- Temas.
- Componentes React adicionales.
- Futuras extensiones.

No implementes el sistema de plugins todavía si no existe una API estable.

---

### FORMATO OBLIGATORIO DE RESPUESTA

No quiero una respuesta superficial.

Para cada problema encontrado debes proporcionar:

1. Identificador único.
2. Área afectada.
3. Descripción del problema.
4. Por qué no lo hemos cubierto suficientemente.
5. Riesgo de ignorarlo.
6. Tecnología o API recomendada.
7. Alternativas consideradas.
8. Solución arquitectónica recomendada.
9. Dependencias con otros módulos.
10. Criterios de aceptación.
11. Pruebas necesarias.
12. Documentación oficial de referencia.

Clasifica cada hallazgo como:

- P0: bloquea decisiones arquitectónicas o puede obligar a rehacer el núcleo.
- P1: necesario antes de una V1 estable.
- P2: puede desarrollarse posteriormente.
- P3: mejora futura.

#### REGLAS IMPORTANTES

- No inventes APIs.
- No atribuyas capacidades a Windows que no estén documentadas.
- Distingue APIs públicas de interfaces privadas.
- Verifica la madurez real de las bibliotecas Rust de Microsoft.
- No confundas Windows Composition con DirectComposition.
- No presupongas que WebView2 se integra automáticamente en cualquier árbol visual.
- No recomiendes tecnologías solamente porque sean modernas.
- No introduzcas dependencias innecesarias.
- No confundas rendimiento teórico con rendimiento medido.
- No consideres cerrada una decisión que todavía necesita un PoC.
- Conserva las decisiones ya justificadas, salvo que encuentres evidencia sólida para cambiarlas.
- Identifica contradicciones entre las distintas propuestas arquitectónicas que hemos desarrollado.
- Diferencia claramente hechos documentados, inferencias y recomendaciones.

#### ENTREGABLES FINALES

Quiero recibir:

1. Auditoría completa de cabos sueltos.
2. Lista priorizada de decisiones pendientes.
3. Contradicciones arquitectónicas detectadas.
4. Stack tecnológico consolidado.
5. Arquitectura general corregida.
6. Modelo de procesos e hilos.
7. Contratos entre módulos.
8. Plan de laboratorios técnicos y PoC.
9. Plan de testing.
10. Plan de rendimiento.
11. Plan de compilación y distribución.
12. Estructura documental para que los agentes de IA puedan trabajar sin improvisar.
13. Roadmap técnico desde el primer prototipo hasta una V1 comercial.

#### CONDICIÓN FINAL

No quiero empezar a programar cientos de archivos basándonos en suposiciones.

Quiero que cada decisión importante tenga una justificación técnica, una alternativa evaluada y una prueba que permita validarla.

El objetivo es construir un Desktop Shell nativo para Windows, visualmente excepcional, eficiente, estable y preparado para evolucionar durante años.

Sé extremadamente crítico. Si algo de nuestra arquitectura actual está mal planteado, dilo directamente y propón una alternativa mejor.

No busques complacer nuestras decisiones anteriores. Busca la mejor solución técnica para el producto que queremos construir.

---

## #16 · ChatGPT · 24/11/2026, 8:40:39 · gpt-6

Esta auditoría es mucho más útil que volver a explicar el stack desde cero. Pero hay una distinción importante: **el texto que te entregó la otra IA no demuestra que todos esos puntos estén sin cubrir; establece qué debemos verificar y con qué profundidad**.

Al contrastarlo con nuestra investigación anterior, veo tres grupos:

1. **Temas ya estudiados, pero que necesitan especificaciones de implementación:** descubrimiento de ventanas, Composition, WebView2, concurrencia, recuperación gráfica, seguridad, compilación y rendimiento.
2. **Temas que sí necesitan una investigación más profunda:** sistema de entrada completo, ciclo de vida de sesiones, Z-order y fullscreen, gestión avanzada de monitores, HDR, color, sincronización GPU, animaciones, configuración/migraciones y Dynamic Island.
3. **Decisiones que todavía no podemos cerrar sin pruebas:** interoperabilidad real entre WebView2 y nuestro compositor, modelo de superficies, comportamiento en Windows 10 y 11, recuperación de dispositivos, integración de entrada y consumo real de WebView2.

También tomo como decisiones actuales las que seleccionaste:

- Windows 10 y 11.
- Convivir con Explorer y la barra de tareas.
- Ventanas agrupadas por aplicación.
- Compatibilidad con todos los monitores.
- WebView2 bajo demanda.
- Distribución independiente y mediante Steam.

Las consideraré restricciones del diseño, pero no asumiré que todas son técnicamente viables en idénticas condiciones en Windows 10 y 11.

#### Primer resultado: hay un riesgo arquitectónico que debemos resolver antes de escribir el núcleo

P0 · Decisión de plataforma **Windows 10 y Windows 11 no deben tratarse como una plataforma homogénea.**

Windows 10 terminó su soporte general el 14 de octubre de 2025. Eso no impide técnicamente desarrollar una aplicación compatible, pero sí cambia el coste de mantenerla, probarla y ofrecer soporte comercial. Además, las capacidades y comportamientos del Shell, Composition, WebView2 y las APIs de pantalla pueden variar según la versión y compilación del sistema.

Mi recomendación es mantener una arquitectura con una capa de compatibilidad, pero definir Windows 11 como plataforma de referencia para desarrollo, pruebas y calidad. Windows 10 debería tener una matriz de compatibilidad explícita: cada función debe indicar si está soportada, degradada o desactivada. No debemos prometer paridad sin verificarla.

Otro hallazgo importante: **la documentación actual de `windows-rs` ya presenta crates nativos enfocados y una versión 0.100.0**, pero eso no convierte automáticamente todo el stack en una base madura para producción. La propia documentación separa Composition retained-mode, Canvas immediate-mode y los modelos `system` y `reactor`; son piezas que debemos integrar y probar, no asumir que forman un motor único.[1][2][3][4][5]

#### Hallazgos críticos de la auditoría

A continuación separo los problemas que pueden cambiar el diseño del núcleo de los que podemos resolver durante la implementación. No voy a presentar como hechos las integraciones que todavía no hemos probado.

##### P0 — Deben resolverse antes de construir el núcleo

| ID | Problema | Riesgo y decisión recomendada |
|---|---|---|
| PLAT-001 | Compatibilidad Windows 10/11 | Definir una matriz por versión y API. Windows 11 será la plataforma de referencia; Windows 10 tendrá compatibilidad condicionada y pruebas propias. |
| WIN-001 | El descubrimiento de ventanas no equivale a conocer el estado real del escritorio | `EnumWindows` y `SetWinEventHook` deben combinarse con reconciliación periódica y validación de HWND. No confiar exclusivamente en eventos. |
| WIN-002 | Z-order y fullscreen | El Dock no puede imponerse siempre sobre aplicaciones fullscreen. Debe tener políticas explícitas de ocultación, topmost temporal y recuperación de visibilidad. |
| INPUT-001 | No existe todavía un propietario único de la entrada | Debemos definir una única ruta de hit testing, captura, foco y despacho. Especialmente importante al mezclar HWND, Composition y WebView2. |
| GFX-001 | No está demostrada la interoperabilidad completa del motor gráfico | Antes de fijar el renderer hay que demostrar en un PoC la ruta Composition → superficie Canvas → visual y la ruta WebView2 → visual. |
| GFX-002 | Falta una política formal de recursos gráficos | Un único propietario del dispositivo, generaciones de recursos, referencias, presupuestos y recuperación. Los módulos no deben crear dispositivos gráficos por su cuenta. |
| WEB-001 | WebView2 puede convertirse en un subsistema difícil de recuperar | Separar su ciclo de vida del Dock. Un crash web no puede detener el hilo principal ni dejar bloqueada la interfaz. |
| PROC-001 | No está definido el comportamiento ante reentradas y eventos fuera de orden | `SetWinEventHook` puede producir reentradas y requiere un message loop en el hilo que registra el hook. El callback debe ser mínimo y publicar eventos normalizados. |
| DISP-001 | No hay un modelo de identidad y persistencia de monitores | Guardar perfiles por identidad física y topología, pero reconstruirlos usando la configuración actual; nunca asumir que el orden de enumeración de monitores es estable. |
| STATE-001 | No existe todavía un contrato definitivo de propiedad del estado | Rust debe ser autoridad del estado del sistema. React mantiene estado de presentación efímero y solicita cambios mediante comandos validados. |

**Por qué son P0:**

- `SetForegroundWindow` no garantiza que podamos activar una ventana cuando queramos. Windows aplica restricciones de foreground y puede denegar la activación. Por eso el contrato de activación debe devolver un resultado, no prometer éxito.[6][5]
- `SetWinEventHook` requiere message loop, puede reentrar y puede entregar eventos fuera de contexto. La arquitectura anterior ya contemplaba callbacks ligeros, pero faltaba convertirlo en una regla formal de concurrencia.[1][7]
- `DWMWA_CLOAKED` permite identificar ventanas ocultas por aplicación, Shell o herencia. No debemos clasificar toda ventana no visible como cerrada o irrelevante.[8]
- El input de puntero puede perder captura o cancelarse al cambiar la configuración de pantalla o bloquearse la sesión. El sistema de gestos debe admitir cancelación y reconstrucción del estado.[9][7]

##### P1 — Necesarios para una V1 estable

| ID | Problema | Solución recomendada |
|---|---|---|
| LIFE-001 | Reinicio de Explorer | Detectar `TaskbarCreated`, volver a registrar iconos de bandeja y reconciliar el estado del Shell. |
| LIFE-002 | Bloqueo, desbloqueo y cambio de sesión | Implementar un controlador de ciclo de vida de sesión; suspender interacciones, cancelar capturas y reconstruir superficies al reanudar. |
| WIN-003 | Aplicaciones auxiliares, UWP y ventanas cloaked | Separar `ProcessIdentity`, `ApplicationIdentity` y `WindowIdentity`; clasificar con reglas explícitas y excepciones configurables. |
| WIN-004 | Escritorios virtuales | Consultar pertenencia cuando las APIs públicas lo permitan; no basar funciones esenciales en interfaces privadas. |
| INPUT-002 | Teclado, IME, portapapeles y accesibilidad | Definir qué HWND recibe el foco y qué componente recibe cada evento. No simular un control nativo mediante una ruta de teclado paralela. |
| GFX-003 | Alpha, color y HDR | Definir formatos, alpha premultiplicado, espacio de color y fallback SDR. Probar monitores HDR y SDR simultáneamente. |
| GFX-004 | Blur y materiales | Separar materiales nativos, shaders propios y contenido capturado. No prometer un Liquid Glass idéntico a macOS mediante un simple blur. |
| ANIM-001 | Conflicto entre motores de animación | Composition para visuales retenidos; Rust para física y estado; React/Motion/GSAP para contenido web. Un solo propietario por propiedad animada. |
| WEB-002 | Instancias y memoria de WebView2 | Mantener una instancia bajo demanda por superficie web funcional, con agrupación de componentes relacionados; evitar una instancia por widget pequeño. |
| DISP-002 | Hotplug y perfiles | Detectar cambios, volver a enumerar la topología y aplicar perfiles con fallback. No identificar monitores solo por índice o resolución. |
| NOTIF-001 | Notificaciones de terceros | Sistema de fuentes opcionales y permisos explícitos; no prometer captura universal. |
| DATA-001 | Corrupción y migraciones | Migraciones transaccionales, backups previos, schema versionado e import/export validado. |
| SEC-001 | Bridge Rust–React | Orígenes permitidos, esquemas estrictos, permisos por componente, límites de frecuencia y rechazo de mensajes desconocidos. |
| UPDATE-001 | Actualización y rollback | Verificar firma/hash, staging, cierre coordinado, reemplazo seguro y rollback si falla el health check. |
| QA-001 | Compatibilidad real | Matriz de Windows, GPU, monitores, DPI, suspensión, Explorer restart, WebView2 crash y aplicaciones fullscreen. |

Hay dos referencias especialmente importantes para convertir estas recomendaciones en código: la documentación de `UserNotificationListener` exige permiso explícito del usuario, y la guía de seguridad de WebView2 exige validar el origen y los mensajes entrantes.[10][6][4]

##### P2 y P3 — Evolución sin bloquear la primera versión

| ID | Funcionalidad | Prioridad |
|---|---|---|
| EXT-001 | Sistema de plugins WASM | P2, después de estabilizar contratos y permisos. |
| DESK-001 | Integración avanzada con escritorios virtuales | P2. |
| ISLAND-001 | Actividades de terceros y ecosistema de extensiones para Dynamic Island | P2. |
| WIDGET-001 | Widgets de terceros y sincronización avanzada | P2. |
| THEM-001 | Editor visual de temas y materiales | P2. |
| CLOUD-001 | Sincronización de configuraciones | P3. |
| AUTOM-001 | Automatizaciones y reglas contextuales avanzadas | P3. |

---

#### Contradicciones y correcciones a nuestra arquitectura anterior

Estas son las correcciones que considero más importantes:

**1. El Event Bus no debe transportar cada movimiento del ratón ni cada frame.** 
Los eventos de sistema son apropiados para cambios discretos: ventana creada, destruida, activada, monitor conectado, sesión bloqueada. El movimiento continuo debe ir por rutas especializadas, con coalescing y prioridad.

**2. No debemos permitir que dos motores animen la misma propiedad.** 
Por ejemplo, si Composition controla `Scale` de un icono, React no debe actualizar simultáneamente esa misma escala. Se necesita una política de ownership por propiedad visual.

**3. No debemos asumir que WebView2 es un rectángulo web que se puede insertar en cualquier visual.** 
El host de composición, el árbol objetivo, las dimensiones, la escala de rasterización, el input y el foco deben probarse juntos. La integración debe considerarse no validada hasta que funcione en un prototipo Rust real.

**4. No debemos hacer que el sistema de ventanas dependa de la identidad del proceso.** 
Un proceso puede alojar varias ventanas, una aplicación puede iniciar procesos auxiliares y una ventana puede ser destruida y recreada. La identidad de aplicación y la identidad de ventana son entidades diferentes.

**5. No debemos usar `SetForegroundWindow` como garantía de activación.** 
El sistema debe devolver estados como `Activated`, `RestoreRequested`, `ForegroundDenied`, `WindowUnavailable` o `UnsupportedContext`.

**6. No debemos usar la lista de monitores como identidad persistente.** 
La posición de un monitor en una enumeración puede cambiar. La configuración debe reconstruirse usando identificadores de dispositivo, datos disponibles de monitor y topología actual. `QueryDisplayConfig` proporciona información de rutas de pantalla y modos, pero no debe confundirse con una identidad física universal e inmutable.[11]

**7. No debemos hacer que Dynamic Island dependa de Notification Listener.** 
La Dynamic Island debe tener su propio modelo de actividades. Las notificaciones son solo una fuente. Otras fuentes pueden ser sesiones multimedia, temporizadores internos, descargas propias y actividades iniciadas por el usuario.

**8. No debemos confundir los crates de Microsoft con una garantía de estabilidad del producto.** 
Los crates enfocados son una buena dirección, pero tenemos que fijar versiones, aislarlos detrás de wrappers y probar sus APIs en nuestro target. `windows-composition` y `windows-canvas` tienen responsabilidades diferentes; esa separación debe permanecer en nuestro diseño.[2][3][5]

#### Arquitectura general corregida

Mi recomendación es conservar Rust como núcleo, pero hacer más explícitos los límites entre subsistemas.

**Windows Shell Application — Rust**

Lifecycle · State · Supervisor · Command Router · Diagnostics

**Platform Layer**

Windowing · Shell · Input · Display · Session · Process

**Graphics Layer**

Composition · Canvas · D3D11 · Resources · Animation

**Desktop Services**

Discovery · Identity · Grouping · Persistence · Themes

**Feature Layer**

Dock · Menu Bar · Island · Widgets · Launchpad

**Hybrid UI Host — WebView2**

Component Registry · Bridge · Input Forwarding · Recovery
React · TypeScript · Vite · Motion · GSAP

**Windows Operating System**

Win32 · COM · WinRT · DWM · DXGI · Windows Shell

La dirección de dependencias debe ser estricta:

- `features` consume contratos de `core`, `platform` y `services`.
- `platform` encapsula las APIs de Windows.
- `graphics` es el único propietario de los recursos gráficos compartidos.
- `hybrid-ui` no tiene acceso directo a las APIs del Shell.
- `services` no depende de los componentes visuales.
- `core` define contratos, pero no implementa detalles específicos de Windows.

##### Modelo de procesos e hilos

Para V1 recomiendo un proceso principal y un proceso auxiliar de actualización. El watchdog externo se incorpora cuando tengamos una estrategia de recuperación que realmente necesite sobrevivir al cierre del proceso principal.

| Hilo o grupo | Responsabilidad | Restricción |
|---|---|---|
| UI / STA | HWND, message loop, COM STA, Composition y host de WebView2 | No bloquear con operaciones largas |
| Window Events | Hooks y normalización de eventos del sistema | Callbacks mínimos y protegidos frente a reentradas |
| Graphics | Gestión coordinada de recursos y operaciones gráficas | Respetar ownership y sincronización del dispositivo |
| Workers | Iconos, metadatos, discovery, archivos | Sin manipulación directa de HWND |
| Persistence | SQLite, migraciones, backups | No bloquear UI |
| WebView2 | Mensajería y ciclo de vida del contenido web | Aislar errores y validar mensajes |

No afirmo que todos deban ser hilos físicos permanentes. Algunos pueden ser tareas ejecutadas sobre un pool. Lo que sí debe permanecer estable es la propiedad de los recursos y el contexto de ejecución.

#### Contratos entre módulos

Estos contratos son una primera propuesta arquitectónica. Todavía no son APIs implementadas ni interfaces que hayamos validado compilando.

##### Identidad de ventanas

```rust
struct WindowIdentity {
    hwnd: isize,
    process_id: u32,
    thread_id: u32,
    generation: u64,
}

struct ProcessIdentity {
    process_id: u32,
    executable_path: Option<String>,
    package_family: Option<String>,
}

struct ApplicationIdentity {
    app_id: String,
    aumid: Option<String>,
    package_family: Option<String>,
    publisher: Option<String>,
}

struct WindowSnapshot {
    identity: WindowIdentity,
    process: ProcessIdentity,
    application: Option<ApplicationIdentity>,
    visible: bool,
    cloaked: bool,
    minimized: bool,
    foreground: bool,
    topmost: bool,
    bounds: PhysicalRect,
}
```

La generación evita que una referencia antigua a un HWND destruido se confunda con una ventana nueva que reutilice el mismo identificador.

##### Activación de ventanas

```rust
enum ActivationResult {
    Activated,
    RestoreRequested,
    ForegroundDenied,
    WindowUnavailable,
    UnsupportedContext,
}
```

La feature Dock solicita una activación. El módulo de Windows decide cómo intentarla y devuelve el resultado.

##### Contrato de entrada

```rust
enum InputEvent {
    PointerMoved(PointerData),
    PointerPressed(PointerData),
    PointerReleased(PointerData),
    PointerCanceled(PointerData),
    Wheel(WheelData),
    KeyPressed(KeyData),
    KeyReleased(KeyData),
    FocusChanged(FocusTarget),
}
```

Debe existir un único `InputRouter` que determine el destino del evento. Los eventos capturados por una superficie WebView2 no deben volver a procesarse como si fueran eventos nativos independientes.

##### Bridge Rust–React

Contrato TypeScript ilustrativo:

```typescript
type BridgeRequest<T> = {
  version: 1;
  requestId: string;
  componentId: string;
  command: string;
  payload: T;
};

type BridgeResponse<T> = {
  version: 1;
  requestId: string;
  ok: boolean;
  result?: T;
  error?: {
    code: string;
    message: string;
  };
};

type BridgeEvent<T> = {
  version: 1;
  eventId: string;
  componentId: string;
  event: string;
  payload: T;
};
```

En Rust debemos validar el esquema, el identificador de componente, el comando, el tamaño del mensaje y los permisos antes de ejecutar cualquier operación.

Ejemplo de permisos:

| Componente | Leer estado | Cambiar apariencia | Controlar medios | Controlar ventanas |
|---|---:|---:|---:|---:|
| Visualizador musical | Sí | Sí | No | No |
| Widget de reloj | Sí | No | No | No |
| Dynamic Island | Sí | Sí | Según fuente | No |
| Dock | Sí | Sí | Opcional | Sí |

No debe existir un comando genérico de ejecución de código o de invocación arbitraria de APIs nativas.

##### Estado y persistencia

La propiedad de los datos debe ser inequívoca:

| Tipo de dato | Propietario |
|---|---|
| Configuración del Dock | Rust / Persistence |
| Identidad y agrupación de ventanas | Rust / Desktop Services |
| Estado actual de foco | Rust / Platform |
| Árbol de visuales | Graphics |
| Estado de una animación web | React |
| Configuración visual global | Rust, distribuida como tokens |
| Estado temporal de un widget | Su feature, sincronizada mediante contratos |
| Perfiles de monitor | Rust / Display Service |

SQLite debe almacenar preferencias y datos persistentes, no cada evento del escritorio ni cada actualización de animación.

---

#### Plan de laboratorios y PoC

Esta es la parte más importante de toda la auditoría. No debemos comenzar construyendo las features completas: primero necesitamos experimentos pequeños que respondan preguntas arquitectónicas.

P0 **Los siguientes siete laboratorios deben aprobarse antes del desarrollo principal.**

**LAB-01 · Composition + Canvas**

Crear una ventana Rust, inicializar Composition, conectar Canvas, dibujar una superficie y animarla.

Criterio: transparencia correcta, alpha premultiplicado, resize, DPI y recuperación de dispositivo.

---

**LAB-02 · WebView2 Composition**

Incrustar un componente React en el árbol visual nativo, con entrada, foco, resize y escala DPI.

Criterio: input sin duplicación, transparencia, destrucción limpia y recuperación después de ProcessFailed.

---

**LAB-03 · Window Discovery**

Enumerar ventanas y seguir cambios de visibilidad, activación, minimización, destrucción y cloaking.

Criterio: estado reconstruible tras perder eventos, reiniciar Explorer y reanudar Windows.

---

**LAB-04 · Input Router**

Implementar mouse, teclado, captura, scroll y entrada hacia WebView2.

Criterio: ningún click duplicado, foco incorrecto o captura que quede retenida.

---

**LAB-05 · Display Management**

Probar dos monitores con DPI y frecuencias diferentes, conexión y desconexión en ejecución.

Criterio: reconstrucción correcta del layout sin coordenadas inválidas ni superficies fuera de pantalla.

---

**LAB-06 · Recovery**

Provocar pérdida del dispositivo gráfico, cierre de WebView2 y reinicio de Explorer.

Criterio: recuperar la interfaz sin reiniciar el sistema ni perder configuración persistente.

---

**LAB-07 · Performance Baseline**

Comparar un Dock nativo con 20–30 iconos, magnificación, previews y una superficie WebView2.

Criterio: obtener mediciones repetibles de CPU, RAM, VRAM, latencia, frame times y energía.

**Regla de aprobación:** cada laboratorio debe tener repositorio o rama independiente, versión del SDK, versiones de dependencias, código reproducible, resultados y una decisión registrada. Si falla, se modifica la arquitectura antes de continuar.

---

#### Plan de testing y rendimiento

##### Escenarios mínimos

| Escenario | Qué valida |
|---|---|
| Dock inactivo durante 30 minutos | CPU, RAM, wakeups y consumo energético |
| 30 iconos con magnificación | Frame pacing y latencia de interacción |
| 5–10 ventanas abiertas | Descubrimiento, agrupación y previews |
| Fullscreen exclusivo y borderless | Z-order y ocultación |
| WebView2 activa durante 30 minutos | Memoria y estabilidad |
| Tres monitores con DPI distintos | Escalado y geometría |
| Monitor HDR + SDR | Color y fallback |
| Suspender y reanudar repetidamente | Recovery |
| Explorer restart | Reconstrucción del Shell |
| 8–24 horas de funcionamiento | Fugas y degradación |

##### Herramientas

- **Windows Performance Recorder / Analyzer:** ETW, CPU, tiempos de espera y actividad del sistema.
- **GPUView:** actividad GPU y colas.
- **PresentMon:** frame times y presentación.
- **PIX:** análisis gráfico cuando necesitemos investigar el comportamiento de Direct3D.
- **Rust `tracing`:** eventos internos, spans y latencias.
- **Métricas propias:** memoria de cada subsistema, número de visuales, superficies, texturas y procesos WebView2.

##### Objetivos iniciales

Estos son objetivos de ingeniería, no resultados medidos:

| Métrica | Objetivo inicial |
|---|---:|
| CPU idle promedio | Menos de 1% |
| Dock 60 Hz | p95 de frame time menor a 16.67 ms |
| Dock 144 Hz | p95 de frame time menor a 6.94 ms |
| Respuesta de interacción | p95 menor a 16 ms |
| Idle | Sin bucles de renderizado innecesarios |
| Recovery | Sin reinicio de Windows |
| Memoria | Sin crecimiento sostenido durante pruebas largas |

No fijaría todavía un límite absoluto de RAM o VRAM. Primero debemos medir el coste de la instancia WebView2, el número de superficies, los iconos y los materiales. Después podemos establecer un presupuesto de memoria realista.

La comparación con MyDockFinder debe hacerse en la misma máquina, resolución, configuración de monitores, número de iconos y escenario. Comparar una captura de Task Manager en reposo no es suficiente.

---

#### Build, compilación y distribución

Mantendría el pipeline:

```text
Bun + Vite
    ↓
Frontend build
    ↓
Resource packaging
    ↓
Cargo workspace
    ↓
rustc
    ↓
LLVM + MSVC linker
    ↓
Native executable
    ↓
Packaging
    ↓
Authenticode
    ↓
Release artifacts
    ├── Independent installer
    └── Steam distribution
```

Hay una corrección importante: **LLVM y MSVC no son necesariamente dos compiladores que debamos configurar como etapas independientes**. `rustc` utiliza LLVM para generar código y el linker de MSVC participa en el enlazado del ejecutable Windows. Debemos documentar exactamente qué herramientas utiliza el target seleccionado.

##### Comandos iniciales de trabajo

Estos son comandos base para iniciar el laboratorio; no constituyen todavía un pipeline validado del producto completo.

```powershell
# Toolchain
rustup toolchain install stable
rustup target add x86_64-pc-windows-msvc

# Frontend
bun install
bun run build

# Rust
cargo check --workspace
cargo test --workspace
cargo clippy --workspace --all-targets -- -D warnings

# Release
cargo build --workspace --release
```

Añadiría además:

- `cargo-deny` para licencias, dependencias y avisos de seguridad.
- `Cargo.lock` y `bun.lock` versionados.
- PDB de release conservados en un almacenamiento privado.
- Shaders compilados y versionados.
- Manifiesto de release con hashes.
- Firma Authenticode de los ejecutables y del instalador.
- Instalación por usuario como opción predeterminada.
- Instalación por máquina como opción avanzada.
- Actualizador separado, con staging y rollback.

Para las versiones de Windows y WebView2 hay que definir una matriz de compatibilidad; el instalador no debe asumir que el runtime está presente.

---

#### Roadmap técnico recomendado

No intentaría desarrollar simultáneamente Dock, Menu Bar, Dynamic Island, widgets, Launchpad y administrador de ventanas. El orden debe validar primero las capacidades de las que dependen todas las demás.

    **Fase 0 — Decisiones y especificaciones**

    Cerrar contratos, ownership, modelo de procesos, compatibilidad, seguridad, ciclo de vida y criterios de aceptación.

    **Fase 1 — Laboratorios técnicos**

    Ejecutar los siete PoC. Rechazar cualquier integración que no cumpla los criterios establecidos.

    **Fase 2 — Runtime mínimo**

    Ventanas nativas, Composition, recursos gráficos, eventos, input, display y recuperación.

    **Fase 3 — Primer Dock funcional**

    Iconos, discovery, agrupación, activación, magnificación, menús y previews básicos.

    **Fase 4 — Hybrid UI**

    Registro de componentes React, bridge tipado, WebView2 bajo demanda y recuperación.

    **Fase 5 — Plataforma de escritorio**

    Menu Bar, Dynamic Island, widgets nativos y Launchpad.

    **Fase 6 — Estabilidad comercial**

    Actualizador, instalador, compatibilidad, accesibilidad, seguridad, pruebas largas y distribución Steam/independiente.

#### Documentación que deben utilizar los agentes de IA

No basta con tener un `README.md` enorme. Recomiendo separar especificaciones, decisiones, contratos y procedimientos.

```text
docs/
├── 00-project/
│   ├── PRODUCT_VISION.md
│   ├── SCOPE_V1.md
│   └── GLOSSARY.md
├── 01-architecture/
│   ├── SYSTEM_ARCHITECTURE.md
│   ├── PROCESS_MODEL.md
│   ├── THREAD_OWNERSHIP.md
│   ├── DEPENDENCY_RULES.md
│   ├── STATE_MODEL.md
│   └── EVENT_MODEL.md
├── 02-platform/
│   ├── WINDOW_MANAGEMENT.md
│   ├── SHELL_INTEGRATION.md
│   ├── INPUT_SYSTEM.md
│   ├── DISPLAY_MANAGEMENT.md
│   ├── SESSION_LIFECYCLE.md
│   └── NOTIFICATIONS.md
├── 03-graphics/
│   ├── GRAPHICS_ARCHITECTURE.md
│   ├── RESOURCE_OWNERSHIP.md
│   ├── COLOR_AND_HDR.md
│   ├── MATERIALS.md
│   ├── ANIMATION_ENGINE.md
│   └── GPU_RECOVERY.md
├── 04-hybrid-ui/
│   ├── WEBVIEW_HOST.md
│   ├── COMPONENT_REGISTRY.md
│   ├── BRIDGE_PROTOCOL.md
│   ├── INPUT_FORWARDING.md
│   └── WEBVIEW_SECURITY.md
├── 05-services/
│   ├── PERSISTENCE.md
│   ├── DATABASE_SCHEMA.md
│   ├── MIGRATIONS.md
│   ├── CONFIGURATION.md
│   └── DESIGN_TOKENS.md
├── 06-security/
│   ├── THREAT_MODEL.md
│   ├── PERMISSIONS.md
│   ├── IPC_SECURITY.md
│   └── UPDATE_SECURITY.md
├── 07-build-release/
│   ├── BUILD_PIPELINE.md
│   ├── RELEASE_PROCESS.md
│   ├── INSTALLER.md
│   └── UPDATE_ROLLBACK.md
├── 08-quality/
│   ├── TEST_PLAN.md
│   ├── COMPATIBILITY_MATRIX.md
│   ├── PERFORMANCE_PLAN.md
│   └── FAILURE_SCENARIOS.md
├── 09-labs/
│   ├── LAB_01_COMPOSITION.md
│   ├── LAB_02_WEBVIEW2.md
│   ├── LAB_03_DISCOVERY.md
│   ├── LAB_04_INPUT.md
│   ├── LAB_05_DISPLAY.md
│   ├── LAB_06_RECOVERY.md
│   └── LAB_07_PERFORMANCE.md
├── decisions/
│   ├── ADR-0001-platform.md
│   ├── ADR-0002-graphics.md
│   ├── ADR-0003-webview2.md
│   └── ADR-0004-process-model.md
└── ai/
    ├── AGENT_RULES.md
    ├── MODULE_OWNERSHIP.md
    ├── IMPLEMENTATION_PROTOCOL.md
    ├── TESTING_REQUIREMENTS.md
    └── CHANGE_APPROVAL.md
```

##### Reglas obligatorias para los agentes

1. Leer el documento del módulo y sus dependencias antes de modificar código.
2. No modificar contratos públicos sin actualizar su documentación y pruebas.
3. No crear nuevas dependencias entre módulos sin justificarlo.
4. No introducir APIs privadas de Windows sin aprobación arquitectónica explícita.
5. No modificar simultáneamente el mismo subsistema desde agentes distintos.
6. Toda funcionalidad debe incluir pruebas y criterios de aceptación.
7. Toda decisión importante debe registrarse como ADR.
8. No marcar una integración como validada si solo existe documentación o código sin ejecutar.

---

#### Mi veredicto

La dirección tecnológica sigue siendo buena: Rust, Windows Composition, Canvas, D3D11 y WebView2 selectivo son una base razonable para el producto que queremos construir.

Pero hay tres asuntos que considero especialmente peligrosos si los ignoramos:

1. **La integración gráfica y WebView2.** Es la mayor incertidumbre técnica. Si no conseguimos que funcione correctamente con input, foco, escalado y recuperación, tendremos que rediseñar una parte importante de la interfaz.
2. **El modelo de ventanas y entrada.** No es suficiente con enumerar HWND y mostrar iconos. El comportamiento del escritorio tiene que ser coherente con fullscreen, ventanas modales, topmost, Explorer, múltiples monitores y restricciones de activación.
3. **El ownership de estado y recursos.** Si cada módulo, React y Rust mantienen sus propias versiones de la realidad, la complejidad crecerá rápidamente y los errores serán difíciles de diagnosticar.

**No empezaría todavía a generar cientos de archivos.** Primero ejecutaría los laboratorios y cerraría los ADR que dependan de sus resultados.

La investigación anterior nos dio una dirección. Esta auditoría nos permite convertirla en un diseño verificable, pero aún no hemos demostrado mediante código que todas las piezas puedan integrarse.

#### Fuentes oficiales principales

- Windows 10 — End of Support.
- Windows Composition — Microsoft Rust for Windows.
- Windows Canvas — Microsoft Rust for Windows.
- SetWinEventHook — Microsoft Learn.
- SetForegroundWindow — Microsoft Learn.
- QueryDisplayConfig — Microsoft Learn.
- WebView2 Security — Microsoft Learn.
- UserNotificationListener — Microsoft Learn.

**Siguiente paso que recomiendo:** convertir esta auditoría en un conjunto de especificaciones técnicas independientes, empezando por `SYSTEM_ARCHITECTURE.md`, `GRAPHICS_ARCHITECTURE.md`, `WINDOW_MANAGEMENT.md` y `HYBRID_UI_SPEC.md`, y después implementar únicamente los siete laboratorios. Así podremos entregar a los agentes documentos accionables, en lugar de una investigación extensa que todavía deja decisiones implícitas.

**Fuentes:**

1. [GitHub - microsoft/windows-rs: Rust for Windows · GitHub](https://github.com/microsoft/windows-rs/) (github.com)
2. [Rust for Windows - August 2026 · Issue #4867 · microsoft/windows-rs · GitHub](https://github.com/microsoft/windows-rs/issues/4867) (github.com)
3. [windows-rs/docs/crates/windows-composition.md at master · microsoft/windows-rs · GitHub](https://github.com/microsoft/windows-rs/blob/master/docs/crates/windows-composition.md) (github.com)
4. [Develop secure WebView2 apps - Microsoft Edge Developer documentation | Microsoft Learn](https://learn.microsoft.com/en-us/microsoft-edge/webview2/concepts/security) (learn.microsoft.com)
5. [windows-rs/docs/crates/windows-canvas.md at master · microsoft/windows-rs · GitHub](https://github.com/microsoft/windows-rs/blob/master/docs/crates/windows-canvas.md) (github.com)
6. [GitHub - microsoft/windows-rs: Rust for Windows · GitHub](https://github.com/microsoft/windows-rs?rev=acb5a1a7441033d9312b16842af02eb0c2b403dc) (github.com)
7. [Touch interactions developer guide - Windows apps | Microsoft Learn](https://learn.microsoft.com/en-us/windows/apps/develop/input/touch-developer-guide) (learn.microsoft.com)
8. [Rust for Windows – July 2026 · Issue #4769 · microsoft/windows-rs · GitHub](https://github.com/microsoft/windows-rs/issues/4769) (github.com)
9. [Handle pointer input - Windows apps | Microsoft Learn](https://learn.microsoft.com/en-us/windows/apps/develop/input/handle-pointer-input) (learn.microsoft.com)
10. [UserNotificationListener Class (Windows.UI.Notifications.Management) - Windows apps | Microsoft Learn](https://learn.microsoft.com/en-us/uwp/api/windows.ui.notifications.management.usernotificationlistener?view=winrt-26100) (learn.microsoft.com)
11. [WM_POWER message (WinUser.h) - Win32 apps | Microsoft Learn](https://learn.microsoft.com/en-us/windows/win32/power/wm-power) (learn.microsoft.com)

---

## #17 · Usuario · 24/11/2026, 8:43:29

Aun no queremos crear las SDD ya que estamos priorizando toda la investigacion por favor, continuemos investigando los puntos que dejamos y busquemos mas informacion util.. no me muestres codigo por favor ya que estamos 100% investigando todo lo que deberemos de cubrir antes de programar

---

## #18 · ChatGPT · 24/11/2026, 8:43:31 · gpt-6

Perfecto. Entonces seguimos en **fase de investigación**, sin crear SDD, sin generar código y sin empezar a definir archivos del proyecto.

También voy a cambiar el enfoque: no volveré a desarrollar los apartados que ya tienen una dirección razonable. Vamos a buscar los detalles que suelen quedar ocultos hasta que una aplicación de escritorio compleja empieza a interactuar con Windows de verdad.

En esta siguiente investigación me concentraré en seis áreas que todavía merecen mucha más profundidad:

1. Ciclo de vida completo de Windows: sesiones, bloqueo, suspensión, reanudación, cierre de sesión y reinicio de Explorer.
2. Comportamiento del Dock frente a fullscreen, juegos, ventanas topmost, ventanas modales y cambios de escritorio.
3. Integración con el Shell: bandeja del sistema, iconos, inicio automático, notificaciones del sistema y convivencia con la barra de tareas.
4. Accesibilidad y automatización: UI Automation, lectores de pantalla, navegación por teclado y controles nativos frente a React.
5. Identidad y ciclo de vida de aplicaciones: procesos auxiliares, aplicaciones empaquetadas, ventanas efímeras y múltiples instancias.
6. Robustez operativa: bloqueos, cierres inesperados, reinicios, actualizaciones y recuperación sin perder el estado.

No daré por resuelto un comportamiento simplemente porque exista una API. Nos interesa saber qué garantiza Windows, qué deja bajo responsabilidad de nuestra aplicación y qué depende de la versión del sistema.

### Investigación complementaria: comportamiento real del Shell de Windows

Esta investigación revela varios detalles que merecen incorporarse a nuestras consideraciones arquitectónicas. Algunos son especialmente importantes porque Windows ya ofrece mecanismos específicos para gestionarlos, pero sus garantías son más limitadas de lo que parece.

#### 1. Ciclo de vida de Windows: nuestra aplicación debe entender las sesiones

P0 · Ciclo de vida

Hasta ahora habíamos contemplado suspensión, reanudación y reinicio de Explorer como problemas independientes. En realidad, debemos tratarlos como parte de un único sistema de ciclo de vida.

##### 1.1 Bloqueo, desbloqueo y cambio de sesión

Windows proporciona mecanismos documentados para detectar estos cambios:

- `WTSRegisterSessionNotification`.
- `WM_WTSSESSION_CHANGE`.
- `WTS_SESSION_LOCK`.
- `WTS_SESSION_UNLOCK`.
- `WTS_CONSOLE_DISCONNECT`.
- `WTS_CONSOLE_CONNECT`.
- `WTS_REMOTE_CONNECT`.
- `WTS_REMOTE_DISCONNECT`.
- `WTS_SESSION_LOGON`.
- `WTS_SESSION_LOGOFF`.

La aplicación registra una ventana para recibir los cambios y los procesa desde su WindowProc. Puede registrarse para la sesión actual o para todas las sesiones.[1][2]

**¿Qué significa para nuestro producto?**

No debemos mantener el Dock interactivo durante un bloqueo de sesión ni asumir que los recursos visuales continúan disponibles después de un cambio de sesión.

| Situación | Comportamiento esperado |
|---|---|
| Bloqueo | Detener interacciones y ocultar superficies visibles |
| Desbloqueo | Reconstruir visibilidad y comprobar monitores |
| Cambio a Remote Desktop | Reevaluar resolución, DPI y capacidades gráficas |
| Desconexión de consola | Suspender superficies asociadas a esa salida |
| Cierre de sesión | Finalizar limpiamente y preservar configuración |
| Nueva sesión | Crear un runtime independiente |

**Nuevo riesgo: múltiples sesiones de Windows.**

No debemos confundir múltiples instancias de nuestra aplicación con múltiples sesiones de usuario.

Dos usuarios pueden tener sesiones distintas en un mismo equipo. Una instancia ejecutada en una sesión no debe intentar controlar las ventanas de otra sesión como si fueran parte del mismo escritorio.

Esto también refuerza nuestra decisión de no convertir el proceso principal en un servicio de Windows. El Dock es una aplicación interactiva de usuario, no un servicio de sistema.

##### 1.2 Suspensión e hibernación: hay menos tiempo del que parece

Windows proporciona:

- `WM_POWERBROADCAST`.
- `PBT_APMSUSPEND`.
- `PBT_APMRESUMEAUTOMATIC`.
- `PBT_APMRESUMESUSPEND`.
- `RegisterPowerSettingNotification`.
- `RegisterSuspendResumeNotification`.

Un detalle importante: `PBT_APMSUSPEND` permite preparar la suspensión, pero Windows concede aproximadamente dos segundos para procesar esa notificación. No debemos utilizarla para guardar toda la base de datos, vaciar grandes colas o reconstruir recursos gráficos.[3][4][5]

Además, `PBT_APMRESUMEAUTOMATIC` no significa que el usuario ya esté presente. Windows puede reanudar automáticamente el sistema antes de que exista actividad del usuario. Si después detecta actividad, puede enviar `PBT_APMRESUMESUSPEND`.[6][7]

**Consecuencia arquitectónica:** necesitamos distinguir entre:

- Sistema reanudado.
- Usuario presente.
- Escritorio disponible.
- Pantallas enumeradas.
- Dispositivo gráfico disponible.
- Interfaz preparada para recibir interacciones.

No son el mismo estado.

P0 No podemos reconstruir el Dock simplemente al recibir un evento de resume. Primero hay que comprobar el estado de la sesión, la topología de pantallas y la disponibilidad del dispositivo gráfico.

---

#### 2. Dock, fullscreen y Z-order: descubrimiento importante sobre AppBar

P0 · Comportamiento visual

Aquí encontramos un comportamiento documentado que influye directamente en cómo debemos diseñar el Dock.

Microsoft documenta que las aplicaciones AppBar reciben:

- `ABN_FULLSCREENAPP`.
- `ABN_STATECHANGE`.
- `ABN_WINDOWARRANGE`.

Cuando una aplicación fullscreen aparece, el AppBar debe descender al fondo del Z-order. Cuando desaparece la última aplicación fullscreen, puede restaurar su posición.[1]

Esto es relevante porque el sistema ya contempla expresamente que una barra acoplada al borde de pantalla no debe obstaculizar una aplicación fullscreen.

##### 2.1 Diferenciar cuatro escenarios

No podemos tratar todas las ventanas a pantalla completa de la misma manera.

| Escenario | Consideración |
|---|---|
| Fullscreen exclusivo | El Dock no debe intentar superponerse ni interferir |
| Borderless fullscreen | Puede comportarse como una ventana normal maximizada, pero debemos detectar su contexto |
| Ventana maximizada | El Dock debe respetar su política de espacio reservado |
| Ventana topmost | No debe provocar que nuestro Dock cambie arbitrariamente su propio orden |

La distinción entre fullscreen exclusivo y borderless es particularmente importante para juegos.

Una aplicación puede cubrir toda la pantalla sin utilizar el modo exclusivo. Por tanto, una política que dependa exclusivamente de las notificaciones AppBar no será suficiente para identificar todos los casos visuales.

##### 2.2 La decisión de AppBar sigue abierta

Hay dos diseños posibles:

**Dock flotante**

- No reserva espacio de trabajo.
- Permite una experiencia más cercana a macOS cuando está visible.
- Necesita gestionar colisiones con ventanas y fullscreen.
- Su visibilidad depende más de nuestra lógica.

**Dock integrado mediante AppBar**

- Windows conoce su posición y reserva espacio.
- Puede coordinarse con otras AppBars y la barra de tareas.
- Tiene restricciones de ubicación y comportamiento.
- Debe responder correctamente a las notificaciones del sistema.

No recomiendo decidirlo definitivamente todavía.

Hay que comparar ambos comportamientos en Windows 10 y 11, con taskbar auto-hide, monitores múltiples y juegos fullscreen.

##### 2.3 Un detalle adicional: AppBar autohide no es ilimitado

Windows permite múltiples AppBars, pero solamente una puede registrar autohide por cada borde de pantalla. La primera que registra ese borde obtiene la posición.[1]

Esto significa que nuestro Dock no puede asumir que tendrá el control exclusivo de los bordes.

Si otra aplicación ya utiliza ese mecanismo, debemos contemplar un comportamiento alternativo.

**Nuevo hallazgo WIN-005:** el sistema de visibilidad automática del Dock debe poder funcionar sin depender exclusivamente del registro AppBar autohide.

---

#### 3. Reinicio de Explorer y bandeja del sistema

P1 · Integración Shell

Hay una diferencia entre sobrevivir al reinicio de Explorer y reconstruir nuestra integración con él.

Windows documenta el mensaje `TaskbarCreated`, registrado mediante `RegisterWindowMessage`.

Cuando se recrea la barra de tareas, el Shell difunde ese mensaje a las ventanas de nivel superior. Las aplicaciones deben asumir que los iconos que habían registrado en el área de notificación han desaparecido y volver a agregarlos.[8][2]

##### 3.1 La bandeja del sistema no pertenece a nuestro Dock

La API principal es `Shell_NotifyIcon`.

Permite:

- Agregar iconos.
- Modificarlos.
- Eliminarlos.
- Recibir interacciones.
- Asociar identificadores GUID.
- Mostrar información y notificaciones.

Microsoft recomienda utilizar GUID para identificar los iconos y advierte que el usuario debe conservar el control sobre qué iconos aparecen en el área de notificación.[2][9]

Aquí debemos tomar una decisión de producto:

¿Queremos crear una bandeja visual propia estilo macOS, o simplemente integrar una representación de los iconos de la bandeja original?

Son dos proyectos muy diferentes.

La API `Shell_NotifyIcon` registra iconos en el área de notificación de Windows; no proporciona por sí misma una API pública general para extraer, enumerar y reconstruir toda la bandeja de terceros dentro de nuestra interfaz.

Por eso, no debemos prometer una réplica completa del System Tray mediante esa API.

##### 3.2 Qué debemos investigar posteriormente

- Cómo mostrar el área de desbordamiento.
- Cómo interactuar con iconos de terceros.
- Cómo respetar los menús contextuales de aplicaciones.
- Cómo gestionar iconos con DPI diferentes.
- Qué sucede cuando una aplicación desaparece sin eliminar su icono.
- Cómo se recuperan los iconos después de reiniciar Explorer.

Mi recomendación inicial es mantener la bandeja original de Windows y estudiar una integración visual propia sin apropiarnos de su funcionamiento interno.

---

#### 4. Accesibilidad: hay un sistema de Windows que no habíamos desarrollado suficientemente

P0 · Arquitectura de interfaz

Esta área merece bastante atención.

Windows utiliza **UI Automation (UIA)** como infraestructura de accesibilidad y automatización.

No es simplemente una función para lectores de pantalla. También es utilizada por herramientas de automatización, pruebas y control programático de interfaces.[10][11]

##### 4.1 Nuestro Dock necesita ser un proveedor accesible

Debemos distinguir dos roles:

- UI Automation Client: una aplicación que consulta o manipula interfaces ajenas.
- UI Automation Provider: una aplicación que expone sus propios controles para que otros sistemas puedan entenderlos.

Nuestro Desktop Shell necesita principalmente el segundo.

Por ejemplo, un icono del Dock debe poder comunicar:

- Nombre de la aplicación.
- Estado de ejecución.
- Estado de ventana minimizada.
- Cantidad de ventanas.
- Acción de activación.
- Acciones contextuales.
- Estado seleccionado o enfocado.

No basta con dibujar un icono visualmente atractivo.

##### 4.2 Problema de los elementos renderizados por Composition

Si dibujamos 30 iconos dentro de una única superficie visual, Windows no necesariamente conocerá esos 30 elementos como controles individuales.

La interfaz gráfica puede verse perfectamente, pero los lectores de pantalla podrían percibir solamente una ventana sin contenido accesible.

UI Automation contempla árboles de elementos y fragmentos de diferentes frameworks. Los proveedores personalizados permiten exponer controles que no corresponden directamente a un HWND independiente.[11][5]

**Esto afecta directamente a nuestra arquitectura gráfica.**

Debemos estudiar cómo exponer semánticamente los elementos del Dock sin crear 30 ventanas nativas únicamente para satisfacer la accesibilidad.

La misma consideración se aplica a:

- Dynamic Island.
- Widgets.
- Launchpad.
- Menús personalizados.
- Previsualizaciones de ventanas.

##### 4.3 React y accesibilidad

React dispone de su propio árbol semántico, pero debemos verificar cómo se expone a Windows UI Automation a través de WebView2.

No debemos asumir que la semántica web y la accesibilidad de una interfaz nativa son equivalentes en todos los escenarios.

Hay que investigar:

- Navegación con lectores de pantalla.
- Acceso mediante teclado.
- Orden de tabulación.
- Nombres accesibles.
- Estados y roles.
- Foco entre HWND y WebView2.
- Escalado de texto.
- Contraste y movimiento reducido.

**Nuevo hallazgo UX-001:** la accesibilidad debe formar parte del sistema de componentes desde el principio, no añadirse después de finalizar el diseño visual.

---

#### 5. Inicio automático y múltiples instancias

P1 · Runtime

Hay dos problemas diferentes que todavía no hemos cerrado.

##### 5.1 Inicio automático

Tenemos que investigar las diferencias entre:

- Registro `Run` del usuario.
- Carpeta Startup.
- Tareas programadas.
- Mecanismos de inicio de aplicaciones empaquetadas.
- Inicio después de una actualización de Windows.

No debemos utilizar el inicio automático para lanzar indiscriminadamente todos los subsistemas.

El comportamiento recomendado es:

1. Windows inicia la aplicación.
2. Se comprueba si ya existe una instancia para la sesión del usuario.
3. Se inicia el runtime mínimo.
4. Se reconstruye el estado.
5. Se inicializan los servicios y superficies necesarios.
6. Se activa WebView2 únicamente cuando sea requerido.

El inicio automático debe ser configurable y fácil de desactivar.

##### 5.2 Múltiples instancias

Aquí recomiendo distinguir tres conceptos:

- Una instancia por sesión de Windows.
- Una instancia por usuario.
- Procesos auxiliares del mismo producto.

No debemos asumir que un mutex global para todo el equipo es suficiente.

Una instancia principal debe ser responsable de las ventanas del escritorio de esa sesión. Los procesos auxiliares deben tener una identidad y una función delimitadas.

También debemos definir qué sucede si el usuario abre nuevamente el ejecutable:

- ¿Se enfoca la instancia existente?
- ¿Se abre el panel de configuración?
- ¿Se permite una instancia de diagnóstico?
- ¿Se rechaza la segunda instancia?

Mi recomendación es una única instancia principal por sesión interactiva, con comunicación local autenticada para solicitudes secundarias.

---

#### 6. Recuperación: Windows ofrece un mecanismo adicional que no habíamos considerado

P1 · Recuperación

Microsoft ofrece Application Recovery and Restart (ARR), integrado con Windows Error Reporting.

Las funciones relevantes son:

- `RegisterApplicationRecoveryCallback`.
- `ApplicationRecoveryInProgress`.
- `ApplicationRecoveryFinished`.
- `RegisterApplicationRestart`.

El sistema puede permitir guardar datos antes de finalizar una aplicación que ha experimentado un error no controlado o que deja de responder, y puede reiniciarla posteriormente si se ha registrado para ello.[3][6][4]

Pero hay limitaciones importantes:

- No es un sustituto de nuestro propio supervisor.
- No garantiza recuperar todos los recursos gráficos.
- No garantiza restaurar el estado exacto de cada ventana.
- La recuperación no debe depender de realizar una operación enorme en el momento del fallo.
- La documentación indica condiciones específicas para el reinicio después de una aplicación no responsiva o una excepción.

La estrategia adecuada es combinar tres niveles:

| Nivel | Responsable | Objetivo |
|---|---|---|
| Recuperación interna | Aplicación | Restaurar WebView2, gráficos y subsistemas |
| Recuperación de Windows | WER / ARR | Recuperación y reinicio ante determinados fallos |
| Watchdog externo | Nuestro producto | Detectar que el proceso principal ha desaparecido y actuar según política |

No debemos reiniciar inmediatamente una aplicación que está cerrándose voluntariamente o que se encuentra en una actualización.

También debemos evitar bucles de reinicio cuando existe un fallo persistente.

---

### 7. Nuevos problemas que incorporaría a nuestra lista de investigación

He añadido los siguientes hallazgos a los anteriores:

| ID | Área | Prioridad | Investigación pendiente |
|---|---|---:|---|
| LIFE-002 | Session | P0 | Ciclo de vida de sesiones de Windows |
| LIFE-003 | Power | P0 | Estados diferenciados de resume y disponibilidad |
| WIN-005 | AppBar | P0 | Alternativa a autohide cuando el borde ya está ocupado |
| WIN-006 | Fullscreen | P0 | Diferenciar fullscreen exclusivo y borderless |
| SHELL-001 | Tray | P1 | Límites reales de Shell_NotifyIcon |
| SHELL-002 | Explorer | P1 | Reconstrucción de iconos y estado después de reinicio |
| UX-001 | Accessibility | P0 | UI Automation Provider para controles personalizados |
| WEB-003 | Accessibility | P1 | Integración de accesibilidad WebView2–Windows |
| PROC-002 | Runtime | P1 | Una instancia por sesión y coordinación de procesos |
| PROC-003 | Startup | P1 | Inicio automático y comportamiento después de actualizaciones |
| REC-001 | Recovery | P1 | Integración con Windows Error Reporting |
| REC-002 | Recovery | P1 | Prevención de bucles de reinicio |

---

### 8. Qué debemos investigar a continuación

Todavía quedan áreas que pueden condicionar considerablemente nuestra arquitectura y que no quiero pasar por alto.

**Próximos bloques de investigación**
Pendientes

**A. Windows Shell profundo**

Jump Lists, AppUserModelID, activación de aplicaciones, accesos directos, iconos, asociaciones, notificaciones y límites de las APIs públicas.

---

**B. Window Manager avanzado**

Ventanas owned, owner chains, child windows, tool windows, ventanas UWP, cloaking, overlays, Alt+Tab, Snap Layouts y escritorios virtuales.

---

**C. Input avanzado**

Raw Input, pointer input, gestos, hooks globales, low-level keyboard hooks, drag-and-drop OLE, captura y restricciones de integridad/UIPI.

---

**D. Display y gráficos avanzados**

HDR, ICC, EDID, DisplayConfig, MPO, tearing, VRR, optimización energética y cambios de GPU.

---

**E. Dynamic Island y multimedia**

Windows Media Session Manager, Global System Media Transport Controls, notificaciones, controles multimedia y actividades propias.

---

**F. Seguridad profunda**

UIPI, niveles de integridad, COM security, Named Pipes, ACL, inyección de código, DLL hijacking, supply chain y actualización segura.

Mi propuesta es continuar con **Windows Shell profundo y Window Manager avanzado**. Son las áreas que más pueden afectar a la convivencia con Explorer, la agrupación de aplicaciones, el Dock y la sensación de integración nativa con Windows.

Y una regla que mantendré en adelante: seguiremos acumulando conocimiento, riesgos, alternativas y evidencias. Nada de convertir todavía esta investigación en SDD, código o estructuras de archivos.

#### Documentación oficial consultada

- WM_WTSSESSION_CHANGE.
- WTSRegisterSessionNotification.
- WM_POWERBROADCAST.
- Using Application Desktop Toolbars.
- Notifications and the Notification Area.
- UI Automation Providers Overview.
- Implement a Server-Side UI Automation Provider.
- Using Application Recovery and Restart.

**Fuentes:**

1. [Using Application Desktop Toolbars - Win32 apps | Microsoft Learn](https://learn.microsoft.com/en-us/windows/win32/shell/application-desktop-toolbars) (learn.microsoft.com)
2. [Notifications and the Notification Area - Win32 apps | Microsoft Learn](https://learn.microsoft.com/en-us/windows/win32/shell/notification-area) (learn.microsoft.com)
3. [Registering for Application Restart - Win32 apps | Microsoft Learn](https://learn.microsoft.com/en-us/windows/win32/recovery/registering-for-application-restart) (learn.microsoft.com)
4. [Registro para la recuperación de aplicaciones - Win32 apps | Microsoft Learn](https://learn.microsoft.com/es-es/windows/win32/recovery/registering-for-application-recovery) (learn.microsoft.com)
5. [Registro para eventos de Power - Win32 apps | Microsoft Learn](https://learn.microsoft.com/es-es/windows/win32/power/registering-for-power-events) (learn.microsoft.com)
6. [Using Application Recovery and Restart - Win32 apps | Microsoft Learn](https://learn.microsoft.com/en-us/windows/win32/recovery/using-application-recovery-and-restart) (learn.microsoft.com)
7. [PBT_APMRESUMESUSPEND event (WinUser.h) - Win32 apps | Microsoft Learn](https://learn.microsoft.com/en-us/windows/win32/power/pbt-apmresumesuspend) (learn.microsoft.com)
8. [Barra de tareas - Win32 apps | Microsoft Learn](https://learn.microsoft.com/es-es/windows/win32/shell/taskbar) (learn.microsoft.com)
9. [Notificaciones y el área de notificación - Win32 apps | Microsoft Learn](https://learn.microsoft.com/es-es/windows/win32/shell/notification-area) (learn.microsoft.com)
10. [UI Automation Clients Overview - Win32 apps | Microsoft Learn](https://learn.microsoft.com/en-us/windows/desktop/WinAuto/uiauto-clientsoverview) (learn.microsoft.com)
11. [The Taskbar - Win32 apps | Microsoft Learn](https://learn.microsoft.com/en-us/windows/win32/shell/taskbar) (learn.microsoft.com)

---

## #19 · Usuario · 24/11/2026, 8:44:56

Perfecto investigalo por favor y sobre todo el tema de RUST para integrarlo a nuestra idea y el hibrido con REACT + typescript

---

## #20 · ChatGPT · 24/11/2026, 8:44:57 · gpt-6

### Investigación técnica: Windows Shell, Window Manager y la integración Rust + React/TypeScript

Vamos a profundizar especialmente en cómo convertir Rust en el núcleo de un escritorio Windows real, y cómo aprovechar React sin terminar construyendo una aplicación web disfrazada de aplicación nativa.

La cuestión central es esta: **Rust debe controlar el escritorio y sus capacidades nativas; React debe aportar componentes visuales especializados que no tenga sentido reinventar.** Pero hay que estudiar con cuidado las fronteras entre ambos, porque el mayor riesgo no es que cada tecnología funcione por separado, sino que la interacción entre ellas introduzca latencia, problemas de foco, duplicación de estado o consumo excesivo de recursos.

Esta investigación se divide en cuatro bloques:

1. Windows Shell y su integración con aplicaciones.
2. Window Manager y las particularidades de las ventanas reales.
3. Rust como plataforma nativa y sus posibilidades de integración.
4. Arquitectura híbrida Rust + WebView2 + React + TypeScript, incluyendo los límites que debemos respetar.

No vamos a crear SDD ni código. Las propuestas serán conclusiones de investigación y decisiones todavía pendientes de validación.

### 1. Windows Shell: qué podemos aprovechar realmente

El primer descubrimiento es que Windows ya tiene un modelo bastante completo para identificar aplicaciones, agrupar sus ventanas y asociarlas con acciones del Shell. Nuestro error sería intentar reconstruir esas capacidades desde cero utilizando únicamente nombres de procesos y HWND.

#### 1.1 AppUserModelID: mucho más importante de lo que parece

P0 · Identidad de aplicaciones

Windows utiliza `AppUserModelID` para asociar procesos, ventanas, accesos directos y elementos de la barra de tareas con una aplicación.

Esto es especialmente relevante para nosotros porque queremos agrupar ventanas por aplicación.

Microsoft documenta que una aplicación con múltiples procesos puede necesitar un AppUserModelID explícito para que sus ventanas aparezcan agrupadas bajo una misma identidad. También permite que una aplicación tenga diferentes identificadores para experiencias que el usuario percibe como aplicaciones independientes.[12][9]

**Pero hay una limitación importante:** no todas las aplicaciones proporcionan un AppUserModelID explícito. En esos casos Windows puede utilizar heurísticas internas, y no siempre podemos recuperar el identificador que el propio sistema ha asignado.[12]

Por tanto, no podemos utilizar AppUserModelID como única fuente de identidad.

##### Qué debemos distinguir

| Identidad | Qué representa | Durabilidad |
|---|---|---|
| PID | Instancia de un proceso | Temporal |
| HWND | Ventana concreta | Temporal |
| AUMID | Identidad lógica de aplicación | Relativamente estable |
| Package Family Name | Familia de paquete MSIX/UWP | Estable mientras el paquete conserve identidad |
| Ruta ejecutable | Ubicación del ejecutable | Puede cambiar |
| Publisher | Editor de la aplicación | No identifica por sí solo una aplicación |
| Application Identity propia | Identidad normalizada de nuestro sistema | Debe ser persistente |

La recomendación es que nuestro administrador de ventanas tenga una identidad propia, construida a partir de varias evidencias.

El AUMID debe ser una de las fuentes principales, no el identificador universal.

##### Una particularidad muy interesante: AppUserModelID y ventanas auxiliares

Una aplicación puede crear varios procesos y ventanas que Windows agrupa bajo una misma aplicación.

Esto nos permite entender mejor situaciones como:

- Navegadores con procesos auxiliares.
- Aplicaciones Electron.
- Suites de oficina.
- Aplicaciones con múltiples ventanas.
- Aplicaciones que crean procesos para mostrar diálogos.
- Aplicaciones empaquetadas.

No debemos agrupar todas las ventanas de un proceso automáticamente, ni separar todas las ventanas por PID.

La agrupación debe basarse en identidad lógica y clasificación de ventanas.

---

#### 1.2 Jump Lists: podemos aprovechar el ecosistema de Windows

P1 · Integración Shell

Windows proporciona Jump Lists para mostrar destinos recientes, frecuentes y tareas asociadas a aplicaciones.

Las APIs relevantes incluyen:

- `ICustomDestinationList`.
- `IApplicationDestinations`.
- `IApplicationDocumentLists`.
- `SHAddToRecentDocs`.
- Propiedades `System.AppUserModel.*`.

La documentación de Microsoft explica que el AppUserModelID debe mantenerse consistente entre ventanas, procesos, accesos directos y Jump Lists cuando la aplicación utiliza un identificador explícito.[12][13]

Esto abre una posibilidad interesante para nuestro producto:

**El menú contextual de una aplicación en el Dock podría combinar información nativa de Windows con acciones visuales propias.**

Por ejemplo:

- Abrir aplicación.
- Abrir una ventana nueva.
- Mostrar ventanas abiertas.
- Acceder a documentos recientes.
- Acceder a tareas proporcionadas por la aplicación.

Sin embargo, no debemos asumir que podemos obtener todas las Jump Lists de terceros y reproducirlas de forma idéntica en nuestra interfaz. Necesitamos investigar las interfaces públicas disponibles para consultar y personalizar destinos, así como los límites de las aplicaciones que no declaran correctamente su identidad.

Mi recomendación es no reinventar el modelo de tareas y destinos de Windows, sino estudiar cómo presentarlo de forma coherente dentro de nuestro Dock.

---

#### 1.3 ShellExecute: una pieza fundamental para lanzar aplicaciones

Hasta ahora hemos hablado bastante de descubrir y activar ventanas, pero no hemos profundizado suficientemente en cómo lanzar aplicaciones correctamente.

`ShellExecuteEx` es una API especialmente relevante porque permite delegar al Shell la apertura de archivos, carpetas, aplicaciones y protocolos.

Esto evita que nuestro Dock dependa exclusivamente de rutas directas a ejecutables.

Debemos contemplar:

- Aplicaciones Win32 tradicionales.
- Aplicaciones empaquetadas.
- Accesos directos `.lnk`.
- Protocolos registrados.
- Documentos asociados a aplicaciones.
- Aplicaciones que requieren argumentos.
- Aplicaciones que delegan la activación en un proceso ya existente.

**Conclusión:** el lanzador del Dock debería tener una capa de activación basada en el Shell, no ser simplemente un ejecutor de archivos `.exe`.

Esto también permite que el producto respete mejor las asociaciones y mecanismos de lanzamiento del usuario.

---

### 2. Window Manager: los detalles que pueden romper nuestro Dock

#### 2.1 Owned Windows y Owner Windows

P0 · Clasificación de ventanas

Este es uno de los aspectos más importantes de Win32 y merece mucha atención.

Windows diferencia entre:

- Parent/Child windows.
- Owner/Owned windows.

No son equivalentes.

Una ventana owned tiene restricciones específicas:

- Siempre permanece por encima de su owner en el Z-order.
- Se oculta cuando su owner se minimiza.
- Windows la destruye automáticamente cuando se destruye su owner.

Los diálogos y cuadros de mensaje son ejemplos habituales de ventanas owned.[7]

¿Por qué importa?

Imagina que el Dock detecta una ventana de una aplicación y la considera una ventana independiente.

Pero en realidad es un diálogo perteneciente a otra ventana.

Si la agrupamos incorrectamente:

- Podríamos mostrar un icono adicional.
- Podríamos ofrecer una previsualización incorrecta.
- Podríamos activar el diálogo sin restaurar su ventana principal.
- Podríamos interpretar que la aplicación tiene una ventana adicional.
- Podríamos producir resultados incoherentes al minimizar o cerrar.

##### La distinción que necesitamos

| Tipo | Tratamiento recomendado |
|---|---|
| Ventana principal | Puede representar una aplicación |
| Ventana owned | Asociarla a su owner |
| Ventana child | No tratarla como aplicación independiente |
| Dialog | Asociarlo a su contexto principal |
| Tool window | Clasificar según su función |
| Popup temporal | No persistir como ventana normal |
| Ventana auxiliar | Analizar su relación con la aplicación |
| Ventana independiente | Puede representar otra instancia visual |

Hay una regla especialmente importante: Windows no permite transferir arbitrariamente el ownership de una ventana después de crearla. Esto debe influir en cómo interpretamos la jerarquía y cómo reconstruimos las relaciones.[7]

---

#### 2.2 Z-order: no debemos imponer nuestro propio orden al escritorio

La guía de experiencia de usuario de Windows recomienda respetar el orden seleccionado por el usuario y mantener relacionadas las ventanas owned con sus ventanas principales.

También indica que restaurar una ventana principal debería restaurar sus ventanas secundarias asociadas.[6]

Esto nos da una orientación muy clara.

Nuestro Window Manager no debe comportarse como un administrador de ventanas alternativo que intenta controlar todas las ventanas.

Debe ser un **observador y coordinador de acciones**, respetando las decisiones de Windows.

##### Un problema que debemos evitar

Si un usuario activa una ventana desde el Dock, no debemos elevar indiscriminadamente todas las ventanas de esa aplicación.

Tenemos que identificar la ventana objetivo y su grupo de ownership.

Tampoco debemos activar una ventana independiente simplemente porque pertenece al mismo ejecutable.

Esta distinción es especialmente importante para:

- Chrome.
- Visual Studio.
- Photoshop.
- Aplicaciones de edición.
- Aplicaciones Electron.
- Aplicaciones con diálogos independientes.

##### Nuevo hallazgo WIN-007

La agrupación por aplicación debe tener dos niveles:

1. Grupo lógico de aplicación.
2. Grupo de ventanas y relaciones de ownership.

No son la misma entidad.

---

#### 2.3 Alt+Tab y Snap Layouts

Hay dos integraciones que no debemos intentar sustituir.

**Alt+Tab**

Windows mantiene su propio modelo de ventanas y aplicaciones. Nuestro Dock no debe modificarlo ni intentar implementar una versión alternativa que interfiera con el sistema.

**Snap Layouts**

Windows 11 ofrece mecanismos visuales para organizar ventanas. Nuestra aplicación debe respetar la geometría y los cambios producidos por el sistema.

La consecuencia es que el Dock debe reaccionar a cambios de posición y tamaño, no intentar imponer continuamente sus propias coordenadas sobre las ventanas ajenas.

Esto refuerza la importancia de `SetWinEventHook`, `WM_WINDOWPOSCHANGED`, eventos de display y reconciliación.

---

### 3. Rust: cómo encaja realmente en este producto

Dirección tecnológica recomendada

Ahora llegamos a la parte que más me interesa de tu pregunta.

Rust no debe ser simplemente el lenguaje que ejecuta las funciones de Windows. Puede ser el lenguaje que organiza toda la plataforma, desde la gestión de procesos hasta la escena gráfica.

La buena noticia es que el ecosistema oficial de Microsoft ha avanzado bastante.

#### 3.1 El ecosistema windows-rs está más completo

La investigación actual del repositorio oficial muestra un conjunto de crates especializados:

![Microsoft windows-rs](files/place-Microsoft-windows-rs.jpg)

**Microsoft windows-rs**

Bindings e integración nativa de Windows para Rust

Oficial

| Crate | Responsabilidad |

|---|---|

| `windows-core` | COM y WinRT |

| `windows-window` | HWND y message loop |

| `windows-composition` | Visual tree y composición |

| `windows-canvas` | Dibujo 2D |

| `windows-text` | DirectWrite |

| `windows-webview` | Host WebView2 |

| `windows-animation` | Windows Animation Manager |

| `windows-registry` | Registro de Windows |

| `windows-threading` | Thread pool |

| `windows-version` | Detección de versión |

| `windows-bindgen` | Generación de bindings |

Fuente: repositorio oficial de Microsoft.[1][2][3]

Hay una evolución importante: el proyecto está promoviendo crates especializados para que las bibliotecas no dependan innecesariamente de grandes paquetes de bindings.

La recomendación del repositorio es utilizar los crates enfocados cuando cubran la necesidad, reservar `windows` y `windows-sys` para casos apropiados y recurrir a `windows-bindgen` cuando haga falta generar bindings específicos.[1][3]

##### Pero debemos ser muy cuidadosos con la madurez

La serie 0.100 fue una etapa importante para la llegada de los crates de aplicaciones nativas. El repositorio ya muestra documentación posterior para `windows-webview` 0.101.

Esto es positivo, pero no debemos interpretar que todos los módulos tienen años de madurez productiva.[1][4]

Mi evaluación:

| Tecnología | Evaluación para nuestro proyecto |

|---|---|

| `windows-core` | Base razonable para COM/WinRT |

| `windows-window` | Muy prometedor; requiere validar casos avanzados |

| `windows-composition` | Muy prometedor; validar interoperabilidad |

| `windows-canvas` | Buena dirección para dibujo 2D |

| `windows-webview` | Prometedor, pero falta verificar el host de composición |

| `windows-animation` | Evaluar frente a Composition animations |

| `windows-reactor` | No es necesario para nuestra arquitectura React |

---

#### 3.2 Una decisión importante: no debemos adoptar Windows Reactor

Microsoft también está desarrollando `windows-reactor`, una biblioteca declarativa de UI respaldada por WinUI 3.

Es una alternativa interesante para aplicaciones Rust que quieren controles nativos y una experiencia declarativa.

Sin embargo, nosotros ya tenemos una dirección de producto distinta:

- Rust como plataforma nativa.

- Windows Composition para la escena.

- React y TypeScript para componentes visuales específicos.

- WebView2 para alojar esos componentes.

No necesitamos introducir Reactor para obtener una interfaz declarativa.

Además, `windows-composition` distingue entre sus modalidades `system` y `reactor`, que utilizan pilas diferentes y cuyos objetos no pueden mezclarse.[5][6]

**Mi recomendación es mantener `system` como dirección inicial y no adoptar Reactor en el núcleo.**

No porque Reactor sea malo, sino porque introducirlo añadiría otro framework de UI y otra frontera de interoperabilidad que no necesitamos.

---

#### 3.3 ¿Rust puede cubrir todo lo que necesitamos de Windows?

En gran medida, sí.

Rust puede trabajar directamente con:

- Win32.

- COM.

- WinRT.

- DWM.

- DXGI.

- Direct2D.

- Direct3D.

- Windows Shell.

- WebView2.

- UI Automation.

- Registro.

- Procesos.

- Hilos.

- Eventos.

- Named Pipes.

Microsoft documenta expresamente que Rust puede utilizar las APIs de Windows desde funciones tradicionales como `CreateWindowExW` hasta Direct3D y Composition.[2]

No necesitamos adoptar C++ como lenguaje principal para controlar el sistema.

Pero hay un matiz: **la existencia de bindings no significa que todos los contratos COM y todas las APIs especializadas tengan un wrapper Rust de alto nivel**.

Podemos necesitar:

- Bindings de bajo nivel.

- Implementación de interfaces COM.

- Interoperabilidad con objetos WinRT.

- Generación de bindings específicos.

- Adaptadores pequeños en C/C++ si una API o biblioteca concreta lo exige.

Eso no invalida Rust como lenguaje principal. Simplemente significa que no debemos convertir el objetivo de usar Rust al 100% en una restricción que impida utilizar una API necesaria.

Mi recomendación es que C++ sea una herramienta de interoperabilidad excepcional, no un segundo núcleo de la aplicación.

### 4. La arquitectura híbrida: Rust + WebView2 + React + TypeScript

Esta es la parte donde he encontrado una distinción importante que quiero destacar.

**No es lo mismo alojar WebView2 dentro de una ventana nativa que insertar su superficie dentro de nuestro árbol de Composition.**

La primera opción es relativamente directa. La segunda es la que realmente nos interesa para conseguir una interfaz híbrida integrada.

#### 4.1 Hay dos modalidades de integración

**Modalidad A — WebView2 como ventana o control convencional**

**Ventana nativa Rust**

**WebView2**

React + TypeScript

WebView2 ocupa un área controlada por una ventana nativa. Es una integración útil, pero limita la libertad de composición visual si buscamos una escena unificada.

---

**Modalidad B — WebView2 como superficie dentro de Composition**

**Composition Root Visual**

**Visual nativo**

Dock / materiales

**WebView2**

React / efectos

**Otros visuales nativos**

Sombras / overlays / animaciones

Permite integrar el contenido web dentro de una escena visual controlada por Windows Composition.

La documentación de Microsoft confirma que `CoreWebView2CompositionController.RootVisualTarget` admite como destino un `IDCompositionVisual` o un `Windows.UI.Composition.ContainerVisual`. También indica que el host debe actualizar las dimensiones de WebView2 mediante Bounds y realizar el commit correspondiente al dispositivo cuando conecta el árbol visual.[3][7]

Esto es una capacidad documentada, no una integración ya probada en nuestro proyecto.

##### Un descubrimiento importante sobre windows-webview

La documentación actual del crate `windows-webview` muestra un host WebView2, comunicación entre Rust y JavaScript, navegación local, recuperación de procesos y un host basado en HWND.

Sin embargo, su documentación pública de uso general no demuestra por sí sola que tengamos resuelta toda la integración de `CoreWebView2CompositionController` con `windows-composition` en modalidad `system`.[4]

Por eso tenemos dos niveles de validación:

- Que el crate pueda alojar WebView2: capacidad documentada.

- Que podamos conectarlo correctamente a nuestro árbol Composition y gestionar input, foco y ciclo de vida: pendiente de demostrar.

No debemos asumir que la primera capacidad garantiza la segunda.

**Este es uno de los PoC más importantes de todo el proyecto.**

---

#### 4.2 ¿Una instancia WebView2 compartida o varias?

Microsoft confirma que WebView2 utiliza una arquitectura multiproceso, similar a Edge.

Un grupo de procesos WebView2 puede incluir:

- Un proceso Browser.

- Uno o varios procesos Renderer.

- Procesos auxiliares como GPU y Audio.

La cantidad de renderers depende, entre otras cosas, de los orígenes y de las políticas de aislamiento del navegador.[8]

Además, Microsoft recomienda reutilizar el mismo `CoreWebView2Environment` para varios controles cuando sea posible. Crear múltiples entornos con carpetas de datos diferentes puede generar distintos grupos de procesos y elevar el consumo.[9]

##### Comparación para nuestro producto

| Modelo | Ventajas | Desventajas |

|---|---|---|

| Una superficie compartida | Menor cantidad de controles y menor coste de inicialización | Aislamiento y disposición más complicados |

| Una instancia por componente | Independencia visual y de ciclo de vida | Más memoria, inicialización y complejidad |

| Una instancia por módulo | Buen equilibrio entre independencia y reutilización | Requiere diseñar límites entre módulos |

| Una instancia por panel visual | Permite agrupar componentes relacionados | Un panel puede crecer demasiado |

##### Mi recomendación: arquitectura híbrida por superficie funcional

No haría una WebView por cada componente React.

Tampoco pondría todos los componentes de la aplicación dentro de una sola página React gigantesca.

La solución que estudiaría es:

- Una instancia para el editor de temas, cuando se abra.

- Una superficie para visualizadores o contenido web que necesite funcionar de forma independiente.

- Una superficie para paneles de configuración complejos.

- Una superficie para una experiencia React de Dynamic Island si realmente lo requiere.

- Componentes React pequeños agrupados dentro de esas superficies.

Y lo más importante: compartir el entorno WebView2 cuando corresponda, sin confundir compartir un entorno con compartir una única instancia visual.

La recomendación oficial de Microsoft es evitar controles redundantes, compartir entornos y medir el coste real de cada superficie.[10][8]

##### Una consideración adicional: WebView2 bajo demanda

Tu decisión de utilizar WebView2 bajo demanda tiene bastante sentido.

Microsoft recomienda no utilizarlo para pantallas iniciales simples, como splash screens o diálogos pequeños, debido al coste de arranque y recursos.[9]

También documenta la posibilidad de reducir el uso de memoria de WebViews inactivas y suspender temporalmente su renderer mediante mecanismos como `TrySuspendAsync`, que son operaciones de mejor esfuerzo.[9]

Esto nos permite plantear un sistema de estados:

- No inicializada.

- Inicializando.

- Activa.

- Inactiva.

- Suspendida.

- Recuperándose.

- Destruida.

No todas las superficies necesitan permanecer activas durante toda la sesión.

---

#### 4.3 Cómo debe distribuirse el trabajo entre Rust y React

Aquí debemos ser estrictos.

| Funcionalidad | Rust / nativo | React / TypeScript |

|---|---|---|

| Ventanas de Windows | Propietario | Sin acceso directo |

| Descubrimiento de aplicaciones | Propietario | Consume información |

| Activación de ventanas | Propietario | Solicita acciones |

| Magnificación del Dock | Propietario | No controla |

| Animación básica del Dock | Composition | No controla |

| Materiales nativos | Composition / Canvas / GPU | Puede aportar contenido decorativo |

| Editor de temas | Persiste y valida | Interfaz visual |

| Visualizadores complejos | Proporciona datos | Renderiza efectos |

| Paneles avanzados | Gestiona ciclo de vida | Presenta componentes |

| Dynamic Island | Gestiona actividades y fuentes | Puede presentar experiencias específicas |

| Widgets | Gestiona permisos y datos | Presenta contenido cuando convenga |

| Input y foco global | Propietario | Recibe eventos delegados |

**La regla fundamental: React no debe ser responsable de mantener vivo el escritorio.**

Si WebView2 falla, el Dock debe continuar funcionando.

Si React deja de responder, los procesos de descubrimiento de ventanas deben seguir funcionando.

Si el motor web está suspendido, la escena nativa debe poder mostrar una representación estática o alternativa.

Esto no solo mejora la estabilidad: evita que el consumo de Chromium se convierta en un requisito permanente para una interfaz que debería ser ligera.

---

#### 4.4 El problema de la entrada entre Rust, Composition y React

Este punto necesita especial atención.

WebView2 Composition Controller proporciona:

- Envío de eventos de ratón.

- Envío de eventos de puntero.

- Información de cursor.

- Eventos de cambio de cursor.

- Información sobre regiones no cliente.

- Métodos para comunicar operaciones de Drag & Drop.

La documentación establece que los eventos del sistema deben convertirse a la representación de puntero que WebView2 espera. También recomienda gestionar la captura del ratón cuando una interacción empieza dentro del WebView y continúa fuera de él.[3][7]

Esto es importante para:

- Arrastrar un componente.

- Mantener pulsado un botón.

- Gestos táctiles.

- Scroll.

- Selección de texto.

- Cambios de cursor.

- Menús emergentes.

- Interacciones que cruzan los límites de una superficie.

##### El riesgo de input duplicado

Imagina que un usuario hace clic en un componente React.

Windows envía el evento a nuestro HWND.

El sistema nativo detecta el hit test.

El Input Router envía el evento a WebView2.

Pero, además, el navegador recibe otra ruta de entrada.

Si ambas rutas están activas, podemos provocar eventos duplicados.

Por eso, la aplicación debe decidir un único destino por interacción.

La ruta de entrada debería tener un propietario central y distinguir entre:

- Zona nativa.

- Zona WebView2.

- Zona transparente.

- Zona que no acepta interacción.

- Zona de captura activa.

No debemos permitir que React decida directamente quién recibe el foco del escritorio.

##### Drag & Drop merece una investigación independiente

OLE Drag and Drop tiene un sistema propio de origen, destino y transferencia de datos mediante interfaces como `IDropSource` e `IDropTarget`.

Microsoft documenta que `DoDragDrop` gestiona el bucle de interacción durante el arrastre.[11]

Esto significa que no basta con detectar `pointermove` en React y simular un arrastre.

Necesitamos una estrategia que permita:

- Arrastrar archivos desde Explorer al Dock.

- Arrastrar aplicaciones hacia el Dock.

- Arrastrar elementos entre componentes nativos y React.

- Aceptar o rechazar formatos de datos.

- Mantener correctamente el estado de la operación.

- Evitar bloquear el hilo de interfaz durante la operación OLE.

Este aspecto queda pendiente de validación en la integración híbrida.

### 5. React + TypeScript: cómo aprovecharlo sin convertirlo en nuestro motor principal

Quiero detenerme en algo: no deberíamos pensar en React como una segunda aplicación dentro de nuestro producto.

Deberíamos verlo como un **sistema de componentes visuales alojados por nuestra aplicación nativa**.

Eso cambia bastante cómo debemos diseñar su utilización.

#### 5.1 Qué tipos de componentes deberían utilizar React

![DynamicLake: Dynamic Island for Mac | Product Hunt](files/place-Dynamic-Island.jpg)

**Dynamic Island avanzada**

React puede ser útil para interfaces que se expanden, muestran visualizaciones, controles complejos y transiciones visuales especializadas.

Buen candidato

---

![Editor visual de temas](files/place-Editor-visual-de-temas.jpg)

**Editor visual de temas**

Una interfaz compleja con selectores, previsualizaciones, controles y herramientas de personalización.

Buen candidato

---

![Visualizadores y efectos](files/place-Visualizadores-y-efectos.jpg)

**Visualizadores y efectos**

Animaciones, gráficos, espectros, partículas y componentes web especializados.

Buen candidato

---

![Launchpad](files/place-Launchpad_1.jpg)

**Launchpad**

Puede beneficiarse de componentes web si necesitamos interfaces complejas, filtros, búsqueda y animaciones avanzadas. No es obligatorio usar React para todo el grid.

Candidato mixto

---

![Dock fundamental](files/picture-xavier-atlou_-on-X.jpg)

**Dock fundamental**

Debe permanecer nativo: magnificación, hit testing, ventanas, posición, activación y comportamiento básico.

Rust / Composition

La idea no es prohibir React en el Dock. Es evitar que el Dock dependa del navegador para funcionar.

#### 5.2 TypeScript debe actuar como contrato, no solamente como lenguaje del frontend

Otro riesgo es mantener dos modelos de datos independientes.

Por ejemplo:

- Rust conoce qué aplicaciones están abiertas.
- React mantiene otra lista de aplicaciones.
- Rust cambia el estado de una ventana.
- React no recibe la actualización.
- El usuario interactúa con una representación antigua.

Esto es un problema de arquitectura, no de React.

La autoridad del estado del escritorio debe permanecer en Rust.

React recibe proyecciones del estado necesarias para presentar sus componentes y solicita cambios mediante operaciones autorizadas.

##### Qué debería cruzar el puente

| Dirección | Información |
|---|---|
| Rust → React | Estado de aplicaciones |
| Rust → React | Cambios de ventanas |
| Rust → React | Actividades multimedia |
| Rust → React | Tema y tokens |
| Rust → React | Estado de permisos |
| React → Rust | Solicitud de acción |
| React → Rust | Cambios de preferencias |
| React → Rust | Interacciones de componentes |
| React → Rust | Solicitudes de datos adicionales |

No conviene enviar toda la estructura interna de Rust a JavaScript.

Cada componente debería recibir únicamente los datos que necesita.

##### Una consideración importante: eventos y snapshots

Debemos investigar dos mecanismos diferentes:

- Snapshot: estado completo o parcial en un momento determinado.
- Evento: modificación producida después del snapshot.

Si React se suspende, se destruye o pierde conexión, no debería intentar reconstruir el estado a partir de los eventos que no recibió.

Debe poder solicitar un nuevo snapshot y continuar desde un punto conocido.

Esto es especialmente importante para Dynamic Island, widgets y paneles que pueden aparecer y desaparecer.

---

#### 5.3 Comunicación: Web Messages frente a Host Objects

Microsoft recomienda preferir Web Messages para la comunicación normal entre el host y el contenido web.

Los Host Objects pueden ser apropiados para APIs con estado, objetos complejos o datos binarios, pero introducen marshalling COM y mayor acoplamiento. Además, las llamadas muy frecuentes pueden ser más costosas que enviar mensajes agrupados.[9]

Para nuestra aplicación:

**Recomendación inicial:** protocolo de mensajes tipados, asíncrono y con operaciones agrupadas.

No recomiendo que React llame continuamente a Rust para consultar el estado de cada icono.

Es mejor enviar una actualización cuando se produce un cambio relevante.

Tampoco debemos transmitir cada frame de una animación a través del puente.

Por ejemplo, la magnificación del Dock debería resolverse nativamente, no mediante cientos de mensajes por segundo entre Rust y JavaScript.

##### Un problema adicional: versionado

El frontend y el ejecutable pueden quedar desincronizados después de una actualización.

Debemos contemplar:

- Versión del protocolo.
- Versión del componente.
- Versión del frontend.
- Versión del host nativo.
- Capacidades disponibles.
- Compatibilidad mínima.
- Mensajes desconocidos.
- Timeouts.
- Errores de validación.

Esto permitirá que un componente React no intente utilizar una capacidad que el host todavía no soporta.

---

#### 5.4 Seguridad: React no debe tener autoridad sobre el sistema

Microsoft advierte que debemos tratar el contenido de WebView2 como contenido no confiable, incluso cuando la aplicación carga páginas propias.

La documentación recomienda comprobar el origen del documento, validar los mensajes y evitar proxies genéricos que expongan demasiadas capacidades nativas.[14]

Para nuestro producto esto implica:

- Contenido local como origen controlado.
- Navegación externa restringida.
- No permitir navegación arbitraria hacia páginas remotas con permisos nativos.
- Mensajes validados.
- Capacidades limitadas por componente.
- Sin acceso arbitrario a archivos.
- Sin comandos genéricos para ejecutar operaciones de Windows.
- No exponer toda la aplicación Rust a JavaScript.

Hay un detalle especialmente importante para el contenido local.

WebView2 permite mapear una carpeta local a un host virtual, proporcionando un origen HTTP o HTTPS. Esto hace que APIs del navegador como `localStorage` e IndexedDB funcionen con un origen definido.[15]

Es una alternativa interesante frente a cargar documentos mediante rutas locales `file://`.

Pero debemos definir cuidadosamente el origen y las políticas de acceso a recursos.

---

### 6. UI Automation: un problema compartido entre Rust y React

Esta parte conecta directamente el sistema nativo con nuestra interfaz híbrida.

Windows UI Automation requiere que los controles personalizados expongan semántica, propiedades, navegación y patrones de interacción.

Microsoft documenta que un proveedor complejo puede necesitar:

- `IRawElementProviderSimple`.
- `IRawElementProviderFragment`.
- `IRawElementProviderFragmentRoot`.

También necesita establecer las relaciones entre los elementos y permitir navegación, foco y consulta de sus límites.[16][10]

##### ¿Cómo afecta a nuestro proyecto?

El Dock puede dibujarse completamente mediante Composition, pero eso no garantiza que sus elementos sean accesibles individualmente.

Tenemos dos superficies distintas:

1. Elementos nativos dibujados mediante Composition.
2. Elementos web presentados mediante WebView2.

Cada una tiene una ruta de accesibilidad diferente.

Por tanto, debemos investigar cómo hacer que la interfaz sea coherente para:

- Narrador de Windows.
- Lectores de pantalla de terceros.
- Herramientas UI Automation.
- Automatización de pruebas.
- Navegación por teclado.

No recomendaría construir un proveedor UI Automation personalizado desde el primer día para absolutamente todos los elementos. Primero debemos estudiar qué expone WebView2 y qué controles nativos requieren un proveedor propio.

**Nuevo hallazgo ACC-002:** necesitamos un modelo semántico compartido entre los elementos nativos y los componentes React, aunque su representación gráfica sea diferente.

---

### 7. Rendimiento: WebView2 no es gratuito

Este es uno de los puntos que más debemos vigilar porque nuestra prioridad es que el producto consuma pocos recursos.

Microsoft documenta varios aspectos importantes:

- WebView2 utiliza procesos separados.
- El consumo aumenta con la complejidad del contenido.
- Crear controles innecesarios añade costes.
- El uso de GPU es importante para el rendimiento.
- La comunicación excesiva entre host y contenido web puede aumentar CPU.
- Se recomienda agrupar mensajes.
- Es posible suspender renderers inactivos.
- Las fugas de memoria pueden proceder de handlers y referencias retenidas.[9][8]

##### La GPU merece especial atención

En nuestra máquina de referencia, la RTX 3080 no debería ser un problema de potencia, pero eso no significa que podamos ignorar el consumo gráfico.

Debemos considerar:

- Recursos de GPU del compositor nativo.
- Recursos GPU de Chromium.
- Buffers adicionales.
- Texturas de WebView2.
- Superficies de Composition.
- Sincronización entre dispositivos.
- Memoria compartida.
- Drivers y recuperación.

No podemos sumar simplemente la VRAM reportada por cada proceso y asumir que representa toda la memoria física exclusiva. También debemos distinguir memoria comprometida, compartida y recursos realmente residentes.

##### Una regla que considero esencial

El contenido web debe tener un presupuesto de recursos propio.

No podemos permitir que un visualizador React consuma recursos ilimitados porque está utilizando un bucle de animación permanente.

Deberíamos investigar mecanismos para:

- Reducir frecuencia cuando no está visible.
- Pausar animaciones cuando está oculto.
- Suspender superficies inactivas.
- Evitar renderizados redundantes.
- Liberar recursos de componentes desmontados.
- Recuperar la superficie después de un crash.

Y, sobre todo, evitar que una superficie web inactiva mantenga el sistema renderizando constantemente.

---

### 8. Nuevos hallazgos incorporados a la investigación

Esta ronda añade varios temas que antes no estaban suficientemente profundizados.

| ID | Área | Prioridad | Hallazgo |
|---|---|---:|---|
| WIN-007 | Window Manager | P0 | Separar agrupación lógica y ownership de ventanas |
| SHELL-003 | AppUserModelID | P0 | No utilizar AUMID como única identidad |
| SHELL-004 | Application Launching | P1 | Aprovechar ShellExecute y asociaciones |
| SHELL-005 | Jump Lists | P1 | Integración con destinos y tareas de Windows |
| RUST-001 | Rust | P0 | Validar madurez de los nuevos crates de Microsoft |
| RUST-002 | Composition | P0 | Confirmar compatibilidad entre Composition system y WebView2 |
| WEB-004 | WebView2 | P0 | Diferenciar host convencional y Composition Controller |
| WEB-005 | WebView2 | P1 | Diseñar gestión de entornos y procesos compartidos |
| WEB-006 | Hybrid UI | P0 | Definir propietario único del input |
| WEB-007 | Hybrid UI | P0 | Evitar duplicación de estado Rust/React |
| WEB-008 | Hybrid UI | P1 | Snapshots y recuperación de estado después de suspensión |
| WEB-009 | Hybrid UI | P1 | Versionado de protocolo y capacidades |
| WEB-010 | Hybrid UI | P1 | Política de origen y navegación |
| INPUT-003 | Input | P1 | Integración de OLE Drag & Drop |
| ACC-002 | Accessibility | P0 | Modelo semántico compartido entre UI nativa y web |
| PERF-001 | Performance | P0 | Presupuesto de recursos independiente para Chromium |

---

### 9. Mi conclusión técnica: qué conservaría y qué modificaría

Después de esta investigación, no cambiaría la dirección general del proyecto. Sí ajustaría algunas decisiones.

**Rust como núcleo**
Mantener

Rust debe controlar Windows, ventanas, procesos, estado, entrada, persistencia y coordinación gráfica.

---

**Windows Composition**
Mantener

Buena elección para la escena nativa retenida, pero debe validarse con WebView2 y Canvas.

---

**React + TypeScript**
Mantener

Utilizarlo para experiencias visuales complejas, no para reemplazar la plataforma nativa.

---

**WebView2 bajo demanda**
Mantener

Evita pagar el coste de Chromium cuando no se necesita.

---

**windows-rs 0.100/0.101 y posteriores**
Validar

Ecosistema muy prometedor, pero los crates de UI nativa son relativamente recientes. Hay que verificar qué APIs están realmente cubiertas.

---

**Windows Reactor**
No adoptar por ahora

Añadiría un framework UI distinto sin resolver una necesidad que React + Composition no puedan abordar.

---

**Una WebView por componente**
Descartar como regla general

Aumentaría innecesariamente el coste de inicialización, memoria y gestión de procesos.

#### 10. Qué necesitamos investigar antes de considerar cerrada la integración híbrida

No quiero que demos por terminada esta parte todavía. Hay seis preguntas que siguen abiertas:

1. ¿Puede el crate `windows-webview` alojar directamente un `CoreWebView2CompositionController` conectado a nuestro `windows-composition` `system`, o tendremos que utilizar bindings COM adicionales?
2. ¿Cómo se comparte correctamente el dispositivo gráfico entre Composition, Canvas y WebView2 sin introducir sincronizaciones costosas?
3. ¿Cómo se realiza el input forwarding completo cuando el usuario combina mouse, touch, pen, captura y Drag & Drop?
4. ¿Cómo se expone un árbol de accesibilidad coherente entre los componentes React y los visuales nativos?
5. ¿Qué coste real tiene mantener dos, tres o cuatro superficies WebView2 activas frente a una única superficie compartida?
6. ¿Cómo se comporta el sistema cuando WebView2, el compositor o Explorer se reinician en diferentes momentos?

Estas preguntas no se responden únicamente leyendo documentación. Necesitarán investigación de interfaces y posteriormente laboratorios técnicos, pero todavía no vamos a programarlos.

#### 11. Fuentes oficiales para continuar la investigación

He priorizado documentación de Microsoft y el repositorio oficial de Rust para Windows:

**Rust y Windows**

- Microsoft windows-rs.
- Rust for Windows — Microsoft Learn.
- windows-composition.
- windows-webview.
- Win32 Window Features.

**Windows Shell y aplicaciones**

- AppUserModelID.
- AppUserModel RelaunchCommand.
- Windows Window Management UX Guide.
- OLE Drag and Drop.

**WebView2**

- CoreWebView2CompositionController.
- WebView2 Process Model.
- WebView2 Performance Best Practices.
- WebView2 Security.
- Using Local Content in WebView2.

**Accesibilidad**

- UI Automation Server-Side Provider.
- UI Automation Tree Overview.

---

**Mi recomendación para la siguiente investigación:** profundizar en la interoperabilidad gráfica y de composición entre Rust, `windows-composition`, WebView2 Composition Controller y Canvas. Es la pieza central de nuestra idea híbrida y, si descubrimos una incompatibilidad o un coste elevado demasiado tarde, podríamos tener que rediseñar buena parte del sistema visual.

Después de eso, estudiaría con el mismo detalle el sistema de entrada y el modelo de materiales visuales. Son las otras dos áreas que determinarán si conseguimos una experiencia realmente cercana a macOS sin convertir nuestro proyecto en una aplicación web pesada.

**Fuentes:**

1. [GitHub - microsoft/windows-rs: Rust for Windows · GitHub](https://github.com/microsoft/windows-rs/) (github.com)
2. [Rust for Windows, and the windows crate | Microsoft Learn](https://learn.microsoft.com/en-us/windows/dev-environment/rust/rust-for-windows) (learn.microsoft.com)
3. [CoreWebView2CompositionController | Microsoft Learn](https://learn.microsoft.com/en-us/microsoft-edge/webview2/reference/winrt/microsoft_web_webview2_core/corewebview2compositioncontroller?view=webview2-winrt-1.0.4255-prerelease) (learn.microsoft.com)
4. [windows-rs/crates/libs/webview/readme.md at master · microsoft/windows-rs · GitHub](https://github.com/microsoft/windows-rs/blob/master/crates/libs/webview/readme.md) (github.com)
5. [Raw Input - Win32 apps | Microsoft Learn](https://learn.microsoft.com/en-us/windows/win32/inputdev/raw-input) (learn.microsoft.com)
6. [Window Management - Win32 apps | Microsoft Learn](https://learn.microsoft.com/en-us/windows/win32/uxguide/win-window-mgt) (learn.microsoft.com)
7. [Window Features - Win32 apps | Microsoft Learn](https://learn.microsoft.com/en-us/windows/win32/winmsg/window-features) (learn.microsoft.com)
8. [Process model for WebView2 apps - Microsoft Edge Developer documentation | Microsoft Learn](https://learn.microsoft.com/microsoft-edge/webview2/concepts/process-model) (learn.microsoft.com)
9. [Performance best practices for WebView2 apps - Microsoft Edge Developer documentation | Microsoft Learn](https://learn.microsoft.com/en-us/microsoft-edge/webview2/concepts/performance) (learn.microsoft.com)
10. [Performance best practices for WebView2 apps - Microsoft Edge Developer documentation | Microsoft Learn](https://learn.microsoft.com/microsoft-edge/webview2/concepts/performance) (learn.microsoft.com)
11. [Drag and Drop - Win32 apps | Microsoft Learn](https://learn.microsoft.com/en-us/windows/win32/com/drag-and-drop) (learn.microsoft.com)
12. [Identificadores de modelo de usuario de aplicación (AppUserModelID) - Win32 apps | Microsoft Learn](https://learn.microsoft.com/es-es/windows/win32/shell/appids) (learn.microsoft.com)
13. [System.AppUserModel.RelaunchCommand - Win32 apps | Microsoft Learn](https://learn.microsoft.com/en-us/windows/win32/properties/props-system-appusermodel-relaunchcommand) (learn.microsoft.com)
14. [Develop secure WebView2 apps - Microsoft Edge Developer documentation | Microsoft Learn](https://learn.microsoft.com/en-us/microsoft-edge/webview2/concepts/security) (learn.microsoft.com)
15. [Using local content in WebView2 apps - Microsoft Edge Developer documentation | Microsoft Learn](https://learn.microsoft.com/microsoft-edge/webview2/concepts/working-with-local-content) (learn.microsoft.com)
16. [Implement a Server-Side UI Automation Provider - Win32 apps | Microsoft Learn](https://learn.microsoft.com/en-us/windows/win32/winauto/uiauto-serversideprovider) (learn.microsoft.com)

---
