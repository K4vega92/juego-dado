# Requirements Document

## Introduction

Esta spec cubre dos pantallas nuevas de DAZAR y el cableado de
navegación y audio necesario para integrarlas con el resto del
proyecto: el Menú_De_Inicio (`screens/menu-inicio.js`), que pasa a ser
la primera pantalla que se muestra siempre al abrir `index.html`, y la
Pantalla_Instrucciones (`screens/instrucciones.js`), que explica las
reglas de DAZAR y da paso al modo "Jugar con un amigo" ya existente
(`screens/jugar-con-amigo.js`). También cubre la integración (sin
reescritura) del Dropdown_De_Configuración ya construido
(`dropdown-configuracion.js`) y del Módulo_De_Audio ya construido
(`logica/audio.js`) en las pantallas correspondientes, la actualización
de `main.js` para controlar la navegación entre las tres pantallas
comenzando siempre por el Menú_De_Inicio, y la eliminación del archivo
temporal `prueba.html`. No hay persistencia: el estado de música y
sonido vive en memoria dentro de `logica/audio.js` y se comparte entre
pantallas mientras no se recargue la página completa.

## Glossary

- **Sistema**: La aplicación DAZAR en ejecución en el navegador,
  incluyendo todas sus pantallas y módulos.
- **Menú_De_Inicio**: La pantalla implementada en
  `screens/menu-inicio.js`, primera pantalla mostrada siempre al abrir
  `index.html`.
- **Pantalla_Instrucciones**: La pantalla implementada en
  `screens/instrucciones.js`, mostrada al presionar el Botón_Jugar del
  Menú_De_Inicio.
- **Pantalla_Jugar_Con_Amigo**: La pantalla ya existente
  (`screens/jugar-con-amigo.js`) del modo de 2 jugadores locales.
- **Controlador_Principal**: El módulo `main.js`, responsable de
  decidir qué pantalla está montada dentro de `#app` en cada momento y
  de reemplazar su contenido en cada transición de navegación.
- **Botón_Jugar**: El botón del Menú_De_Inicio, con el texto "Jugar" en
  negro y negrita, sin ícono, que navega a la Pantalla_Instrucciones.
- **Botón_Música**: El botón del Menú_De_Inicio que muestra un ícono
  de música encendida o apagada según el estado devuelto por
  `getMusicaActiva()`, y que alterna dicho estado al presionarse.
- **Botón_Sonido**: El botón del Menú_De_Inicio que muestra un ícono
  de sonido encendido o apagado según el estado devuelto por
  `getSonidoActivo()`, y que alterna dicho estado al presionarse.
- **Mensaje_Música_Apagada**: El texto discreto "Haz clic para
  escuchar la música de fondo", mostrado permanentemente junto al
  Botón_Música mientras la música de fondo está apagada, y oculto
  mientras la música de fondo está encendida.
- **Dropdown_De_Configuración**: El módulo ya existente
  (`dropdown-configuracion.js`, funciones `crearDropdownConfiguracion`
  e `inicializarDropdownConfiguracion`) que expone controles de
  música, sonido y salida junto con su propio modal de confirmación.
- **Módulo_De_Audio**: El módulo ya existente (`logica/audio.js`) que
  expone `getMusicaActiva`, `setMusicaActiva`, `getSonidoActivo`,
  `setSonidoActivo` y `reproducirSonido`.
- **Botón_Flecha_Atrás**: El botón con ícono de flecha hacia la
  izquierda, ubicado en la esquina superior izquierda de la
  Pantalla_Instrucciones, que regresa al Menú_De_Inicio.
- **Botón_Siguiente**: El botón con ícono de flecha hacia la derecha y
  el texto "Siguiente", ubicado en la esquina inferior derecha de la
  Pantalla_Instrucciones, que navega a la Pantalla_Jugar_Con_Amigo.
- **Archivo_De_Prueba**: El archivo `prueba.html`, usado únicamente
  para validar visualmente los SVG antes de integrarlos en las
  pantallas reales.

## Requirements

### Requirement 1: Menú de inicio como pantalla inicial

**User Story:** Como jugador, quiero que al abrir DAZAR siempre vea
primero un menú de inicio, para poder decidir si quiero jugar o
ajustar música y sonido antes de empezar.

#### Acceptance Criteria

1. WHEN se abre `index.html`, THE Controlador_Principal SHALL montar
   el Menú_De_Inicio dentro de `#app` como primera pantalla.
