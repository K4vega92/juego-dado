# Implementation Plan: Jugar con un amigo

## Overview

Este plan implementa la pantalla "Jugar con un amigo" siguiendo el
diseño aprobado: primero las funciones puras de `logica/dado.js` y
`logica/partida.js`, luego el CSS dedicado del cubo 3D extraído de
`dado-3d.html`, luego el render y wiring de eventos de
`screens/jugar-con-amigo.js` (incluyendo la corrección de timing con
`transitionend` + `setTimeout` de respaldo), luego la integración en
`main.js`/`index.html`, y finalmente una verificación manual completa
en el navegador siguiendo el checklist de la sección "Testing
Strategy" de `design.md` (no se usan pruebas automatizadas ni
property-based testing en esta spec, según lo definido en el diseño).

No se modifica `dice-faces.js` en ningún paso.

## Tasks

- [x] 1. Implementar lógica pura del dado (`logica/dado.js`)
  - [x] 1.1 Implementar `tirarDado()`
    - Función pura que devuelve un entero aleatorio entre 1 y 6 (ambos inclusive)
    - _Requirements: 3.3_

  - [x] 1.2 Implementar `rotacionBase(valor)`
    - Extraer el mapa de rotaciones base (`{x, y}` por cara) desde el objeto `base` de `dado-3d.html`, documentando en comentarios que es el inverso exacto de las reglas `rotateX`/`rotateY` por cara
    - _Requirements: 3.2, 3.3_

  - [x] 1.3 Implementar `generarVueltasAleatorias()`
    - Función que genera vueltas de relleno aleatorias (múltiplos de 360, con signo aleatorio) para los ejes X e Y, aislando el uso de `Math.random` de la función de cálculo
    - _Requirements: 3.3_

  - [x] 1.4 Implementar `calcularRotacionFinal(valor, vueltasX, vueltasY)`
    - Función pura (sin `Math.random`) que combina `rotacionBase(valor)` con las vueltas recibidas para calcular la rotación final absoluta del cubo
    - Debe cumplir: `(rotacionFinal.x - rotacionBase(valor).x) % 360 === 0` y lo mismo para `y`
    - _Requirements: 3.2, 3.3, 3.4_

- [x] 2. Implementar lógica de partida (`logica/partida.js`)
  - [x] 2.1 Implementar `crearEstadoInicial()`
    - Construir el objeto `EstadoPartida` con ambos jugadores sin `Número_Tachado`, `lanzamientos` en 0, y `jugadorActivo` elegido aleatoriamente (0 o 1)
    - _Requirements: 1.1, 1.2, 4.7, 8.1_

  - [x] 2.2 Implementar `iniciarTirada(estado)`
    - Función pura que marca `animacionEnCurso = true` solo si el estado lo permite; no-op (mismo estado) si ya hay animación en curso, se está esperando un tachado, o la partida terminó
    - _Requirements: 2.5, 4.6_

  - [x] 2.3 Implementar `registrarResultado(estado, valor)`
    - Actualizar `valorResultante`, incrementar `lanzamientos` del jugador activo, poner `animacionEnCurso = false`
    - Si `valor` ya era `Número_Tachado` del jugador activo: finalizar el turno y pasar `jugadorActivo` al otro jugador
    - Si `valor` no era `Número_Tachado`: poner `esperandoTachado = true`
    - No-op si `animacionEnCurso` ya era `false` o `partidaTerminada` es `true`
    - _Requirements: 2.4, 5.1, 5.2, 8.1_

  - [x] 2.4 Implementar `intentarTachar(estado, numero)`
    - Si `numero === valorResultante` y no estaba tachado: marcarlo como `Número_Tachado`, poner `esperandoTachado = false`; si el tablero queda completo, marcar `partidaTerminada = true` y `ganador` con el índice del jugador activo
    - Si `numero !== valorResultante`: no mutar el tablero y devolver `{ estado, aceptado: false, valorCorrecto: estado.valorResultante }`
    - Ignorar (no-op) si `esperandoTachado` es `false` o `partidaTerminada` es `true`
    - _Requirements: 4.1, 4.2, 4.3, 6.1_

  - [x] 2.5 Implementar `reiniciarPartida()`
    - Debe devolver un estado inicial canónico equivalente a `crearEstadoInicial()`, reiniciando estadísticas de lanzamientos a 0
    - _Requirements: 8.3, 8.5_

- [x] 3. Checkpoint - lógica de dado y partida completa
  - Revisar manualmente que `logica/dado.js` y `logica/partida.js` no tengan referencias al DOM ni a `Math.random` fuera de las funciones designadas para ello, y preguntar al usuario si surgen dudas antes de continuar con la pantalla.

