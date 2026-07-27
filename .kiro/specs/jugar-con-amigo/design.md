# Design Document

## Overview

Este diseño implementa la pantalla "Jugar con un amigo" de DAZAR: dos
jugadores locales se turnan para lanzar un dado 3D (reutilizando
`dice-faces.js`) y tachar números en sus tableros, hasta que uno
completa su tablero y gana. Todo el estado vive en memoria durante la
sesión de la pestaña; no hay persistencia ni backend.

Siguiendo `structure.md`, la pantalla es **un solo archivo JS puro**
dentro de `screens/`, que construye su propio DOM (HTML) e inyecta su
propio CSS dedicado para las transformaciones 3D del dado (ya que ese
tipo de reglas no se pueden expresar con Tailwind). La lógica de
negocio (dado, turnos, victoria) se separa en `logica/`, como módulos
JS puros sin efectos secundarios sobre el DOM, para que sean
fácilmente testeables de forma aislada.

El diseño corrige el bug de timing observado en `dado-3d.html`: en el
prototipo, el texto de resultado se actualiza de forma **síncrona** en
el mismo instante del clic, mientras el cubo todavía está girando
visualmente. La corrección consiste en mover la revelación del
resultado (y el cambio de estado del juego) al evento `transitionend`
del cubo (con un `setTimeout` de respaldo calibrado a la misma
duración), de modo que el usuario nunca vea el número antes de que el
cubo termine de girar.

## Architecture

```mermaid
flowchart TD
    subgraph screens/jugar-con-amigo.js
        A[montarPantallaJugarConAmigo] --> B[render del DOM + estilos del cubo]
        B --> C[wire de eventos: Tirar, clic en número, Jugar otra vez, Salir]
        C -->|click Tirar| D[iniciarTirada]
        D --> E[animar cubo con CSS]
        E -->|transitionend / timeout| F[registrarResultado]
        F --> G[re-render]
        C -->|click en número| H[intentarTachar]
        H --> G
    end

    subgraph logica/dado.js
        D2[tirarDado]
        D3[calcularRotacionFinal]
    end

    subgraph logica/partida.js
        P1[crearEstadoInicial]
        P2[iniciarTirada]
        P3[registrarResultado]
        P4[intentarTachar]
        P5[reiniciarPartida]
    end

    D -.usa.-> D2
    E -.usa.-> D3
    D -.usa.-> P2
    F -.usa.-> P3
    H -.usa.-> P4
    C -.usa.-> P5

    B -.reutiliza sin modificar.-> DF[dice-faces.js]
```

**Separación de responsabilidades:**
- `logica/dado.js` y `logica/partida.js`: funciones puras, sin DOM, sin
  `Math.random` mezclado con las funciones de cálculo (el azar se
  aísla para que las funciones de mapeo/transición de estado sean
  fáciles de probar manualmente de forma aislada).
- `screens/jugar-con-amigo.js`: única responsabilidad de construir el
  DOM, leer eventos del usuario, y traducirlos en llamadas a
  `logica/`. No contiene reglas del juego.
- `dice-faces.js`: se usa tal cual, sin modificaciones, para dibujar
  el SVG de cada cara dentro de los elementos `.face` del cubo.

## Components and Interfaces

### `logica/dado.js`

```js
/** Devuelve un entero aleatorio entre 1 y 6 (ambos inclusive). */
export function tirarDado()

/**
 * Rotación base (grados, antes de sumar vueltas de relleno) que deja
 * la cara `valor` mirando al frente de la escena. Extraída de las
 * posiciones rotateX/rotateY definidas en dado-3d.html.
 */
export function rotacionBase(valor) // -> { x: number, y: number }

/**
 * Genera vueltas de relleno aleatorias (múltiplos de 360, con signo
 * aleatorio). Aislado de calcularRotacionFinal para que esa función
 * sea pura y testeable.
 */
export function generarVueltasAleatorias() // -> { vueltasX: number, vueltasY: number }

/**
 * Función PURA: dado un valor de cara (1-6) y unas vueltas de
 * relleno ya generadas, calcula la rotación final absoluta del cubo.
 * Debe cumplir: (rotacionFinal.x - rotacionBase(valor).x) % 360 === 0
 * y lo mismo para y. No usa Math.random.
 */
export function calcularRotacionFinal(valor, vueltasX, vueltasY) // -> { x: number, y: number }
```