2. THE Menú_De_Inicio SHALL implementarse como JavaScript puro, sin
   frameworks, en el archivo `screens/menu-inicio.js`.
3. THE Menú_De_Inicio SHALL NOT incluir el Dropdown_De_Configuración.
4. WHERE el dispositivo es de tamaño móvil o de escritorio, THE
   Menú_De_Inicio SHALL adaptar la disposición de sus elementos para
   permanecer completamente visible y usable sin scroll horizontal.

### Requirement 2: Contenido y disposición del Menú_De_Inicio

**User Story:** Como jugador, quiero ver el logo de DAZAR y los
controles principales claramente organizados y centrados, para
identificar rápidamente el juego y sus opciones.

#### Acceptance Criteria

1. THE Menú_De_Inicio SHALL mostrar el logo `assets/img/logo.png`
   centrado horizontal y verticalmente en la pantalla, en un tamaño
   mediano.
2. THE Menú_De_Inicio SHALL mostrar el Botón_Jugar, el Botón_Música y
   el Botón_Sonido debajo del logo, con espacio visible entre el logo
   y el primer botón, y espacio visible entre cada botón.
3. THE Botón_Jugar, el Botón_Música y el Botón_Sonido SHALL compartir
   el mismo estilo visual: fondo `bg-[#faf9f6]`, borde negro grueso
   (`border-2` o `border-4 border-black`) y esquinas redondeadas.
4. THE Botón_Jugar SHALL mostrar únicamente el texto "Jugar" en negro
   y negrita (`font-bold text-black`), sin ningún ícono.
5. THE body de `index.html` SHALL mantener la definición de
   `bg-[#faf9f6]`, y el Menú_De_Inicio SHALL NOT repetir esa
   definición de color de fondo dentro de su propio markup.

### Requirement 3: Botón_Música y Botón_Sonido

**User Story:** Como jugador, quiero encender o apagar la música y los
efectos de sonido directamente desde el menú de inicio, para
personalizar mi experiencia antes de empezar a jugar.

#### Acceptance Criteria

1. WHEN se renderiza el Menú_De_Inicio, THE Sistema SHALL mostrar en
   el Botón_Música el ícono de música encendida si `getMusicaActiva()`
   devuelve verdadero, o el ícono de música apagada en caso contrario.
2. WHEN se renderiza el Menú_De_Inicio, THE Sistema SHALL mostrar en
   el Botón_Sonido el ícono de sonido encendido si `getSonidoActivo()`
   devuelve verdadero, o el ícono de sonido apagado en caso contrario.
3. WHEN el jugador presiona el Botón_Música, THE Sistema SHALL invertir
   el estado devuelto por `getMusicaActiva()` mediante
   `setMusicaActiva()` y actualizar el ícono del Botón_Música acorde
   al nuevo estado.
4. WHEN el jugador presiona el Botón_Sonido, THE Sistema SHALL invertir
   el estado devuelto por `getSonidoActivo()` mediante
   `setSonidoActivo()` y actualizar el ícono del Botón_Sonido acorde
   al nuevo estado.
5. THE Botón_Música y el Botón_Sonido SHALL usar SVG de Heroicons con
   `stroke-width="1.5"` y la clase `size-5 md:size-6`.

### Requirement 4: Estado por defecto de la música y aviso para activarla

**User Story:** Como jugador, quiero controlar explícitamente cuándo
se enciende la música de fondo, y que mi elección se respete en todas
las pantallas del juego, para no depender de que el navegador permita
o bloquee una reproducción automática.

#### Acceptance Criteria

1. THE Sistema SHALL mantener la música de fondo apagada como estado
   inicial, antes de cualquier interacción del jugador con el
   Botón_Música o con el control de música del
   Dropdown_De_Configuración.
2. THE Sistema SHALL encender la música de fondo mediante
   `setMusicaActiva(true)` únicamente en respuesta a que el jugador
   presione el Botón_Música o el control de música del
   Dropdown_De_Configuración.
3. WHILE la música de fondo está apagada, THE Sistema SHALL mostrar el
   Mensaje_Música_Apagada inmediatamente junto al Botón_Música.
4. WHILE la música de fondo está encendida, THE Sistema SHALL ocultar
   el Mensaje_Música_Apagada.
5. WHEN el jugador presiona el Botón_Música o el control de música del
   Dropdown_De_Configuración, THE Sistema SHALL invertir el estado de
   la música de fondo mediante `setMusicaActiva()`.
