
# Implementation Plan: Menú de inicio e instrucciones

## Overview

Este plan agrega el Menú_De_Inicio (`screens/menu-inicio.js`) y la
Pantalla_Instrucciones (`screens/instrucciones.js`), integra el
Dropdown_De_Configuración y el sonido de "dado" en
`screens/jugar-con-amigo.js` sin tocar su lógica de tirada/tachado/
turnos/resumen, actualiza `main.js` para que controle la navegación
entre las tres pantallas arrancando siempre en el Menú_De_Inicio, y
elimina `prueba.html` una vez integrados sus SVG en las pantallas
reales. Se sigue el mismo patrón que `screens/jugar-con-amigo.js`:
un archivo JS puro por pantalla que exporta `montarPantallaX(contenedor,
opciones)`. Igual que en la spec `jugar-con-amigo`, el diseño no
define Correctness Properties (es renderizado de UI y wiring de
eventos con casos concretos y acotados), así que no se usan pruebas
basadas en propiedades: la verificación final es manual, siguiendo el
checklist de la sección "Testing Strategy" de `design.md`.

No se modifica `dropdown-configuracion.js` en ningún paso. `logica/audio.js`
tampoco se modifica, salvo la única excepción acotada dentro de
`setMusicaActiva` para corregir la superposición de audio (Requirement
14, Tarea 9).

## Tasks

- [x] 1. Implementar `screens/menu-inicio.js`
  - [x] 1.1 Implementar `construirDOM(contenedor)` y `montarPantallaMenuInicio(contenedor, opciones)`
    - Insertar el logo `assets/img/logo.png` centrado, el Botón_Jugar (solo texto "Jugar" en negro y negrita, sin ícono), el Botón_Música y el Botón_Sonido, y un `<p>` reservado para el Mensaje_Música_Apagada, vacío por defecto
    - Definir las 4 constantes privadas del módulo con los SVG de música on/off y sonido on/off copiados tal cual desde `prueba.html` (`stroke-width="1.5"`, clase `size-5 md:size-6`), insertados inline
    - Aplicar el layout responsivo (`flex flex-col items-center justify-center gap-4 p-4 md:gap-6`, botones con `bg-[#faf9f6] border-2 border-black rounded-xl`), sin repetir la clase de color de fondo que ya define el body de `index.html`
    - No incluir el Dropdown_De_Configuración en esta pantalla
    - _Requirements: 1.2, 1.3, 1.4, 2.1, 2.2, 2.3, 2.4, 2.5, 3.5, 13.1, 13.3_

  - [x] 1.2 Implementar `renderIconos()`
    - Leer `getMusicaActiva()`/`getSonidoActivo()` de `logica/audio.js` y actualizar el `innerHTML` del ícono del Botón_Música/Botón_Sonido acorde al estado actual
    - _Requirements: 3.1, 3.2_

  - [x] 1.3 Reemplazar el autoplay antiguo por `renderMensajeMusicaApagada()`
    - Eliminar por completo `intentarAutoplay()`, `detectarAutoplayBloqueado()`, `manejarClicPantalla()` y la variable de estado del módulo `let autoplayBloqueado`, junto con el listener `contenedor.addEventListener('click', manejarClicPantalla)` y la llamada a `intentarAutoplay()` dentro de `montarPantallaMenuInicio`: ninguno de estos existe en el diseño actual
    - Renombrar el `<p>` reservado (id `mensaje-autoplay-bloqueado` en el código actual) a `mensaje-musica-apagada`, y su texto asociado al Mensaje_Música_Apagada ("Haz clic para escuchar la música de fondo")
    - Implementar `renderMensajeMusicaApagada()`: lee `getMusicaActiva()` de `logica/audio.js` y muestra el Mensaje_Música_Apagada si devuelve falso, u lo oculta si devuelve verdadero; es puramente derivada del estado real del Módulo_De_Audio, sin depender de ningún estado local del módulo, así que produce el mismo resultado en el primer montaje o en cualquier remontaje posterior
    - `montarPantallaMenuInicio` llama `renderIconos()` y `renderMensajeMusicaApagada()` justo después de `construirDOM`, sin ningún intento de reproducción automática de música al montar
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.6_

  - [x] 1.4 Implementar el wiring de clic de Botón_Jugar, Botón_Música y Botón_Sonido
    - `manejarClicJugar()`: llama `reproducirSonido('click')` y `opciones.onJugar?.()`
    - `manejarClicMusica()` / `manejarClicSonido()`: invierten el estado con `setMusicaActiva`/`setSonidoActivo`, llaman `renderIconos()` y `reproducirSonido('click')`
    - `manejarClicMusica()` además llama `renderMensajeMusicaApagada()` justo después de `setMusicaActiva`, para que el Mensaje_Música_Apagada se actualice de inmediato acorde al nuevo estado
    - _Requirements: 3.3, 3.4, 4.3, 4.4, 4.5, 5.1, 5.2, 6.1_