### `logica/partida.js`

```js
/** Crea el estado inicial de una partida nueva (ver Data Models). */
export function crearEstadoInicial() // -> EstadoPartida

/**
 * Función PURA. Intenta iniciar una nueva tirada. Si el estado no lo
 * permite (animación en curso, esperando tachado, o partida
 * terminada), devuelve el mismo estado sin cambios (no-op). Si lo
 * permite, devuelve un nuevo estado con animacionEnCurso = true.
 */
export function iniciarTirada(estado) // -> EstadoPartida

/**
 * Función PURA. Se llama cuando la Animación_De_Tirada termina y ya
 * se conoce el valor sorteado. Actualiza valorResultante, incrementa
 * el contador de lanzamientos del jugador activo, pone
 * animacionEnCurso = false, y resuelve si el valor es repetido
 * (pasa el turno) o nuevo (espera Intento_De_Tachado). No-op si
 * animacionEnCurso ya era false o la partida está terminada.
 */
export function registrarResultado(estado, valor) // -> EstadoPartida

/**
 * Función PURA. Procesa un Intento_De_Tachado sobre `numero`.
 * Ver 'Decisión de diseño: cuándo se pide el clic de tachado' para las
 * reglas exactas de cuándo muta el estado.
 * Devuelve { estado, aceptado, valorCorrecto? }.
 */
export function intentarTachar(estado, numero) // -> { estado: EstadoPartida, aceptado: boolean, valorCorrecto?: number }

/** Devuelve un estado inicial canónico (equivalente a crearEstadoInicial). */
export function reiniciarPartida() // -> EstadoPartida
```

### `screens/jugar-con-amigo.js`

```js
/**
 * Monta la pantalla dentro de `contenedor` (un elemento del DOM).
 * Inyecta el CSS dedicado del cubo (una sola vez, de forma
 * idempotente) y el HTML de la pantalla, y conecta los eventos.
 * @param {HTMLElement} contenedor
 * @param {{ onSalirAlMenu?: () => void }} [opciones]
 */
export function montarPantallaJugarConAmigo(contenedor, opciones)
```

Responsabilidades internas (funciones privadas del módulo, no
exportadas):
- `inyectarEstilosCubo()`: crea un `<style id="estilos-cubo-dado">` en
  `document.head` si no existe todavía (idempotente, para permitir
  remontar la pantalla sin duplicar estilos).
- `renderPantalla(estado)`: (re)genera el HTML de tableros, mensaje de
  estado, botón tirar, aplica clases de habilitado/deshabilitado, y
  actualiza el color (`text-blue-500`/`text-gray-500`) de la
  Etiqueta_Jugador de cada tablero en el mismo `if`/ternario que
  aplica el `ring-2 ring-blue-500` del tablero activo (Requirements
  4.8, 4.9, 4.10).
- `animarCubo(valor, onTerminar)`: aplica la rotación calculada al
  `.cube`, escucha `transitionend` (con `{ once: true }`) y también
  arma un `setTimeout` de respaldo con la misma duración que la
  transición CSS (+ margen pequeño), cancelando el que no dispare
  primero, y llamando a `onTerminar(valor)` una sola vez.
- `manejarClicTirar()`, `manejarClicNumero(jugadorIdx, numero)`,
  `manejarJugarOtraVez()`, `manejarSalirAlMenu()`.

## Data Models

### `EstadoPartida` (en memoria, definido y usado dentro de `logica/partida.js`)

```js
{
  jugadores: [
    { tachados: [false, false, false, false, false, false], lanzamientos: 0 },
    { tachados: [false, false, false, false, false, false], lanzamientos: 0 },
  ],
  jugadorActivo: 0, // 0 o 1
  valorResultante: null, // null o 1-6
  animacionEnCurso: false,
  esperandoTachado: false, // true solo cuando hay un valorResultante nuevo sin tachar aún
  partidaTerminada: false,
  ganador: null, // null, 0 o 1
}
```