6. WHILE el Menú_De_Inicio, la Pantalla_Instrucciones o la
   Pantalla_Jugar_Con_Amigo están montadas, incluyendo cada remontaje
   del Menú_De_Inicio, THE Sistema SHALL preservar el estado de la
   música de fondo tal como quedó tras la última acción explícita del
   jugador sobre el Botón_Música o el control de música del
   Dropdown_De_Configuración.

### Requirement 5: Sonido de clic en el Menú_De_Inicio

**User Story:** Como jugador, quiero escuchar una retroalimentación de
sonido al presionar los botones del menú de inicio, para percibir que
mi interacción fue registrada.

#### Acceptance Criteria

1. WHEN el jugador presiona el Botón_Jugar, el Botón_Música o el
   Botón_Sonido, THE Sistema SHALL invocar `reproducirSonido('click')`
   del Módulo_De_Audio.
2. WHILE `getSonidoActivo()` devuelve falso, THE Sistema SHALL NOT
   reproducir el sonido de clic al presionar ningún botón del
   Menú_De_Inicio, dado que esa condición ya la aplica internamente
   `reproducirSonido` del Módulo_De_Audio.

### Requirement 6: Navegación desde el Menú_De_Inicio

**User Story:** Como jugador, quiero que al presionar "Jugar" avance a
la pantalla de instrucciones, para conocer las reglas antes de
empezar una partida.

#### Acceptance Criteria

1. WHEN el jugador presiona el Botón_Jugar, THE Controlador_Principal
   SHALL reemplazar el contenido de `#app` con la Pantalla_Instrucciones.

### Requirement 7: Contenido de la Pantalla_Instrucciones

**User Story:** Como jugador, quiero leer cómo se juega DAZAR y sus
reglas antes de empezar, para entender la mecánica del juego.

#### Acceptance Criteria

1. THE Pantalla_Instrucciones SHALL implementarse como JavaScript
   puro, sin frameworks, en el archivo `screens/instrucciones.js`.
2. THE Pantalla_Instrucciones SHALL mostrar el título "¡Bienvenid@ a
   DAZAR!".
3. THE Pantalla_Instrucciones SHALL mostrar una sección "¿Cómo se
   juega?" con el mismo contenido documentado en el steering
   `product.md` del proyecto para esa sección.
4. THE Pantalla_Instrucciones SHALL mostrar una sección "Reglas del
   juego" con el mismo contenido documentado en el steering
   `product.md` del proyecto para esa sección.
5. THE Pantalla_Instrucciones SHALL mostrar una sección breve que
   explique que el modo "Jugar con un amigo" es para 2 jugadores
   locales que se turnan en el mismo dispositivo.
6. WHERE el dispositivo es de tamaño móvil o de escritorio, THE
   Pantalla_Instrucciones SHALL adaptar la disposición de sus
   elementos para permanecer usable sin scroll horizontal.

### Requirement 8: Navegación desde la Pantalla_Instrucciones

**User Story:** Como jugador, quiero poder regresar al menú de inicio
o avanzar a jugar desde la pantalla de instrucciones, para moverme
libremente entre las pantallas iniciales del juego.

#### Acceptance Criteria

1. THE Pantalla_Instrucciones SHALL mostrar el Botón_Flecha_Atrás en
   la esquina superior izquierda.
2. WHEN el jugador presiona el Botón_Flecha_Atrás, THE
   Controlador_Principal SHALL reemplazar el contenido de `#app` con
   el Menú_De_Inicio.
3. THE Pantalla_Instrucciones SHALL mostrar el Botón_Siguiente en la
   esquina inferior derecha.
4. WHEN el jugador presiona el Botón_Siguiente, THE
   Controlador_Principal SHALL reemplazar el contenido de `#app` con
   la Pantalla_Jugar_Con_Amigo montada mediante
   `montarPantallaJugarConAmigo`.