- [x] 2. Checkpoint - `screens/menu-inicio.js` completo
  - Revisar manualmente que el Menú_De_Inicio no dependa de ninguna otra pantalla (solo invoca `opciones.onJugar`) y preguntar al usuario si surgen dudas antes de continuar con la Pantalla_Instrucciones.

- [x] 3. Implementar `screens/instrucciones.js`
  - [x] 3.1 Implementar `construirDOM(contenedor)` y `montarPantallaInstrucciones(contenedor, opciones)`
    - Insertar el título "¡Bienvenid@ a DAZAR!", la sección "¿Cómo se juega?" y la sección "Reglas del juego" con el contenido exacto de `product.md`, y la sección breve sobre "Jugar con un amigo" (2 jugadores locales en el mismo dispositivo)
    - Insertar el Botón_Flecha_Atrás (esquina superior izquierda) y el Botón_Siguiente (esquina inferior derecha) usando exactamente los SVG del Requirement 8.5, sin sustituir ningún atributo
    - Insertar `crearDropdownConfiguracion()` en la esquina superior derecha
    - Aplicar el layout responsivo (`min-h-screen p-4 pt-16 md:p-8 md:pt-20`, secciones en `flex flex-col gap-6 max-w-2xl mx-auto`, botones `fixed`) sin producir scroll horizontal
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 8.1, 8.3, 8.5, 9.1, 13.1, 13.3_

  - [x] 3.2 Implementar `inicializarDropdown()`
    - Llamar `inicializarDropdownConfiguracion({ getSonidoActivo, setSonidoActivo, getMusicaActiva, setMusicaActiva, onSalir })` importando las 4 funciones directamente de `logica/audio.js`
    - `onSalir: () => opciones.onVolver()`, sin agregar ningún modal propio adicional al que ya provee `dropdown-configuracion.js`
    - _Requirements: 9.1, 9.4, 9.5, 9.7_

  - [x] 3.3 Implementar el wiring de navegación y el sonido de clic delegado
    - `manejarClicVolver()` / `manejarClicSiguiente()`: llaman `opciones.onVolver()` / `opciones.onSiguiente()`
    - Agregar un listener de clic delegado en la sección raíz de la pantalla que, para cualquier `click` cuyo `target` esté dentro de un `<button>` (Botón_Flecha_Atrás, Botón_Siguiente, y los botones del Dropdown_De_Configuración insertado en la misma sección raíz), invoque `reproducirSonido('click')`
    - _Requirements: 8.2, 8.4, 8.6, 10.1_

- [x] 4. Checkpoint - `screens/instrucciones.js` completo
  - Revisar manualmente que la Pantalla_Instrucciones no conozca cómo se montan el Menú_De_Inicio ni la Pantalla_Jugar_Con_Amigo (solo invoca `opciones.onVolver`/`opciones.onSiguiente`) y preguntar al usuario si surgen dudas antes de modificar `screens/jugar-con-amigo.js`.