Nota de diseño: `tachados` se indexa como `tachados[numero - 1]`.
Todas las funciones de `logica/partida.js` devuelven un **nuevo**
objeto de estado (sin mutar el que reciben), lo que facilita comparar
el estado antes/después sin efectos colaterales y evita bugs de
referencias compartidas entre el estado "actual" de la pantalla y el
estado usado al probarla manualmente.

### Decisión de diseño: cuándo se pide el clic de tachado

Los requisitos 4.1/4.2/4.3 (Intento_De_Tachado) y 5.1/5.2
(alternancia de turno) describen dos mecánicas que se combinan así:
al terminar la Animación_De_Tirada (`registrarResultado`), el sistema
revisa inmediatamente si `valorResultante` ya estaba tachado en el
tablero del jugador activo:

- **Si ya estaba tachado (repetido):** el turno termina de inmediato
  (Requirement 5.1) y `jugadorActivo` cambia. No se pide ningún clic,
  porque no hay nada nuevo que tachar.
- **Si no estaba tachado (nuevo):** `esperandoTachado` pasa a `true`
  y el sistema espera un Intento_De_Tachado del jugador activo sobre
  ese número exacto (Requirement 4.2) antes de habilitar el
  Botón_Tirar de nuevo (Requirement 5.2).

Esta decisión hace que, en el momento en que `esperandoTachado` es
`true`, `valorResultante` **nunca** esté ya tachado — por lo que
`intentarTachar` solo tiene dos desenlaces posibles cuando
`esperandoTachado` es `true`: aceptar (número correcto) o rechazar
(número incorrecto, Requirement 4.3).

### Estructura del DOM (generada por `screens/jugar-con-amigo.js`)

```
<section class="...">           (contenedor raíz de la pantalla)
  <p id="mensaje-estado">...</p>
  <div class="scene">
    <div class="cube" id="cubo-dado">
      <div class="face" data-n="1">...</div>  (x6, dibujadas por dice-faces.js)
    </div>
  </div>
  <button id="btn-tirar">Tirar el dado</button>
  <div class="tableros">
    <div class="tablero" data-jugador="0">
      <p id="etiqueta-jugador-0" class="...">Jugador 1</p>
      ...6 números...
    </div>
    <div class="tablero" data-jugador="1">
      <p id="etiqueta-jugador-1" class="...">Jugador 2</p>
      ...6 números...
    </div>
  </div>
  <div id="modal-resumen" hidden>...</div> (oculto hasta que termina la partida)
</section>
```

## Extracción del cubo 3D desde `dado-3d.html`

**HTML:** se copian tal cual la estructura `.scene > .cube > .face`
(6 divs con `data-n="1"`..`data-n="6"`), y se sigue usando
`renderDiceFace('.face[data-n="N"]', N, "")` para cada una, igual que
en el prototipo, dentro de `dice-faces.js` sin tocarlo.

**CSS dedicado (no expresable con Tailwind):** Tailwind no tiene
utilidades para `perspective`, `transform-style: preserve-3d`, ni para
combinar `rotateX`/`rotateY`/`translateZ` por cara con seguridad ante
purgado de clases dinámicas. Por eso este bloque vive en el CSS
inyectado por `inyectarEstilosCubo()`:

