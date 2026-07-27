# Requirements Document

## Introduction

Esta spec cubre la pantalla del modo "Jugar con un amigo" de DAZAR: dos
jugadores locales (mismo dispositivo) se turnan para lanzar un dado 3D
y tachar números en sus respectivos tableros, siguiendo las reglas del
juego DAZAR ("Solo el azar decide"). La pantalla reutiliza el módulo
`dice-faces.js` ya construido y adapta el cubo 3D y la lógica de
tirada validados en el prototipo `dado-3d.html`, corrigiendo el
timing de la animación para que la revelación del resultado esté
sincronizada con el giro del cubo. No hay persistencia: el estado del
juego se reinicia al recargar la página.

## Glossary

- **Pantalla_Jugar_Con_Amigo**: Módulo de pantalla (dentro de `screens/`)
  que implementa el modo de juego de 2 jugadores locales.
- **Sistema**: La Pantalla_Jugar_Con_Amigo en ejecución en el navegador.
- **Cubo_Del_Dado**: El elemento visual 3D (`.scene`/`.cube`/`.face`)
  que representa el dado y gira para mostrar un resultado.
- **Animación_De_Tirada**: La secuencia visual que ocurre desde que se
  presiona "Tirar el dado" hasta que el Cubo_Del_Dado termina de girar
  y se revela el número resultante. Duración máxima: 2000 milisegundos.
- **Valor_Resultante**: El número entero entre 1 y 6, elegido al azar,
  que produce cada lanzamiento del dado.
- **Tablero_Jugador**: Panel que muestra los números del 1 al 6 para
  un jugador. Cada jugador tiene exactamente un Tablero_Jugador.
- **Etiqueta_Jugador**: Texto fijo mostrado en la parte superior de
  cada Tablero_Jugador (`#etiqueta-jugador-0` con el texto "Jugador 1"
  para el Tablero_Jugador con atributo `data-jugador="0"`,
  `#etiqueta-jugador-1` con el texto "Jugador 2" para el que tiene
  `data-jugador="1"`), cuyo color indica si dicho Tablero_Jugador
  pertenece al Jugador_Activo o al Jugador_Inactivo.
- **Número_Tachado**: Un número (1-6) de un Tablero_Jugador que ya fue
  marcado como tachado durante la partida.
- **Jugador_Activo**: El jugador al que le corresponde lanzar el dado
  en el turno actual.
- **Jugador_Inactivo**: El jugador que no es el Jugador_Activo en el
  turno actual.
- **Turno**: Secuencia de uno o más lanzamientos consecutivos del
  Jugador_Activo, que finaliza cuando sale un Valor_Resultante que ya
  es un Número_Tachado en su Tablero_Jugador.
- **Partida**: El juego completo, desde el primer lanzamiento hasta
  que un jugador gana.
- **Botón_Tirar**: El control con el que el Jugador_Activo inicia un
  lanzamiento del dado.
- **Intento_De_Tachado**: la acción del Jugador_Activo de tocar/dar
  clic en un número de su propio Tablero_Jugador, después de que se
  revela el Valor_Resultante.

## Requirements

### Requirement 1: Pantalla del modo "Jugar con un amigo"

**User Story:** Como jugador, quiero una pantalla dedicada al modo de
2 jugadores locales, para poder jugar una partida completa de DAZAR
contra un amigo en el mismo dispositivo.

#### Acceptance Criteria

1. WHEN se carga la Pantalla_Jugar_Con_Amigo, THE Sistema SHALL mostrar
   el Cubo_Del_Dado, el Botón_Tirar y los dos Tablero_Jugador, cada
   uno con los números del 1 al 6 sin ningún Número_Tachado.
2. WHEN se carga la Pantalla_Jugar_Con_Amigo, THE Sistema SHALL elegir
   de forma aleatoria a uno de los dos jugadores y asignarle el rol de
   Jugador_Activo como estado inicial de la Partida.
3. THE Pantalla_Jugar_Con_Amigo SHALL implementarse como JavaScript
   puro, sin frameworks, dentro del directorio `screens/`.
4. WHERE el dispositivo es de tamaño móvil o de escritorio, THE
   Pantalla_Jugar_Con_Amigo SHALL adaptar la disposición de sus
   elementos para permanecer completamente visible y usable sin
   scroll horizontal.

### Requirement 2: Integración del dado 3D con mensaje de estado

**User Story:** Como jugador, quiero ver el dado girar en 3D y saber
cuándo terminó de decidirse el resultado, para poder confiar en que
el número mostrado es el resultado real de la tirada.

#### Acceptance Criteria

1. THE Sistema SHALL reutilizar el módulo `dice-faces.js` para dibujar
   las 6 caras del Cubo_Del_Dado, sin modificar dicho módulo.
2. WHEN el Jugador_Activo presiona el Botón_Tirar, THE Sistema SHALL
   iniciar la Animación_De_Tirada y mostrar el mensaje "Un giro lo
   cambia todo…" durante toda la duración de la Animación_De_Tirada.
