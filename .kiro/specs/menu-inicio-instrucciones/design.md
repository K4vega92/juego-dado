# Design Document

## Overview

Este diseño agrega las dos pantallas que faltan para completar el
flujo de entrada de DAZAR: el **Menú_De_Inicio**
(`screens/menu-inicio.js`) y la **Pantalla_Instrucciones**
(`screens/instrucciones.js`), y actualiza `main.js` para que actúe
como Controlador_Principal de la navegación entre las tres pantallas
del proyecto (Menú_De_Inicio → Pantalla_Instrucciones →
Pantalla_Jugar_Con_Amigo, y los caminos de regreso).

Ambas pantallas nuevas siguen exactamente el mismo patrón que
`screens/jugar-con-amigo.js`: un único archivo JS puro por pantalla,
que exporta una función `montarPantallaX(contenedor, opciones)`
encargada de construir su propio DOM (con Tailwind) y de conectar sus
propios eventos. No hay estado persistente ni backend: el único
estado compartido entre pantallas es el que ya vive en memoria dentro
de `logica/audio.js` (música y sonido), y se sigue leyendo/escribiendo
a través de sus mismas funciones exportadas
(`getMusicaActiva`/`setMusicaActiva`/`getSonidoActivo`/`setSonidoActivo`/`reproducirSonido`),
sin modificar ese archivo, salvo la única excepción acotada autorizada
por el Requirement 14 (ver "Corrección de superposición de audio en
`logica/audio.js`" más abajo).

Esta spec también reutiliza, sin modificar su código,
`dropdown-configuracion.js` (ya construido) en la
Pantalla_Instrucciones y en la Pantalla_Jugar_Con_Amigo, respeta la
elección explícita del jugador sobre el estado de la música de fondo
(apagada por defecto, y encendida solo mediante una acción explícita
del jugador) mostrando el Mensaje_Música_Apagada junto al Botón_Música
mientras la música está apagada, corrige un problema de superposición
de audio al alternar la música repetidamente (Requirement 14), fija
los SVG exactos de Heroicons ya definidos en el Requirement 8.5, y
planea la eliminación de `prueba.html` una vez que todos sus SVG de
prueba estén integrados en las pantallas reales.

## Architecture

```mermaid
flowchart TD
    Start[index.html carga main.js] --> Menu

    subgraph main.js["main.js (Controlador_Principal)"]
        Menu[mostrarMenuInicio]
        Instr[mostrarInstrucciones]
        Jugar[mostrarJugarConAmigo]
    end

    Menu -->|Botón_Jugar: opciones.onJugar| Instr
    Instr -->|Botón_Flecha_Atrás: opciones.onVolver| Menu
    Instr -->|Botón_Siguiente: opciones.onSiguiente| Jugar
    Instr -->|Dropdown_De_Configuración: onSalir| Menu
    Jugar -->|Dropdown_De_Configuración: onSalir -> opciones.onSalirAlMenu| Menu

    Menu -.monta.-> M1[screens/menu-inicio.js]
    Instr -.monta.-> M2[screens/instrucciones.js]
    Jugar -.monta.-> M3[screens/jugar-con-amigo.js]

    M1 -.lee/escribe estado.-> Audio[logica/audio.js]
    M2 -.lee/escribe estado.-> Audio
    M3 -.lee/escribe estado.-> Audio

    M2 -.inserta sin modificar.-> DD[dropdown-configuracion.js]
    M3 -.inserta sin modificar.-> DD
```

**Responsabilidad de cada pieza:**

- `main.js`: única pieza que sabe cuáles son las tres pantallas y en
  qué orden pueden aparecer. Mantiene una referencia a `#app` y, en
  cada transición, vacía su contenido anterior por completo antes de
  montar la pantalla de destino (Requirement 11.2). No contiene HTML
  propio ni lógica de juego: solo llama a la función `montarPantallaX`
  correspondiente con los callbacks de navegación adecuados.
- `screens/menu-inicio.js`: única responsabilidad de construir el
  Menú_De_Inicio, reflejar el estado de música/sonido de
  `logica/audio.js` (incluyendo el Mensaje_Música_Apagada, que se
  muestra u oculta puramente en función de `getMusicaActiva()` en
  cada montaje), y encender la música únicamente en respuesta a un
  clic explícito del jugador. No conoce el resto de pantallas: solo
  invoca `opciones.onJugar()` cuando corresponde navegar.
- `screens/instrucciones.js`: única responsabilidad de mostrar el
  contenido de reglas y de conectar Botón_Flecha_Atrás,
  Botón_Siguiente y el Dropdown_De_Configuración. No conoce cómo se
  monta el Menú_De_Inicio ni la Pantalla_Jugar_Con_Amigo: solo invoca
  `opciones.onVolver()` / `opciones.onSiguiente()`.
- `screens/jugar-con-amigo.js`: se modifica (sin tocar su lógica de
  tirada/tachado/turnos/resumen ya existente) para insertar el
  Dropdown_De_Configuración y para agregar el efecto de sonido del
  botón "Tirar el dado" (ver sección "Cambios en
  `screens/jugar-con-amigo.js`" más abajo).
- `dropdown-configuracion.js`: no se modifica; se sigue usando
  exactamente con las mismas funciones exportadas que ya existen hoy.
- `logica/audio.js`: no se modifica, con una única excepción acotada
  (Requirement 14): se agrega una verificación de
  `musicaFondo.paused` dentro de `setMusicaActiva` antes de invocar
  `.play()`/`.pause()`, para evitar audio superpuesto al alternar la
  música repetidamente (ver "Corrección de superposición de audio en
  `logica/audio.js`" más abajo). Todas las demás funciones exportadas
  y toda la firma pública del módulo permanecen exactamente iguales.

## Components and Interfaces

### `screens/menu-inicio.js`

```js
/**
 * Monta el Menú_De_Inicio dentro de `contenedor`.
 * @param {HTMLElement} contenedor
 * @param {{ onJugar: () => void }} opciones - onJugar se invoca al
 *   presionar el Botón_Jugar (Requirement 6.1).
 */
export function montarPantallaMenuInicio(contenedor, opciones)
```

Funciones privadas del módulo (no exportadas):

- `construirDOM(contenedor)`: inserta el HTML de la pantalla (logo,
  Botón_Jugar, Botón_Música, Botón_Sonido, y el `<p>` reservado para
  el Mensaje_Música_Apagada).
- `renderIconos()`: lee `getMusicaActiva()`/`getSonidoActivo()` de
  `logica/audio.js` y actualiza el `innerHTML` del ícono de cada botón
  (Requirements 3.1, 3.2).
- `renderMensajeMusicaApagada()`: lee `getMusicaActiva()` de
  `logica/audio.js` y muestra el Mensaje_Música_Apagada si devuelve
  falso, o lo oculta si devuelve verdadero (Requirements 4.3, 4.4). Es
  puramente derivada del estado real del Módulo_De_Audio: no depende
  de ningún estado local del módulo, así que produce el mismo
  resultado sin importar si la llamada ocurre en el primer montaje o
  en un remontaje posterior (Requirement 4.6).

`montarPantallaMenuInicio` ya no realiza ningún intento de
reproducción al montar: tras `construirDOM`, únicamente llama
`renderIconos()` y `renderMensajeMusicaApagada()` para reflejar el
estado actual de `logica/audio.js`, sin mutarlo (Requirements 4.1,
4.2, 4.6). La música solo se enciende más adelante, si el jugador
presiona el Botón_Música o el control de música del
Dropdown_De_Configuración.
- `manejarClicJugar()`: llama `reproducirSonido('click')` y
  `opciones.onJugar()`.
- `manejarClicMusica()` / `manejarClicSonido()`: invierten el estado
  correspondiente (`setMusicaActiva(!getMusicaActiva())` /
  `setSonidoActivo(!getSonidoActivo())`), llaman `renderIconos()` y
  `reproducirSonido('click')` (Requirements 3.3, 3.4, 5.1).
  `manejarClicMusica()` además llama `renderMensajeMusicaApagada()`
  justo después de `setMusicaActiva`, para que el Mensaje_Música_Apagada
  se actualice de inmediato acorde al nuevo estado (Requirements 4.3,
  4.4, 4.5).

### `screens/instrucciones.js`

```js
/**
 * Monta la Pantalla_Instrucciones dentro de `contenedor`.
 * @param {HTMLElement} contenedor
 * @param {{ onVolver: () => void, onSiguiente: () => void }} opciones
 *   - onVolver se invoca desde el Botón_Flecha_Atrás (Requirement 8.2)
 *     y desde el "Sí" del modal de salida del Dropdown_De_Configuración
 *     (Requirement 9.5).
 *   - onSiguiente se invoca desde el Botón_Siguiente (Requirement 8.4).
 */
export function montarPantallaInstrucciones(contenedor, opciones)
```

Funciones privadas del módulo:

- `construirDOM(contenedor)`: inserta el título, las secciones "¿Cómo
  se juega?" y "Reglas del juego" (contenido en la sección Data
  Models más abajo), la sección breve sobre "Jugar con un amigo",
  Botón_Flecha_Atrás, Botón_Siguiente, y el markup de
  `crearDropdownConfiguracion()` en la esquina superior derecha
  (Requirement 9.1).
- `inicializarDropdown()`: llama
  `inicializarDropdownConfiguracion({ getSonidoActivo, setSonidoActivo, getMusicaActiva, setMusicaActiva, onSalir })`
  importando esas 4 funciones directamente de `logica/audio.js`
  (Requirement 9.4), con `onSalir: () => opciones.onVolver()`
  (Requirement 9.5). No se agrega ningún modal propio adicional
  (Requirement 9.7): se reutiliza el que ya trae
  `dropdown-configuracion.js`.
- `manejarClicVolver()` / `manejarClicSiguiente()`: llaman
  `reproducirSonido('click')` (vía el listener delegado, ver abajo) y
  `opciones.onVolver()` / `opciones.onSiguiente()`.
- Listener delegado de clic en la sección raíz de la pantalla: por
  cada `click` cuyo `target` esté dentro de un `<button>` (esto cubre
  Botón_Flecha_Atrás, Botón_Siguiente, y también los botones del
  Dropdown_De_Configuración insertado dentro de la misma sección
  raíz), llama `reproducirSonido('click')` (Requirements 8.6, 10.1).
  Se resuelve así con un único listener porque el Requirement 8.6 ya
  exige sonido de clic para "cualquier botón de la
  Pantalla_Instrucciones", lo que incluye al Dropdown_De_Configuración
  sin necesitar lógica aparte.

### `main.js` (Controlador_Principal)

```js
import { montarPantallaMenuInicio } from './screens/menu-inicio.js';
import { montarPantallaInstrucciones } from './screens/instrucciones.js';
import { montarPantallaJugarConAmigo } from './screens/jugar-con-amigo.js';

const app = document.getElementById('app');

function mostrarMenuInicio() {
  montarPantallaMenuInicio(app, { onJugar: mostrarInstrucciones });
}

function mostrarInstrucciones() {
  montarPantallaInstrucciones(app, {
    onVolver: mostrarMenuInicio,
    onSiguiente: mostrarJugarConAmigo,
  });
}

function mostrarJugarConAmigo() {
  montarPantallaJugarConAmigo(app, { onSalirAlMenu: mostrarMenuInicio });
}

mostrarMenuInicio();
```

Cada `montarPantallaX` ya reemplaza el contenido de `contenedor` con
`contenedor.innerHTML = ...` dentro de su propio `construirDOM`, así
que basta con volver a llamar a la función de montaje correspondiente
para que el contenido previo de `#app` quede completamente
reemplazado (Requirement 11.2). `main.js` arranca siempre llamando
`mostrarMenuInicio()` (Requirements 1.1, 11.1), y ya no monta
directamente `montarPantallaJugarConAmigo` como hacía antes de esta
spec; el `onSalirAlMenu` que se le pasa ahora es `mostrarMenuInicio`
en vez de la función no-op previa (Requirement 11.3).

### Cambios en `screens/jugar-con-amigo.js`

Se modifica **solo** para cumplir los Requirements 9.2, 9.4, 9.6,
9.7, 10.1, 10.2 y 10.3, sin tocar la lógica de tirada, tachado,
turnos ni resumen de partida ya existente:

1. **`construirDOM(contenedor)`**: se agrega
   `crearDropdownConfiguracion()` al final del `innerHTML` insertado,
   para que quede en la esquina superior derecha (mismo posicionamiento
   `fixed` que ya trae `dropdown-configuracion.js`, no requiere ajuste
   de layout adicional).
2. **`montarPantallaJugarConAmigo`**: después de `construirDOM` y
   `renderPantalla(estado)`, se agrega una llamada a
   `inicializarDropdownConfiguracion({ getSonidoActivo, setSonidoActivo, getMusicaActiva, setMusicaActiva, onSalir: manejarSalirAlMenu })`,
   importando las 4 funciones de estado desde `logica/audio.js`
   (Requirement 9.4). `manejarSalirAlMenu` (Requirement 9.6) **no se
   modifica**: sigue siendo la misma función que ya existe hoy,
   solo que ahora también la usa `onSalir` del dropdown además del
   botón "Salir al menú" del modal de resumen — ambos casos terminan
   invocando `opciones.onSalirAlMenu?.()`.
3. **Sonido de clic del Dropdown_De_Configuración (Requirement
   10.1):** se agrega, junto al resto del wiring de eventos, un
   listener de clic delegado **acotado al elemento `#dropdown-config`
   y a `#modal-confirmar-salir`** (no a toda la pantalla, porque
   "Tirar el dado" y los botones del modal de resumen ya tienen su
   propio comportamiento de sonido/click definido en specs
   anteriores, y el tachado de números en el tablero ahora dispara su
   sonido de clic directamente desde `manejarClicNumero`, ver punto 5
   más abajo, en vez de por delegación): `reproducirSonido('click')`
   en cualquier `click` sobre un `<button>` dentro de esos dos
   elementos.
4. **Sonido del dado (Requirement 10.2):** dentro de
   `manejarClicTirar()`, inmediatamente después de obtener
   `const valor = tirarDado();`, se agrega la línea
   `reproducirSonido('dado');`, sin alterar ninguna otra línea de esa
   función ni de `animarCubo`/`registrarResultado` (Requirement
   10.3).
5. **Sonido de clic al tachar (Requirement 10.5):** dentro de
   `manejarClicNumero(jugadorIdx, numero)`, en la rama donde
   `resultado.aceptado` es `true` (justo después de reasignar
   `estado = resultado.estado` y antes o después de
   `renderPantalla(estado)`, sin importar el orden porque
   `reproducirSonido` no depende del render), se agrega la línea
   `reproducirSonido('click');`. No se toca ninguna otra línea de esa
   rama (la reasignación de `estado`, el `renderPantalla(estado)`, ni
   la declaración de ganador con `mostrarMensajesResultado`/
   `mostrarModalResumen`), ni la rama de `resultado.aceptado === false`
   (mensaje de error), ni ninguna otra función de
   `logica/partida.js` como `intentarTachar` (Requirement 10.3).

## Data Models

### `EstadoMenuInicio`

`screens/menu-inicio.js` no mantiene ningún estado local propio de
música/sonido: no existe una variable de módulo equivalente a un
"estado del menú" que deba inicializarse o resetearse en cada montaje.
La visibilidad del Mensaje_Música_Apagada y el ícono de cada botón se
derivan siempre, en el momento de renderizar, directamente de
`getMusicaActiva()`/`getSonidoActivo()` (Requirements 3.1, 3.2, 4.3,
4.4). El estado real de música/sonido sigue viviendo únicamente en
`logica/audio.js` (Requirements 4.6, 10.4): esta pantalla solo lo lee
y lo escribe a través de sus funciones ya exportadas, y nunca lo
fuerza automáticamente al montar o remontar (Requirement 4.1, 4.2).

### Contenido de la Pantalla_Instrucciones (texto estático)

Tomado literalmente del steering `product.md` del proyecto
(Requirements 7.3, 7.4):

**¿Cómo se juega?**
1. El jugador que inicia lanza el dado y tacha en su tablero el
   número que salió.
2. Después vuelve a lanzar el dado.
3. Si sale un número que aún no ha tachado, también lo tacha y
   vuelve a lanzar el dado.
4. Repite este proceso hasta que salga un número que ya estaba
   tachado.
5. Cuando salga un número repetido, su turno termina y juega el
   siguiente jugador.
6. Los jugadores continúan turnándose de la misma forma, hasta que
   uno de ellos tache todos los números de su tablero. Ese jugador
   gana la partida.

**Reglas del juego**
- Tu turno termina cuando salga un número que ya habías tachado.
- Mientras sigan saliendo números nuevos, puedes seguir lanzando el
  dado.
- Gana el primer jugador que tache todos los números de su tablero.

Sección adicional (Requirement 7.5), no tomada de `product.md`: una
nota breve explicando que "Jugar con un amigo" es para 2 jugadores
locales que se turnan en el mismo dispositivo.

### Estructura del DOM: `screens/menu-inicio.js`

```
<section class="...">                          (contenedor raíz)
  <img src="assets/img/logo.png" ... />
  <button id="btn-jugar">Jugar</button>
  <button id="btn-musica"><span id="icono-musica">...</span></button>
  <p id="mensaje-musica-apagada" class="... empty:hidden"></p>
  <button id="btn-sonido"><span id="icono-sonido">...</span></button>
</section>
```

### Estructura del DOM: `screens/instrucciones.js`

```
<section class="...">                          (contenedor raíz, listener de sonido de clic)
  <button id="btn-volver">...svg flecha atrás...</button>
  <h1>¡Bienvenid@ a DAZAR!</h1>
  <section>¿Cómo se juega? ...</section>
  <section>Reglas del juego ...</section>
  <section>Jugar con un amigo: 2 jugadores locales ...</section>
  <button id="btn-siguiente">Siguiente ...svg flecha siguiente...</button>
  <!-- crearDropdownConfiguracion() insertado aquí -->
</section>
```

## Corrección de superposición de audio en `logica/audio.js`

**Causa raíz (Requirement 14):** hoy, `setMusicaActiva(activa)` dentro
de `logica/audio.js` llama `.play()`/`.pause()` de forma incondicional
en cada invocación, sin verificar el estado actual de reproducción del
elemento `musicaFondo`. Si el jugador alterna la música rápida o
repetidamente (por ejemplo con doble clic rápido sobre el Botón_Música,
o presionando el Botón_Música del Menú_De_Inicio y luego, casi de
inmediato, el control de música del Dropdown_De_Configuración en otra
pantalla, ambos operando sobre la misma instancia compartida de
`musicaFondo`), se emiten llamadas a `.play()` redundantes/superpuestas
sobre ese mismo elemento `<audio>`, lo que puede producir capas de
audio audibles y duplicadas que empeoran con cada alternancia
adicional.

**Corrección (única modificación autorizada sobre
`logica/audio.js` en toda esta spec, Requirement 14.4):** se agrega en
`setMusicaActiva` una verificación de `musicaFondo.paused` antes de
invocar `.play()` o `.pause()`:

```js
export function setMusicaActiva(activa) {
  musicaActiva = activa;
  if (activa && musicaFondo.paused) {
    musicaFondo.play().catch(() => {});
  } else if (!activa && !musicaFondo.paused) {
    musicaFondo.pause();
  }
}
```

Esto cumple los Requirements 14.1, 14.2 y 14.3: encender la música
mientras ya está sonando no dispara una segunda reproducción
superpuesta (`musicaFondo.paused` ya es `false`, así que no se llama
`.play()` de nuevo), y apagarla mientras ya está en pausa no ejecuta
una pausa redundante. Esta es la **única** modificación autorizada
sobre `logica/audio.js` en todo el alcance de esta spec: la firma
pública de `setMusicaActiva` (recibe `activa: boolean`, no devuelve
nada) y el resto de funciones exportadas
(`getMusicaActiva`/`setSonidoActivo`/`getSonidoActivo`/`reproducirSonido`)
permanecen exactamente iguales, sin ningún otro cambio de
comportamiento.

## SVG exactos (Heroicons)

Los siguientes SVG se usan **literalmente**, sin sustituir ningún
ícono ni atributo, tal como los fija el Requirement 8.5:

**Botón_Flecha_Atrás** (`screens/instrucciones.js`):
```html
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="size-5 md:size-6">
    <path fill-rule="evenodd" d="M7.28 7.72a.75.75 0 0 1 0 1.06l-2.47 2.47H21a.75.75 0 0 1 0 1.5H4.81l2.47 2.47a.75.75 0 1 1-1.06 1.06l-3.75-3.75a.75.75 0 0 1 0-1.06l3.75-3.75a.75.75 0 0 1 1.06 0Z" clip-rule="evenodd" />
</svg>
```

**Botón_Siguiente** (`screens/instrucciones.js`):
```html
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="size-5 md:size-6">
    <path fill-rule="evenodd" d="M16.72 7.72a.75.75 0 0 1 1.06 0l3.75 3.75a.75.75 0 0 1 0 1.06l-3.75 3.75a.75.75 0 1 1-1.06-1.06l2.47-2.47H3a.75.75 0 0 1 0-1.5h16.19l-2.47-2.47a.75.75 0 0 1 0-1.06Z" clip-rule="evenodd" />
</svg>
```

**Botón_Música / Botón_Sonido** (`screens/menu-inicio.js`): el
Requirement 3.5 exige Heroicons con `stroke-width="1.5"` y clase
`size-5 md:size-6`. Igual que con Botón_Flecha_Atrás/Botón_Siguiente,
estos 4 SVG (música on, música off, sonido on, sonido off) se copian
tal cual desde `prueba.html` (mismo `viewBox="0 0 24 24"`,
`fill="none"`, `stroke-width="1.5"`, `stroke="currentColor"`, mismo(s)
`path`, y clase `size-5 md:size-6`), sin modificar nada, ya que
`prueba.html` contenía exactamente estos mismos 4 SVG como prueba
visual (ver "Plan de eliminación de `prueba.html`" más abajo).
`screens/menu-inicio.js` define sus propias constantes con ese
markup copiado en vez de importarlas desde `dropdown-configuracion.js`,
porque ahí son constantes privadas del módulo
(`SVG_MUSICA_ON`/`SVG_MUSICA_OFF`/`SVG_SONIDO_ON`/`SVG_SONIDO_OFF`) y
no se puede modificar ese archivo para exportarlas:

```html
<!-- música on -->
<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-5 md:size-6">
<path stroke-linecap="round" stroke-linejoin="round" d="m9 9 10.5-3m0 6.553v3.75a2.25 2.25 0 0 1-1.632 2.163l-1.32.377a1.803 1.803 0 1 1-.99-3.467l2.31-.66a2.25 2.25 0 0 0 1.632-2.163Zm0 0V2.25L9 5.25v10.303m0 0v3.75a2.25 2.25 0 0 1-1.632 2.163l-1.32.377a1.803 1.803 0 0 1-.99-3.467l2.31-.66A2.25 2.25 0 0 0 9 15.553Z" />
</svg>
<!-- música off: mismo path + línea diagonal -->
<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-5 md:size-6">
<path stroke-linecap="round" stroke-linejoin="round" d="m9 9 10.5-3m0 6.553v3.75a2.25 2.25 0 0 1-1.632 2.163l-1.32.377a1.803 1.803 0 1 1-.99-3.467l2.31-.66a2.25 2.25 0 0 0 1.632-2.163Zm0 0V2.25L9 5.25v10.303m0 0v3.75a2.25 2.25 0 0 1-1.632 2.163l-1.32.377a1.803 1.803 0 0 1-.99-3.467l2.31-.66A2.25 2.25 0 0 0 9 15.553Z" />
<path stroke-linecap="round" stroke-linejoin="round" d="M3 3l18 18" />
</svg>
<!-- sonido on -->
<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-5 md:size-6">
<path stroke-linecap="round" stroke-linejoin="round" d="M19.114 5.636a9 9 0 0 1 0 12.728M16.463 8.288a5.25 5.25 0 0 1 0 7.424M6.75 8.25l4.72-4.72a.75.75 0 0 1 1.28.53v15.88a.75.75 0 0 1-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.009 9.009 0 0 1 2.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75Z" />
</svg>
<!-- sonido off: mismo path + líneas de "mute" -->
<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-5 md:size-6">
<path stroke-linecap="round" stroke-linejoin="round" d="M17.25 9.75 19.5 12m0 0 2.25 2.25M19.5 12l2.25-2.25M19.5 12l-2.25 2.25m-10.5-6 4.72-4.72a.75.75 0 0 1 1.28.53v15.88a.75.75 0 0 1-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.009 9.009 0 0 1 2.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75Z" />
</svg>
```

Todos los SVG de esta sección se insertan **inline** dentro del HTML
de cada pantalla (Requirement 13.3), nunca como `<img>` ni archivo
externo.

## Layout responsivo con Tailwind

- **Menú_De_Inicio:** contenedor raíz
  `flex min-h-screen flex-col items-center justify-center gap-4 p-4
  md:gap-6` (Requirement 1.4): centra logo y botones vertical y
  horizontalmente sin scroll en móvil ni en escritorio. El logo usa un
  tamaño mediano fijo con `w-32 md:w-40` (Requirement 2.1). Los tres
  botones comparten `bg-[#faf9f6] border-2 border-black rounded-xl
  px-6 py-3` (Requirement 2.3) y se apilan con `flex flex-col gap-3
  md:gap-4` debajo del logo (Requirement 2.2). El body de
  `index.html` ya define `bg-[#faf9f6]`; el Menú_De_Inicio no repite
  esa clase en su propio markup (Requirement 2.5).
- **Pantalla_Instrucciones:** contenedor raíz `min-h-screen p-4 pt-16
  md:p-8 md:pt-20` (el `pt` extra deja espacio para
  Botón_Flecha_Atrás/Dropdown_De_Configuración fijos arriba), con las
  secciones de contenido en `flex flex-col gap-6 max-w-2xl mx-auto`
  para que el texto siga siendo legible sin scroll horizontal en
  ningún tamaño de pantalla (Requirement 7.6). Botón_Flecha_Atrás:
  `fixed top-4 left-4 md:top-6 md:left-6`. Botón_Siguiente: `fixed
  bottom-4 right-4 md:bottom-6 md:right-6 flex items-center gap-2 px-4
  py-2 rounded-lg bg-blue-600 text-white`.
- **`dropdown-configuracion.js`:** ya es responsivo por sí mismo
  (clases `size-5 md:size-6` en sus íconos, posición `fixed top-10
  right-4 md:top-14 md:right-6`), no requiere ningún ajuste desde las
  pantallas que lo insertan.

Todo lo anterior son utilidades de Tailwind puras; ninguna de las dos
pantallas nuevas necesita CSS dedicado fuera de Tailwind (a diferencia
del cubo 3D de `jugar-con-amigo.js`).

## Plan de eliminación de `prueba.html`

`prueba.html` es el Archivo_De_Prueba usado para validar visualmente,
antes de esta spec, que los 4 SVG de música/sonido on/off y los 2 SVG
de flechas se veían correctamente junto con el
Dropdown_De_Configuración. Una vez que:

1. `screens/menu-inicio.js` ya usa los SVG de música/sonido on/off
   fijados en "SVG exactos (Heroicons)", y
2. `screens/instrucciones.js` ya usa los SVG de flecha atrás/siguiente
   fijados en el Requirement 8.5,

...todo el contenido que `prueba.html` validaba queda cubierto por las
pantallas reales, y el archivo se elimina del proyecto (Requirement
12.1). No hay ninguna otra pantalla ni módulo que importe o enlace a
`prueba.html`, así que su eliminación no requiere actualizar ninguna
referencia.

## Correctness Properties

Esta spec no incluye una sección de Correctness Properties ni pruebas
basadas en propiedades (property-based testing). Las dos pantallas
nuevas son, en esencia, renderizado de UI, wiring de eventos DOM e
integración con módulos ya construidos (`dropdown-configuracion.js`,
`logica/audio.js`): no hay funciones puras con un espacio de entradas
amplio ni transformaciones de datos que se beneficien de generar
cientos de entradas aleatorias. El comportamiento a verificar (qué
ícono se muestra, a qué pantalla se navega al presionar cada botón,
si se muestra o no el Mensaje_Música_Apagada) depende de un número
pequeño y fijo de casos concretos, exactamente el tipo de escenario
para el que la guía de la spec recomienda pruebas de ejemplo/manuales
en vez de PBT. Esto sigue el mismo criterio ya aplicado en la spec
`jugar-con-amigo`. La corrección de superposición de audio del
Requirement 14 tampoco cambia esta conclusión: es una simple
verificación condicional (`musicaFondo.paused`) sobre dos ramas fijas
de `.play()`/`.pause()`, sin un espacio de entradas amplio que
justifique generar entradas aleatorias, por lo que se verifica igual
con pruebas manuales.

## Error Handling

- **No hay flujo de recuperación de autoplay bloqueado:** encender la
  música siempre pasa por `setMusicaActiva(true)` en respuesta directa
  a un clic explícito del jugador sobre el Botón_Música o el control
  de música del Dropdown_De_Configuración (Requirements 4.1, 4.2,
  4.5); nunca se intenta automáticamente al montar o remontar ninguna
  pantalla. Como la reproducción siempre es iniciada por una
  interacción real del usuario, los navegadores nunca la bloquean, así
  que no existe ningún caso de "autoplay bloqueado" que manejar ni
  ningún mensaje de error que mostrar por ese motivo.
- **Callbacks de navegación no provistos:** si `main.js` llamara a
  `montarPantallaMenuInicio`/`montarPantallaInstrucciones` sin pasar
  `onJugar`/`onVolver`/`onSiguiente`, los `manejarClicX`
  correspondientes usan acceso opcional (`opciones.onJugar?.()`, mismo
  patrón que `opciones.onSalirAlMenu?.()` en
  `screens/jugar-con-amigo.js`) para no lanzar una excepción; en la
  práctica `main.js` siempre los provee.
- **Dropdown_De_Configuración sin `getSonidoActivo`/etc.:** no aplica:
  `inicializarDropdownConfiguracion` siempre se llama con las 4
  funciones reales importadas de `logica/audio.js`, nunca con valores
  parciales u opcionales.
- **Reintentos de montaje:** cada `montarPantallaX` reconstruye su
  DOM desde cero (`contenedor.innerHTML = ...`), así que remontar una
  pantalla (por ejemplo, volver al Menú_De_Inicio y volver a entrar a
  Instrucciones) nunca deja listeners duplicados de una instancia
  anterior, porque los nodos DOM viejos (y sus listeners) se
  descartan junto con el `innerHTML` reemplazado.

## Testing Strategy

Igual que en la spec `jugar-con-amigo`, dado que ambas pantallas son
principalmente renderizado de UI y wiring de eventos (ver
"Correctness Properties" arriba), la verificación se hace probando
manualmente en el navegador, siguiendo esta lista de casos:

- **Pantalla inicial:** al abrir `index.html`, la primera pantalla
  visible es el Menú_De_Inicio, nunca la Pantalla_Jugar_Con_Amigo
  directamente (Requirements 1.1, 11.1).
- **Contenido y orden del Menú_De_Inicio:** logo centrado, y debajo
  Botón_Jugar / Botón_Música / Botón_Sonido con espacio visible entre
  ellos, sin Dropdown_De_Configuración visible en ningún momento
  (Requirements 2.1, 2.2, 9.3).
- **Íconos de música/sonido reflejan el estado real:** alternar
  música y sonido desde el Menú_De_Inicio y confirmar que el ícono
  correcto se muestra en cada caso, y que se mantiene igual al navegar
  a Instrucciones y abrir el Dropdown_De_Configuración ahí
  (Requirements 3.1-3.4, 10.4).
- **Música apagada por defecto y Mensaje_Música_Apagada:** al abrir
  `index.html` por primera vez (sin interacción previa), confirmar que
  la música de fondo está apagada y que el Mensaje_Música_Apagada se
  muestra junto al Botón_Música. Presionar el Botón_Música y confirmar
  que el mensaje se oculta de inmediato y la música empieza a sonar;
  presionarlo de nuevo y confirmar que la música se detiene y el
  mensaje reaparece. Repetir la verificación usando el control de
  música del Dropdown_De_Configuración desde la Pantalla_Instrucciones
  y desde la Pantalla_Jugar_Con_Amigo. Confirmar que el estado
  (encendida/apagada) y la visibilidad del mensaje se preservan sin
  cambios forzados automáticamente al navegar entre las tres
  pantallas y al remontar el Menú_De_Inicio por cualquiera de sus tres
  caminos: la flecha de regreso desde Instrucciones, el "Salir" del
  Dropdown_De_Configuración, y el fin de una partida en Jugar con un
  amigo (Requirements 4.1-4.6).
- **Sin superposición de audio al alternar rápidamente:** alternar la
  música encendida/apagada varias veces seguidas y rápidamente,
  combinando clics sobre el Botón_Música del Menú_De_Inicio y sobre el
  control de música del Dropdown_De_Configuración, y confirmar que en
  ningún momento se escucha audio superpuesto o duplicado, solo una
  única pista de música de fondo sonando o silencio (Requirements
  14.1-14.3).
- **Sonido de clic:** confirmar que Botón_Jugar, Botón_Música,
  Botón_Sonido, Botón_Flecha_Atrás, Botón_Siguiente y los botones del
  Dropdown_De_Configuración (en Instrucciones y en Jugar con un amigo)
  reproducen el efecto de clic, que "Tirar el dado" reproduce además
  el efecto de dado, y que tachar correctamente un número en
  cualquiera de los dos Tablero_Jugador también reproduce el efecto
  de clic (Requirements 5.1, 8.6, 10.1, 10.2, 10.5).
- **Navegación completa:** recorrer Menú_De_Inicio → Instrucciones →
  Jugar con un amigo → (Dropdown "Salir" → Sí) → Menú_De_Inicio, y por
  el otro camino Menú_De_Inicio → Instrucciones → (Flecha atrás) →
  Menú_De_Inicio → Instrucciones → (Dropdown "Salir" → Sí) →
  Menú_De_Inicio, confirmando que en cada paso el contenido anterior
  de `#app` queda completamente reemplazado (Requirements 6.1, 8.2,
  8.4, 9.5, 9.6, 11.2, 11.3).
- **Sin doble modal de salida:** confirmar que al presionar "Salir" en
  el Dropdown_De_Configuración solo aparece el modal de confirmación
  propio del dropdown, sin ningún modal adicional (Requirement 9.7).
- **Contenido de instrucciones:** el texto de "¿Cómo se juega?" y
  "Reglas del juego" coincide con `product.md`, y la sección sobre
  "Jugar con un amigo" está presente (Requirements 7.2, 7.3, 7.4,
  7.5).
- **Responsividad:** verificar en un viewport móvil y uno de
  escritorio que ninguna de las dos pantallas nuevas produce scroll
  horizontal ni corta contenido (Requirements 1.4, 7.6).
- **Estado de audio compartido entre pantallas:** cambiar música/sonido
  en una pantalla y confirmar que el nuevo estado se refleja
  correctamente al navegar a las otras dos, sin recargar la página
  (Requirement 10.4).
- **Archivo de prueba eliminado:** confirmar que `prueba.html` ya no
  existe en el proyecto una vez integrados todos los SVG (Requirement
  12.1).