```css
/* Perspectiva de la escena 3D: Tailwind no expone `perspective`. */
.scene { perspective: 800px; }

/* preserve-3d no tiene utilidad de Tailwind y es indispensable para
   que las 6 caras mantengan su posición relativa en 3D. */
.cube {
  width: var(--size-dado);
  height: var(--size-dado);
  position: relative;
  transform-style: preserve-3d;
  /* Duración calibrada para que, sumada al margen de seguridad del
     setTimeout de respaldo, la Animación_De_Tirada completa nunca
     exceda 2000ms (Requirement 3.1). */
  transition: transform 1.1s cubic-bezier(.3, 1.4, .4, 1);
}

.face {
  position: absolute;
  width: var(--size-dado);
  height: var(--size-dado);
  border-radius: 12px;
  border: 1px solid #ccc;
  box-sizing: border-box;
  overflow: hidden;
}

/* Posición de cada cara: rotateX/rotateY + translateZ no son
   expresables como utilidades de Tailwind (no son clases arbitrarias
   seguras de generar dinámicamente ni forman parte del set de
   utilidades). Cada regla indica qué cara del dado (1-6) posiciona. */
.face[data-n="1"] { transform: rotateY(0deg)    translateZ(calc(var(--size-dado) / 2)); } /* cara 1: frente */
.face[data-n="4"] { transform: rotateY(180deg)  translateZ(calc(var(--size-dado) / 2)); } /* cara 4: atrás */
.face[data-n="3"] { transform: rotateY(90deg)   translateZ(calc(var(--size-dado) / 2)); } /* cara 3: derecha */
.face[data-n="5"] { transform: rotateY(-90deg)  translateZ(calc(var(--size-dado) / 2)); } /* cara 5: izquierda */
.face[data-n="6"] { transform: rotateX(90deg)   translateZ(calc(var(--size-dado) / 2)); } /* cara 6: arriba */
.face[data-n="2"] { transform: rotateX(-90deg)  translateZ(calc(var(--size-dado) / 2)); } /* cara 2: abajo */
```

El tamaño del dado (`--size-dado`) se define en el CSS dedicado
también (no como utilidad Tailwind), porque `translateZ` depende
matemáticamente de la mitad de ese tamaño y deben mantenerse
sincronizados en un solo lugar.

**Corrección del timing (lógica JS, no CSS):** en el prototipo, el
bug es que `resultEl.textContent = pick` se ejecuta de forma
síncrona en el mismo evento de clic, es decir, ANTES de que la
transición visual termine. La corrección:

1. Al hacer clic en Tirar: se llama `tirarDado()` para obtener el
   valor, se calcula la rotación final con `calcularRotacionFinal`, se
   aplica `cube.style.transform = ...`, y el mensaje se cambia a "Un
   giro lo cambia todo…" (Requirement 2.2). El valor sorteado se
   guarda en una variable local del closure, pero **no se muestra ni
   se aplica a `logica/partida.js` todavía**.
2. Se agrega un listener `cube.addEventListener('transitionend', cb,
   { once: true })` y, en paralelo, un `setTimeout(cb, 1300)` (1100ms
   de transición + 200ms de margen; el total sigue siendo < 2000ms).
   Ambos apuntan al mismo callback `cb`, y `cb` se protege con una
   bandera interna para ejecutarse una sola vez sin importar cuál de
   los dos dispare primero (y cancela el otro con `clearTimeout` /
   `removeEventListener`).
3. Solo dentro de `cb` se llama `registrarResultado(estado, valor)`,
   se actualiza el mensaje a "Cara al frente: (número)" (Requirement
   2.4), y se vuelve a renderizar la pantalla con el nuevo estado.

Esto garantiza que el `Valor_Resultante` nunca se muestra antes de
que el cubo termine de girar (Requirement 2.3, 3.4), y que la
duración total (clic → revelación) queda acotada por el `setTimeout`
de respaldo en ≤ 2000ms incluso si `transitionend` no llegara a
disparar (por ejemplo, con `prefers-reduced-motion` o un navegador que
no dispare el evento en ese caso).

## Bloqueo de interacciones (a nivel DOM/eventos)

- **Botón_Tirar:** se le pone el atributo `disabled` cada vez que
  `renderPantalla(estado)` detecta `estado.animacionEnCurso ||
  estado.esperandoTachado || estado.partidaTerminada`. Además, como
  defensa adicional, `manejarClicTirar()` vuelve a llamar a
  `iniciarTirada(estado)`, que es un no-op puro si el estado no lo
  permite — así un doble clic disparado antes del siguiente
  re-render no puede iniciar dos animaciones.
- **Tablero inactivo:** cada contenedor `.tablero` recibe el atributo
  `disabled`-equivalente (para divs, se usa `aria-disabled="true"` y
  se remueven/ignoran los `pointerdown`/`click` mediante una
  comprobación `if (jugadorIdx !== estado.jugadorActivo) return;` al
  inicio del handler delegado) cuando `jugadorIdx !== jugadorActivo`.