3. WHILE la Animación_De_Tirada está en curso, THE Sistema SHALL
   ocultar o evitar mostrar el Valor_Resultante.
4. WHEN la Animación_De_Tirada termina, THE Sistema SHALL mostrar el
   mensaje "Cara al frente: (número)" sustituyendo "(número)" por el
   Valor_Resultante.
5. IF el Jugador_Activo presiona el Botón_Tirar mientras la
   Animación_De_Tirada está en curso, THEN THE Sistema SHALL ignorar
   esa interacción hasta que la Animación_De_Tirada en curso termine.

### Requirement 3: Timing corregido de la animación del cubo

**User Story:** Como jugador, quiero que el giro del dado y la
revelación del número ocurran de forma sincronizada y predecible,
para que la experiencia se sienta consistente en cada tirada.

#### Acceptance Criteria

1. THE Animación_De_Tirada SHALL tener una duración total, desde que
   se presiona el Botón_Tirar hasta que se revela el Valor_Resultante,
   menor o igual a 2000 milisegundos.
2. THE Sistema SHALL extraer la estructura HTML (`.scene`, `.cube`,
   `.face`) y las posiciones CSS `rotateX`/`rotateY` por cara desde
   `dado-3d.html` hacia la Pantalla_Jugar_Con_Amigo, ajustando la
   duración de la transición del Cubo_Del_Dado para cumplir el límite
   de 2000 milisegundos definido en el Requirement 3.1.
3. FOR ALL lanzamientos del dado, THE Sistema SHALL rotar el
   Cubo_Del_Dado hasta una orientación final en la que la cara
   correspondiente al Valor_Resultante quede orientada hacia el
   frente de la escena.
4. WHEN la transición CSS del Cubo_Del_Dado finaliza, THE Sistema
   SHALL considerar terminada la Animación_De_Tirada y proceder según
   el Requirement 2.4.

### Requirement 4: Tableros de jugadores

**User Story:** Como jugador, quiero ver mi tablero y el de mi
oponente, y saber en todo momento de quién es el turno, para seguir
el progreso de la partida y evitar jugar fuera de turno.

#### Acceptance Criteria

1. WHILE no se ha revelado un Valor_Resultante para el turno actual,
   THE Sistema SHALL ignorar cualquier Intento_De_Tachado.
2. WHEN el Jugador_Activo realiza un Intento_De_Tachado sobre un
   número igual al Valor_Resultante, y dicho número no es ya un
   Número_Tachado en su Tablero_Jugador, THE Sistema SHALL marcarlo
   como Número_Tachado.
3. IF el Jugador_Activo realiza un Intento_De_Tachado sobre un número
   distinto al Valor_Resultante, THEN THE Sistema SHALL rechazar el
   intento (sin tachar nada) y mostrar un mensaje de error no
   bloqueante, cercano al Tablero_Jugador, indicando cuál fue el
   Valor_Resultante correcto. El mensaje SHALL desaparecer
   automáticamente después de un breve periodo, sin impedir que el
   jugador siga intentando tachar el número correcto.
4. THE Sistema SHALL indicar visualmente, en todo momento de la
   Partida, cuál de los dos Tablero_Jugador pertenece al Jugador_Activo.
5. WHILE un jugador es el Jugador_Inactivo, THE Sistema SHALL
   deshabilitar su Tablero_Jugador de forma que no acepte interacción.
6. WHILE la Animación_De_Tirada está en curso, THE Sistema SHALL
   deshabilitar ambos Tablero_Jugador de forma que ninguno acepte
   interacción.
7. THE Tablero_Jugador SHALL mostrar siempre los números del 1 al 6,
   distinguiendo visualmente los que son Número_Tachado de los que no.
8. THE Sistema SHALL mostrar, en la parte superior de cada
   Tablero_Jugador, una Etiqueta_Jugador (`#etiqueta-jugador-0` para
   el Tablero_Jugador con `data-jugador="0"`, `#etiqueta-jugador-1`
   para el que tiene `data-jugador="1"`) con el texto fijo "Jugador 1"
   o "Jugador 2" respectivamente, visible durante toda la Partida sin
   excepción de estado (incluyendo animación en curso y partida
   terminada).
9. THE Sistema SHALL aplicar a la Etiqueta_Jugador del Tablero_Jugador
   que pertenece al Jugador_Activo la clase Tailwind `text-blue-500`
   (el mismo tono que el `ring-blue-500` del resaltado definido en el
   Requirement 4.4), y a la Etiqueta_Jugador del Tablero_Jugador que
   pertenece al Jugador_Inactivo la clase Tailwind `text-gray-500`.
10. WHEN cambia el Jugador_Activo, THE Sistema SHALL actualizar las
    clases de color de ambas Etiqueta_Jugador de forma que, en
    cualquier render observable de la pantalla, el color de cada
    Etiqueta_Jugador sea siempre consistente con el resaltado
    `ring-2 ring-blue-500` del Tablero_Jugador correspondiente (nunca
    debe existir un estado renderizado donde el color de una
    Etiqueta_Jugador no coincida con si su Tablero_Jugador está o no
    resaltado como activo).