- [x] 4. Extraer el CSS dedicado del cubo 3D (dentro de `screens/jugar-con-amigo.js`)
  - [x] 4.1 Implementar `inyectarEstilosCubo()`
    - Crear la función privada que inserta un `<style id="estilos-cubo-dado">` en `document.head` de forma idempotente (no duplicar si ya existe)
    - Copiar y adaptar desde `dado-3d.html` las reglas `.scene`, `.cube`, `.face` y `.face[data-n="N"]` (perspectiva, `transform-style: preserve-3d`, `translateZ` por cara), usando la variable `--size-dado`
    - Ajustar la duración de la transición del `.cube` (por ejemplo `1.1s`) para que, sumada al margen del `setTimeout` de respaldo de la Tarea 5.2, la Animación_De_Tirada total no supere 2000ms
    - Incluir comentarios que documenten qué regla corresponde a cada cara (1-6) y por qué cada propiedad (perspective, preserve-3d, rotateX/rotateY/translateZ por cara) no se puede expresar con clases de Tailwind
    - _Requirements: 3.2, 7.2, 7.3_

- [x] 5. Implementar el render y wiring de `screens/jugar-con-amigo.js`
  - [x] 5.1 Implementar `montarPantallaJugarConAmigo(contenedor, opciones)` y el render inicial
    - Construir el HTML de la pantalla: mensaje de estado, `.scene > .cube > .face` (6 caras con `data-n`, pintadas con `renderDiceFace` de `dice-faces.js` sin modificarlo), botón Tirar, y ambos `.tablero` con los números 1-6
    - Implementar `renderPantalla(estado)` distinguiendo visualmente los `Número_Tachado` y resaltando el tablero del `Jugador_Activo`
    - Llamar a `inyectarEstilosCubo()` y partir siempre de `crearEstadoInicial()` al montar
    - _Requirements: 1.1, 1.2, 1.3, 2.1, 4.4, 4.7_

  - [x] 5.2 Implementar `animarCubo(valor, onTerminar)` con corrección de timing
    - Calcular la rotación final con `calcularRotacionFinal` y aplicarla a `cube.style.transform`
    - Cambiar el mensaje a "Un giro lo cambia todo…" al iniciar, y a "Cara al frente: (número)" solo dentro del callback de finalización
    - Escuchar `transitionend` con `{ once: true }` y armar en paralelo un `setTimeout` de respaldo con duración equivalente; usar una bandera para que el callback de finalización se ejecute una sola vez, cancelando el listener/timeout que no disparó primero
    - Garantizar que el tiempo total desde el clic hasta la revelación sea ≤ 2000ms
    - _Requirements: 2.2, 2.3, 2.4, 3.1, 3.4_

  - [x] 5.3 Implementar `manejarClicTirar()`
    - Al hacer clic: llamar `iniciarTirada(estado)` (no-op puro si no procede), y si procede, obtener `tirarDado()`, iniciar `animarCubo`, y al terminar llamar `registrarResultado` y re-renderizar
    - Deshabilitar el Botón_Tirar (atributo `disabled`) según `animacionEnCurso || esperandoTachado || partidaTerminada`
    - _Requirements: 2.5, 5.2, 5.3_

  - [x] 5.4 Implementar `manejarClicNumero(jugadorIdx, numero)` y el mensaje de error no bloqueante
    - Ignorar el clic si `jugadorIdx !== estado.jugadorActivo`, si `esperandoTachado` es `false`, o si `animacionEnCurso` es `true`
    - Llamar `intentarTachar(estado, numero)`; si `aceptado` es `false`, mostrar un mensaje (`role="status"`) cercano al tablero indicando el `valorCorrecto`, programando su propio `setTimeout` para ocultarlo (cancelando/reemplazando el anterior si el jugador vuelve a fallar antes)
    - _Requirements: 4.1, 4.2, 4.3_

  - [x] 5.5 Implementar el bloqueo de interacciones por estado
    - Deshabilitar (visual y funcionalmente) el `.tablero` del `Jugador_Inactivo`
    - Deshabilitar ambos `.tablero` mientras `animacionEnCurso` es `true`
    - Deshabilitar permanentemente el Botón_Tirar y ambos `.tablero` cuando `partidaTerminada` es `true`
    - _Requirements: 4.5, 4.6, 6.3_

  - [x] 5.6 Implementar declaración de ganador, mensajes GANASTE/PERDISTE y modal de resumen
    - Al detectar `partidaTerminada` (desde `intentarTachar`), mostrar durante 4 segundos el mensaje "GANASTE" (verde) sobre el tablero ganador y "PERDISTE" (rojo) sobre el tablero perdedor
    - Al terminar los 4 segundos, mostrar el `#modal-resumen` con las estadísticas de lanzamientos de ambos jugadores, distinguiendo visualmente ganador/perdedor sin depender de "Jugador 1"/"Jugador 2"
    - Implementar `manejarJugarOtraVez()` (llama `reiniciarPartida()`, oculta el modal y vuelve a renderizar sin recargar la página) y `manejarSalirAlMenu()` (invoca `opciones.onSalirAlMenu` si fue provisto)
    - _Requirements: 6.1, 6.2, 6.4, 6.5, 8.2, 8.3, 8.4, 8.5_

  - [x] 5.7 Aplicar el layout responsivo con Tailwind
    - Aplicar las clases del diseño (contenedor raíz, fila de tableros + dado, grid de cada tablero, botón, modal y mensajes emergentes) asegurando que en móvil todo se apile sin scroll horizontal
    - _Requirements: 1.4, 7.1_

  - [x] 5.8 Agregar la Etiqueta_Jugador ("Jugador 1"/"Jugador 2") a cada tablero
    - Agregar dentro de `crearMarkupTablero` un elemento `#etiqueta-jugador-0`/`#etiqueta-jugador-1` con el texto fijo "Jugador 1"/"Jugador 2" en la parte superior de cada `.tablero`
    - Actualizar `renderPantalla(estado)` para aplicar `text-blue-500` a la etiqueta del Tablero_Jugador del Jugador_Activo y `text-gray-500` a la del Jugador_Inactivo, en el mismo cálculo que ya decide el `ring-2 ring-blue-500` del tablero, de forma que ambos queden siempre sincronizados
    - _Requirements: 4.8, 4.9, 4.10, 4.11_