- **Ambos tableros durante la animación:** el mismo handler delegado
  de clic en números revisa `estado.animacionEnCurso ||
  !estado.esperandoTachado` primero y sale sin hacer nada si es
  verdadero — esto cubre a la vez "animación en curso" (Requirement
  4.6) y "todavía no se reveló resultado" (Requirement 4.1), porque
  ambos casos se representan como `esperandoTachado === false`.
- **Tras declarar ganador:** `renderPantalla` deshabilita
  Botón_Tirar y ambos tableros de forma permanente cuando
  `estado.partidaTerminada` es `true` (Requirement 6.3), y esto queda
  reforzado porque `intentarTachar`/`iniciarTirada` son no-ops puros
  una vez que `partidaTerminada` es `true`.

## Layout responsivo con Tailwind

- Contenedor raíz: `flex flex-col items-center gap-4 p-4 md:gap-6
  md:p-8` — apila verticalmente en móvil.
- Fila de tableros + dado: `flex flex-col md:flex-row md:items-start
  md:justify-center gap-6 w-full max-w-4xl` — en escritorio, tablero
  izquierdo / dado / tablero derecho en fila; en móvil, todo apilado
  para evitar scroll horizontal (Requirement 1.4).
- Cada tablero: `grid grid-cols-3 gap-2 p-4 rounded-xl border
  w-full max-w-xs` con estado activo resaltado vía
  `ring-2 ring-blue-500` (Requirement 4.4) y estado tachado vía
  `line-through opacity-40 bg-gray-100` en cada número.
- Etiqueta_Jugador (`#etiqueta-jugador-0`/`#etiqueta-jugador-1`):
  `text-sm font-semibold text-center mb-1` combinadas dinámicamente
  con `text-blue-500` si ese tablero es el del Jugador_Activo o
  `text-gray-500` si es el del Jugador_Inactivo (Requirements 4.8,
  4.9). Este color se recalcula en cada `renderPantalla(estado)`
  usando el mismo `if`/ternario que decide el `ring-2 ring-blue-500`
  del tablero, para que ambos indicadores queden siempre sincronizados
  en el mismo render (Requirement 4.10).
- Botón Tirar: `px-6 py-3 rounded-lg bg-blue-600 text-white
  disabled:opacity-40 disabled:cursor-not-allowed`.
- Modal de resumen: `fixed inset-0 flex items-center justify-center
  bg-black/50` con tarjeta interna `bg-white rounded-xl p-6 w-full
  max-w-sm mx-4`.
- Mensajes emergentes GANASTE/PERDISTE: posicionados con
  `absolute -top-3 left-1/2 -translate-x-1/2` sobre cada tablero,
  usando `text-green-600`/`text-red-600` y `font-bold`.

Todo lo anterior son utilidades de Tailwind puras; el único CSS
dedicado fuera de Tailwind es el del cubo 3D descrito arriba.

## Flujo de turnos y condición de victoria

```mermaid
stateDiagram-v2
    [*] --> EsperandoTirada: crearEstadoInicial (jugadorActivo aleatorio)
    EsperandoTirada --> Animando: click Botón_Tirar (iniciarTirada)
    Animando --> EsperandoTachado: transitionend/timeout (registrarResultado, valor NUEVO)
    Animando --> CambioDeTurno: transitionend/timeout (registrarResultado, valor REPETIDO)
    EsperandoTachado --> EsperandoTachado: clic en número incorrecto (intentarTachar rechaza)
    EsperandoTachado --> Victoria: clic en número correcto y tablero queda completo (intentarTachar acepta)
    EsperandoTachado --> EsperandoTirada: clic en número correcto, tablero incompleto (intentarTachar acepta)
    CambioDeTurno --> EsperandoTirada: jugadorActivo pasa al otro jugador
    Victoria --> ModalResumen: tras 4s de mensaje GANASTE/PERDISTE
    ModalResumen --> EsperandoTirada: click "Jugar otra vez" (reiniciarPartida)
    ModalResumen --> [*]: click "Salir al menú"
```

## Error Handling