11. THE `#mensaje-estado` SHALL no contener en ningún momento un
    texto que identifique explícitamente al Jugador_Activo o al
    Jugador_Inactivo (por ejemplo "Jugador 1" o "es tu turno"), dado
    que esa identificación la cubre exclusivamente la Etiqueta_Jugador
    definida en los Requirements 4.8-4.10.

### Requirement 5: Lógica de turnos

**User Story:** Como jugador, quiero que el turno pase automáticamente
a mi oponente cuando saque un número repetido, para que la partida
siga las reglas de DAZAR sin intervención manual.

#### Acceptance Criteria

1. WHEN el Valor_Resultante de un lanzamiento ya es un Número_Tachado
   en el Tablero_Jugador del Jugador_Activo, THE Sistema SHALL
   finalizar el Turno del Jugador_Activo y asignar el rol de
   Jugador_Activo al otro jugador.
2. WHEN el Valor_Resultante de un lanzamiento no es un Número_Tachado
   en el Tablero_Jugador del Jugador_Activo, THE Sistema SHALL
   mantener el rol de Jugador_Activo en el mismo jugador, permitiendo
   un nuevo lanzamiento mediante el Botón_Tirar.
3. WHILE ningún jugador ha completado su Tablero_Jugador, THE Sistema
   SHALL permitir que el Turno continúe alternando entre los dos
   jugadores según los Requirement 5.1 y 5.2.

### Requirement 6: Condición de victoria

**User Story:** Como jugador, quiero que se me indique claramente
cuando gano o pierde la partida, para saber cuándo terminó el juego.

#### Acceptance Criteria

1. WHEN todos los números del Tablero_Jugador de un jugador quedan
   marcados como Número_Tachado, THE Sistema SHALL declarar a ese
   jugador como ganador de la Partida.
2. WHEN el Sistema declara un ganador, THE Sistema SHALL mostrar de
   forma visible cuál jugador ganó la Partida.
3. WHEN el Sistema declara un ganador, THE Sistema SHALL deshabilitar
   el Botón_Tirar y ambos Tablero_Jugador para el resto de la Partida.
4. WHEN el Sistema declara un ganador, THE Sistema SHALL mostrar,
   durante 4 segundos, un mensaje emergente sobre el Tablero_Jugador
   del ganador con el texto "GANASTE" en verde, y simultáneamente un
   mensaje emergente sobre el Tablero_Jugador del perdedor con el
   texto "PERDISTE" en rojo.
5. WHEN los mensajes emergentes del Requirement 6.4 terminan su
   duración de 4 segundos, THE Sistema SHALL mostrar el modal de
   resumen definido en el Requirement 8.

### Requirement 7: Estilos con Tailwind CSS

**User Story:** Como desarrollador, quiero que los estilos de la
pantalla sigan el stack técnico del proyecto, para mantener
consistencia con el resto de DAZAR y facilitar el mantenimiento.

#### Acceptance Criteria

1. THE Pantalla_Jugar_Con_Amigo SHALL utilizar clases de Tailwind CSS
   para todos los estilos visuales que no sean transformaciones 3D
   del Cubo_Del_Dado.
2. WHERE una transformación 3D del Cubo_Del_Dado (perspectiva,
   `transform-style`, `rotateX`/`rotateY` por cara, o la transición de
   giro) no pueda expresarse con clases de Tailwind, THE Sistema
   SHALL definir esas reglas en una hoja o bloque de CSS dedicado.
3. THE Sistema SHALL incluir comentarios en el CSS dedicado del
   Cubo_Del_Dado que documenten qué regla corresponde a cada cara y
   por qué no se pudo expresar con Tailwind.

### Requirement 8: Resumen de partida

**User Story:** Como jugador, quiero ver un resumen al terminar la
partida con estadísticas simples y la opción de jugar de nuevo, para
saber cómo se jugó la partida y empezar otra fácilmente.

#### Acceptance Criteria

1. THE Sistema SHALL contar, durante toda la Partida, el número de
   lanzamientos del dado realizados por cada jugador.
2. WHEN transcurren los 4 segundos del Requirement 6.4, THE Sistema
   SHALL mostrar un modal de resumen que distinga visualmente (por
   ejemplo con color verde) las estadísticas del jugador ganador de las
   del jugador perdedor (por ejemplo con color rojo), sin depender de
   que el jugador identifique cuál era 'Jugador 1' o 'Jugador 2'.
3. EL modal de resumen SHALL incluir un botón "Jugar otra vez" que
   reinicia el estado completo de la Partida (tableros, turno,
   contador de lanzamientos) sin recargar la página.
4. EL modal de resumen SHALL incluir un botón "Salir al menú" (su
   comportamiento de navegación se definirá en una spec posterior;
   por ahora basta con que exista el botón y dispare un evento o
   callback identificable).
5. Las estadísticas del Requirement 8.1 SHALL reiniciarse a 0 al
   presionar "Jugar otra vez", y SHALL perderse por completo al
   recargar la página, consistente con la ausencia de persistencia
   del proyecto.