5. THE Botón_Flecha_Atrás SHALL usar exactamente el siguiente SVG,
   sin sustituirlo por ningún otro ícono, conservando el mismo
   `viewBox="0 0 24 24"`, `fill="currentColor"`, sin `stroke`, el
   mismo `path` y `clip-rule`, y la clase `size-5 md:size-6`:

   ```html
   <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="size-5 md:size-6">
       <path fill-rule="evenodd" d="M7.28 7.72a.75.75 0 0 1 0 1.06l-2.47 2.47H21a.75.75 0 0 1 0 1.5H4.81l2.47 2.47a.75.75 0 1 1-1.06 1.06l-3.75-3.75a.75.75 0 0 1 0-1.06l3.75-3.75a.75.75 0 0 1 1.06 0Z" clip-rule="evenodd" />
   </svg>
   ```

   THE Botón_Siguiente SHALL usar exactamente el siguiente SVG, sin
   sustituirlo por ningún otro ícono, conservando el mismo
   `viewBox="0 0 24 24"`, `fill="currentColor"`, sin `stroke`, el
   mismo `path` y `clip-rule`, y la clase `size-5 md:size-6`:

   ```html
   <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="size-5 md:size-6">
       <path fill-rule="evenodd" d="M16.72 7.72a.75.75 0 0 1 1.06 0l3.75 3.75a.75.75 0 0 1 0 1.06l-3.75 3.75a.75.75 0 1 1-1.06-1.06l2.47-2.47H3a.75.75 0 0 1 0-1.5h16.19l-2.47-2.47a.75.75 0 0 1 0-1.06Z" clip-rule="evenodd" />
   </svg>
   ```
6. WHEN el jugador presiona cualquier botón de la Pantalla_Instrucciones,
   THE Sistema SHALL invocar `reproducirSonido('click')` del
   Módulo_De_Audio.

### Requirement 9: Integración del Dropdown_De_Configuración

**User Story:** Como jugador, quiero ajustar música, sonido o salir
desde un mismo control de configuración en las pantallas de
instrucciones y de juego, para no tener que buscar controles distintos
en cada pantalla.

#### Acceptance Criteria

1. THE Pantalla_Instrucciones SHALL mostrar el Dropdown_De_Configuración
   en la esquina superior derecha, insertado mediante
   `crearDropdownConfiguracion()` e inicializado mediante
   `inicializarDropdownConfiguracion()`, sin modificar el código de
   `dropdown-configuracion.js`.
2. THE Pantalla_Jugar_Con_Amigo SHALL mostrar el Dropdown_De_Configuración
   en la esquina superior derecha, insertado mediante
   `crearDropdownConfiguracion()` e inicializado mediante
   `inicializarDropdownConfiguracion()`, sin modificar el código de
   `dropdown-configuracion.js`.
3. THE Menú_De_Inicio SHALL NOT mostrar el Dropdown_De_Configuración
   en ningún momento.
4. THE Pantalla_Instrucciones y la Pantalla_Jugar_Con_Amigo SHALL
   conectar las opciones `getSonidoActivo`, `setSonidoActivo`,
   `getMusicaActiva` y `setMusicaActiva` del Dropdown_De_Configuración
   directamente con las funciones homónimas del Módulo_De_Audio.
5. WHEN el jugador confirma "Sí" en el modal de confirmación de salida
   propio del Dropdown_De_Configuración dentro de la
   Pantalla_Instrucciones, THE Controlador_Principal SHALL reemplazar
   el contenido de `#app` con el Menú_De_Inicio.
6. WHEN el jugador confirma "Sí" en el modal de confirmación de salida
   propio del Dropdown_De_Configuración dentro de la
   Pantalla_Jugar_Con_Amigo, THE Sistema SHALL invocar el callback
   `opciones.onSalirAlMenu` de `montarPantallaJugarConAmigo`, el cual
   SHALL reemplazar el contenido de `#app` con el Menú_De_Inicio, sin
   modificar la función `manejarSalirAlMenu` existente dentro de
   `screens/jugar-con-amigo.js`.
7. THE Sistema SHALL NOT mostrar ningún modal o mensaje de
   confirmación de salida adicional al que ya provee el
   Dropdown_De_Configuración.

### Requirement 10: Cableado de audio en botones existentes

**User Story:** Como jugador, quiero que todos los botones del juego
reproduzcan sonido de clic, que tirar el dado tenga su propio efecto
de sonido, y que tachar un número en mi tablero también reproduzca el
sonido de clic, para tener retroalimentación auditiva consistente en
toda la aplicación.

#### Acceptance Criteria

1. WHEN el jugador presiona cualquier botón del Dropdown_De_Configuración,
   THE Sistema SHALL invocar `reproducirSonido('click')` del
   Módulo_De_Audio.
2. WHEN el jugador presiona el botón "Tirar el dado" de la
   Pantalla_Jugar_Con_Amigo, THE Sistema SHALL invocar
   `reproducirSonido('dado')` del Módulo_De_Audio, adicionalmente al
   comportamiento de tirada ya existente en `screens/jugar-con-amigo.js`.
3. THE Sistema SHALL NOT modificar la lógica de tirada, tachado, turnos
   o resumen de partida ya implementada en
   `screens/jugar-con-amigo.js`, más allá de agregar las llamadas de
   los Requirements 10.2 y 10.5.