- **Intento_De_Tachado sobre número incorrecto (Requirement 4.3):**
  `intentarTachar` no muta `tableros`/`turno`; devuelve
  `{ aceptado: false, valorCorrecto }`. La pantalla usa ese resultado
  para mostrar un mensaje no bloqueante (`role="status"` para
  accesibilidad) cerca del tablero afectado, y programa su propio
  `setTimeout` (guardando el id para cancelar/reemplazar si el
  jugador vuelve a fallar antes de que desaparezca) que lo oculta a
  los ~2000ms, sin bloquear ningún otro elemento de la pantalla.
- **Doble clic en Botón_Tirar / clic durante animación (Requirement
  2.5):** cubierto por el no-op puro de `iniciarTirada` + atributo
  `disabled` (ver sección de bloqueo arriba). No se lanza error, la
  interacción simplemente se ignora.
- **`transitionend` que no dispara:** cubierto por el `setTimeout` de
  respaldo descrito en la sección de timing; garantiza que la
  Animación_De_Tirada siempre termine, incluso si el navegador no
  emite el evento (por ejemplo, con animaciones deshabilitadas por el
  sistema operativo).
- **Clic en tablero inactivo o en tablero durante `esperandoTachado
  === false`:** ignorado silenciosamente (no es un error del
  usuario, es una interacción fuera de turno esperada por diseño).
- **Estado inconsistente por remount:** `montarPantallaJugarConAmigo`
  siempre parte de `crearEstadoInicial()`; `inyectarEstilosCubo` es
  idempotente para permitir remontar la pantalla sin duplicar
  `<style>` tags si `main.js` decide reconstruir la pantalla.

## Testing Strategy

Dado el tiempo limitado, no se usa un framework de pruebas
automatizadas (ni property-based testing ni `node:test`) para esta
spec. La verificación se hace probando manualmente la pantalla en el
navegador, siguiendo esta lista de casos:

- **Render inicial:** al montar la pantalla, existen el cubo, el
  botón Tirar, y ambos tableros muestran 1-6 sin tachados
  (Requirement 1.1).
- **Mensaje durante animación:** tras hacer click en Tirar, el texto
  del mensaje es exactamente "Un giro lo cambia todo…" y no se
  muestra ningún número de resultado (Requirements 2.2, 2.3).
- **Mensaje tras revelar:** al terminar el giro del cubo, el texto
  cambia a "Cara al frente: N" con el valor correcto (Requirement
  2.4).
- **Integración `dice-faces.js`:** al montar la pantalla, cada
  `.face` muestra el SVG generado por `renderDiceFace` para su
  `data-n` correspondiente, sin haber modificado el archivo
  `dice-faces.js` (Requirement 2.1).
- **Render de tablero con distinción visual:** con algunos números ya
  tachados, el tablero sigue mostrando el 1-6 completo y distingue
  visualmente los tachados de los que no (Requirement 4.7).
- **Resaltado de jugador activo:** el tablero del jugador activo se
  ve resaltado y el otro no (Requirement 4.4).
- **Mensajes GANASTE/PERDISTE:** al declarar ganador, aparecen ambos
  mensajes con sus colores y desaparecen a los 4000ms, seguido por la
  apertura del modal de resumen (Requirements 6.2, 6.4, 6.5).
- **Modal de resumen:** contiene estadísticas de lanzamientos
  distinguidas por color, botón "Jugar otra vez" (reinicia la
  partida y vuelve a renderizar) y botón "Salir al menú" (Requirements
  8.2, 8.3, 8.4).
- **Timing de la Animación_De_Tirada:** cronometrar manualmente (por
  ejemplo con el cronómetro del teléfono o las devtools) que el
  tiempo entre el clic en Tirar y la revelación del número no supera
  los 2000ms (Requirement 3.1).
- **Etiqueta de jugador:** cada tablero muestra "Jugador 1"/"Jugador 2"
  visible en todo momento (incluyendo durante la animación y tras
  declarar ganador), y el color de la etiqueta activa
  (`text-blue-500`) siempre coincide con cuál tablero tiene el
  `ring-2 ring-blue-500` (Requirements 4.8, 4.9, 4.10). Además,
  `#mensaje-estado` nunca menciona explícitamente "Jugador 1"/"Jugador
  2" ni identifica al jugador activo/inactivo (Requirement 4.11).