- [x] 6. Checkpoint - pantalla completa
  - Revisar manualmente que `screens/jugar-con-amigo.js` no contenga reglas del juego (todo delega a `logica/`) y preguntar al usuario si surgen dudas antes de integrar la pantalla en `main.js`.

- [x] 7. Integrar la pantalla en `main.js` e `index.html`
  - [x] 7.1 Importar y montar la pantalla en `main.js`
    - Importar `montarPantallaJugarConAmigo` desde `screens/jugar-con-amigo.js` y montarla dentro del contenedor `#app` al cargar
    - _Requirements: 1.1, 1.2, 1.3_

  - [x] 7.2 Limpiar `index.html`
    - Quitar el `<h1>Hello world!</h1>` de marcador de posición para que la Pantalla_Jugar_Con_Amigo sea el contenido visible dentro de `#app`
    - _Requirements: 1.1_

- [x] 8. Verificación manual final en el navegador
  - [x] 8.1 Verificar render inicial, dado y mensajes de estado
    - Confirmar que al montar existen el cubo, el Botón_Tirar y ambos tableros con 1-6 sin tachados; que cada `.face` muestra el SVG de `renderDiceFace` sin haber modificado `dice-faces.js`; que durante la animación el mensaje es exactamente "Un giro lo cambia todo…" sin mostrar el resultado; y que al terminar el giro el mensaje cambia a "Cara al frente: N" con el valor correcto
    - _Requirements: 1.1, 2.1, 2.2, 2.3, 2.4_

  - [x] 8.2 Verificar tableros, turnos y mensajes de error
    - Confirmar que el tablero distingue visualmente los números tachados de los no tachados, que el tablero del `Jugador_Activo` se ve resaltado y el otro deshabilitado, que un doble clic en Tirar durante la animación se ignora, y que un Intento_De_Tachado incorrecto muestra el mensaje no bloqueante con el valor correcto y desaparece solo
    - _Requirements: 4.1, 4.3, 4.4, 4.5, 4.6, 4.7, 5.1, 5.2_

  - [x] 8.3 Verificar condición de victoria y modal de resumen
    - Jugar hasta completar un tablero y confirmar que aparecen "GANASTE" (verde) y "PERDISTE" (rojo) simultáneamente durante 4 segundos, que el Botón_Tirar y ambos tableros quedan deshabilitados, que luego se abre el modal de resumen distinguiendo estadísticas de ganador/perdedor, y que "Jugar otra vez" reinicia la partida sin recargar la página mientras "Salir al menú" dispara su callback
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 8.2, 8.3, 8.4, 8.5_

  - [x] 8.4 Cronometrar la duración de la Animación_De_Tirada
    - Usando el cronómetro del teléfono o las devtools, confirmar en varias tiradas que el tiempo entre el clic en Tirar y la revelación del número no supera los 2000ms
    - _Requirements: 3.1_

## Notes

- Ninguna tarea de esta spec incluye pruebas automatizadas (ni property-based testing ni `node:test`): el diseño aprobado reemplaza esa estrategia por la verificación manual de la Tarea 8.
- `dice-faces.js` se reutiliza sin modificaciones en ningún paso.
- Cada tarea referencia los requisitos específicos que cubre para trazabilidad con `requirements.md`.
- Los checkpoints (Tareas 3 y 6) son puntos de pausa para preguntar al usuario antes de avanzar, no bloques de código.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "2.1"] },
    { "id": 1, "tasks": ["1.2", "2.2"] },
    { "id": 2, "tasks": ["1.3", "2.3"] },
    { "id": 3, "tasks": ["1.4", "2.4"] },
    { "id": 4, "tasks": ["2.5"] },
    { "id": 5, "tasks": ["4.1"] },
    { "id": 6, "tasks": ["5.1"] },
    { "id": 7, "tasks": ["5.2"] },
    { "id": 8, "tasks": ["5.3"] },
    { "id": 9, "tasks": ["5.4"] },
    { "id": 10, "tasks": ["5.5"] },
    { "id": 11, "tasks": ["5.6"] },
    { "id": 12, "tasks": ["5.7"] },
    { "id": 13, "tasks": ["5.8"] },
    { "id": 14, "tasks": ["7.1", "7.2"] },
    { "id": 15, "tasks": ["8.1", "8.2", "8.3", "8.4"] }
  ]
}
```