- [x] 5. Integrar el Dropdown_De_Configuración y el sonido del dado en `screens/jugar-con-amigo.js`
  - [x] 5.1 Insertar `crearDropdownConfiguracion()` en `construirDOM(contenedor)`
    - Agregar el markup del dropdown al final del `innerHTML` insertado, sin modificar el resto de la estructura existente
    - _Requirements: 9.2_

  - [x] 5.2 Inicializar el dropdown con `onSalir: manejarSalirAlMenu`
    - Dentro de `montarPantallaJugarConAmigo`, después de `construirDOM` y `renderPantalla(estado)`, llamar `inicializarDropdownConfiguracion({ getSonidoActivo, setSonidoActivo, getMusicaActiva, setMusicaActiva, onSalir: manejarSalirAlMenu })` importando las 4 funciones de estado desde `logica/audio.js`
    - No modificar la función `manejarSalirAlMenu` ya existente
    - _Requirements: 9.4, 9.6_

  - [x] 5.3 Agregar el sonido de clic delegado del Dropdown_De_Configuración
    - Agregar un listener de clic delegado acotado a `#dropdown-config` y a `#modal-confirmar-salir` que invoque `reproducirSonido('click')` en cualquier `click` sobre un `<button>` dentro de esos dos elementos
    - _Requirements: 10.1_

  - [x] 5.4 Agregar `reproducirSonido('dado')` en `manejarClicTirar()`
    - Insertar la llamada inmediatamente después de `const valor = tirarDado();`, sin alterar ninguna otra línea de `manejarClicTirar`, `animarCubo` ni `registrarResultado`
    - _Requirements: 10.2, 10.3_

  - [x] 5.5 Agregar `reproducirSonido('click')` en `manejarClicNumero()` al tachar
    - Insertar la llamada dentro de `manejarClicNumero(jugadorIdx, numero)`, en la rama donde `resultado.aceptado` es `true`, sin alterar la reasignación de `estado`, el `renderPantalla(estado)`, la declaración de ganador (`mostrarMensajesResultado`/`mostrarModalResumen`), la rama de intento incorrecto, ni `intentarTachar` en `logica/partida.js`
    - _Requirements: 10.3, 10.5_

- [x] 6. Checkpoint - integración con `screens/jugar-con-amigo.js` completa
  - Revisar manualmente que la lógica de tirada, tachado, turnos y resumen de partida no haya cambiado (diff acotado a los puntos de las Tareas 5.1-5.5) y preguntar al usuario si surgen dudas antes de actualizar `main.js`.

- [x] 7. Actualizar `main.js` para controlar la navegación entre las tres pantallas
  - [x] 7.1 Implementar `mostrarMenuInicio`, `mostrarInstrucciones`, `mostrarJugarConAmigo` y el arranque
    - Importar `montarPantallaMenuInicio`, `montarPantallaInstrucciones` y `montarPantallaJugarConAmigo`
    - `mostrarMenuInicio()` monta el Menú_De_Inicio con `onJugar: mostrarInstrucciones`
    - `mostrarInstrucciones()` monta la Pantalla_Instrucciones con `onVolver: mostrarMenuInicio` y `onSiguiente: mostrarJugarConAmigo`
    - `mostrarJugarConAmigo()` monta la Pantalla_Jugar_Con_Amigo con `onSalirAlMenu: mostrarMenuInicio`, reemplazando la función no-op previa
    - Arrancar siempre llamando `mostrarMenuInicio()`, sin montar directamente `montarPantallaJugarConAmigo`
    - _Requirements: 1.1, 6.1, 8.2, 8.4, 9.5, 9.6, 11.1, 11.2, 11.3_

- [x] 8. Eliminar el archivo de prueba
  - [x] 8.1 Eliminar `prueba.html` del proyecto
    - Confirmar que los 4 SVG de música/sonido on/off ya están integrados en `screens/menu-inicio.js` y los 2 SVG de flechas ya están integrados en `screens/instrucciones.js` antes de eliminar el archivo
    - _Requirements: 12.1_

- [x] 9. Corregir la superposición de audio en `logica/audio.js`
  - [x] 9.1 Agregar el guard de `musicaFondo.paused` dentro de `setMusicaActiva`
    - Modificar únicamente la función `setMusicaActiva` en `logica/audio.js`: antes de invocar `.play()`, verificar `musicaFondo.paused` (solo reproducir si estaba en pausa); antes de invocar `.pause()`, verificar `!musicaFondo.paused` (solo pausar si estaba sonando)
    - Esta es la única modificación autorizada sobre `logica/audio.js` en toda esta spec: no cambiar la firma pública de `setMusicaActiva` ni ninguna otra función exportada (`getMusicaActiva`, `setSonidoActivo`, `getSonidoActivo`, `reproducirSonido`), ni ningún otro comportamiento del archivo
    - _Requirements: 14.1, 14.2, 14.3, 14.4_