4. THE estado de música y de sonido gestionado por el Módulo_De_Audio
   SHALL permanecer compartido entre el Menú_De_Inicio, la
   Pantalla_Instrucciones y la Pantalla_Jugar_Con_Amigo mientras no se
   recargue la página completa.
5. WHEN el jugador tacha correctamente un número en su tablero dentro
   de la Pantalla_Jugar_Con_Amigo, THE Sistema SHALL invocar
   `reproducirSonido('click')` del Módulo_De_Audio, adicionalmente al
   comportamiento de tachado ya existente en
   `screens/jugar-con-amigo.js`.

### Requirement 11: Control de navegación en `main.js`

**User Story:** Como jugador, quiero que la aplicación siempre arranque
en el menú de inicio y navegue correctamente entre pantallas, para
tener un punto de entrada consistente cada vez que abro el juego.

#### Acceptance Criteria

1. WHEN se carga `index.html`, THE Controlador_Principal SHALL montar
   el Menú_De_Inicio dentro de `#app`, sin montar directamente la
   Pantalla_Jugar_Con_Amigo.
2. WHEN el Controlador_Principal transiciona entre el Menú_De_Inicio,
   la Pantalla_Instrucciones y la Pantalla_Jugar_Con_Amigo, THE
   Controlador_Principal SHALL reemplazar por completo el contenido
   previo de `#app` con la pantalla de destino.
3. THE Controlador_Principal SHALL pasar a
   `montarPantallaJugarConAmigo` una función `onSalirAlMenu` que
   reemplace el contenido de `#app` con el Menú_De_Inicio, en lugar de
   la función no-op previa.

### Requirement 12: Eliminación del archivo de prueba

**User Story:** Como desarrollador, quiero que el archivo temporal de
prueba visual de SVGs no exista en el resultado final, para mantener
el repositorio limpio de artefactos de prueba.

#### Acceptance Criteria

1. WHEN los SVG de flecha atrás, flecha siguiente, música on/off y
   sonido on/off ya estén integrados en el Menú_De_Inicio y la
   Pantalla_Instrucciones, THE Sistema SHALL NOT incluir el
   Archivo_De_Prueba (`prueba.html`) en el proyecto.

### Requirement 13: Restricciones técnicas generales

**User Story:** Como desarrollador, quiero que las pantallas nuevas
respeten el stack técnico y la estructura de carpetas del proyecto,
para mantener consistencia con el resto de DAZAR.

#### Acceptance Criteria

1. THE Menú_De_Inicio y la Pantalla_Instrucciones SHALL implementarse
   usando HTML, Tailwind CSS y JavaScript puro, sin frameworks.
2. THE Menú_De_Inicio y la Pantalla_Instrucciones SHALL NOT depender
   de ningún backend ni mecanismo de persistencia.
3. WHERE un ícono SVG de Heroicons se use en el Menú_De_Inicio o en la
   Pantalla_Instrucciones, THE Sistema SHALL insertarlo de forma
   inline dentro del HTML de la pantalla correspondiente.

### Requirement 14: Corrección de superposición de audio al alternar la música

**User Story:** Como jugador, quiero que al encender o apagar la
música de fondo repetidamente no escuche audio superpuesto o
duplicado, para que la música siempre suene limpia sin importar
cuántas veces alterne el Botón_Música o el control de música del
Dropdown_De_Configuración.

#### Acceptance Criteria

1. WHEN el jugador enciende la música de fondo mientras ya está
   sonando, THE Sistema SHALL NOT iniciar una segunda reproducción
   superpuesta de la música de fondo.
2. WHEN el jugador apaga la música de fondo mientras ya está en pausa,
   THE Sistema SHALL NOT ejecutar una pausa redundante sobre la
   música de fondo.
3. WHILE el jugador alterna la música de fondo repetida y rápidamente
   entre encendido y apagado, THE Sistema SHALL NOT producir audio
   superpuesto o duplicado.
4. THE Sistema SHALL implementar los Acceptance Criteria 14.1, 14.2 y
   14.3 mediante una modificación acotada de `setMusicaActiva` dentro
   de `logica/audio.js`, que verifique el estado `musicaFondo.paused`
   antes de invocar `.play()` o `.pause()`. Esta es la única
   modificación autorizada sobre `logica/audio.js` en todo el alcance
   de esta spec: la firma pública de sus funciones exportadas y todo
   su comportamiento restante SHALL permanecer sin cambios.