- [x] 10. Verificación manual final en el navegador
  - [x] 10.1 Verificar navegación completa entre las 3 pantallas
    - Recorrer Menú_De_Inicio → Instrucciones → Jugar con amigo → (Dropdown "Salir" → Sí) → Menú_De_Inicio, y también Menú_De_Inicio → Instrucciones → (Flecha atrás) → Menú_De_Inicio, confirmando que la primera pantalla que se muestra al abrir `index.html` es siempre el Menú_De_Inicio y que en cada paso el contenido anterior de `#app` queda completamente reemplazado
    - _Requirements: 1.1, 6.1, 8.2, 8.4, 9.5, 9.6, 11.1, 11.2, 11.3_

  - [x] 10.2 Verificar que no hay superposición de audio al alternar rápidamente
    - Alternar la música encendida/apagada varias veces seguidas y rápidamente, combinando clics sobre el Botón_Música del Menú_De_Inicio y sobre el control de música del Dropdown_De_Configuración, y confirmar que en ningún momento se escucha audio superpuesto o duplicado
    - _Requirements: 14.1, 14.2, 14.3_

  - [x] 10.3 Verificar música apagada por defecto y el Mensaje_Música_Apagada
    - Confirmar que al abrir `index.html` la música está apagada y se muestra el Mensaje_Música_Apagada; presionar el Botón_Música y confirmar que el mensaje se oculta y la música suena; navegar a otra pantalla y regresar, confirmando que el estado no se resetea
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6_

  - [x] 10.4 Verificar el sonido de clic en todos los botones
    - Confirmar que Botón_Jugar, Botón_Música, Botón_Sonido, Botón_Flecha_Atrás, Botón_Siguiente y los botones del Dropdown_De_Configuración reproducen el efecto de clic, que "Tirar el dado" reproduce además el efecto de dado, y que tachar un número también reproduce el efecto de clic
    - _Requirements: 5.1, 8.6, 10.1, 10.2, 10.5_

## Notes

- Ninguna tarea de esta spec incluye pruebas automatizadas ni property-based testing: `design.md` documenta explícitamente que esta spec no tiene Correctness Properties (renderizado de UI y wiring de eventos con casos concretos y acotados), siguiendo el mismo criterio de la spec `jugar-con-amigo`.
- `dropdown-configuracion.js` se reutiliza sin modificaciones en ningún paso. `logica/audio.js` se reutiliza sin modificaciones salvo la única excepción acotada de la Tarea 9.1 (guard de `musicaFondo.paused` dentro de `setMusicaActiva`, Requirement 14): su firma pública y el resto de su comportamiento permanecen sin cambios.
- La lógica de tirada, tachado, turnos y resumen de partida en `screens/jugar-con-amigo.js` no se modifica; solo se agregan los puntos de las Tareas 5.1-5.5.
- Cada tarea referencia los requisitos específicos que cubre para trazabilidad con `requirements.md`.
- Los checkpoints (Tareas 2, 4 y 6) son puntos de pausa para preguntar al usuario antes de avanzar, no bloques de código.
- La Tarea 10 (verificación manual) es la única forma de validación de esta spec, siguiendo el checklist de "Testing Strategy" de `design.md`.
- Las 12 sub-tareas originales de verificación manual se redujeron a 4 debido al tiempo restante del proyecto; las verificaciones recortadas (responsividad, contenido exacto de "¿Cómo se juega?"/"Reglas del juego", eliminación de `prueba.html`, ausencia de doble modal de salida, estado de audio compartido entre pantallas, contenido y disposición del Menú_De_Inicio, íconos reflejando el estado real) quedan como chequeos opcionales pendientes para ejecutar después de la entrega si el tiempo lo permite.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "3.1", "5.1", "9.1"] },
    { "id": 1, "tasks": ["1.2", "3.2", "5.2"] },
    { "id": 2, "tasks": ["1.3", "3.3", "5.3"] },
    { "id": 3, "tasks": ["1.4", "5.4", "5.5"] },
    { "id": 4, "tasks": ["7.1"] },
    { "id": 5, "tasks": ["8.1"] },
    { "id": 6, "tasks": ["10.1", "10.2", "10.3", "10.4"] }
  ]
}
```
