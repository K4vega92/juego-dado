/**
 * logica/partida.js
 *
 * Funciones puras relacionadas con el estado de una partida de DAZAR
 * (tableros, turnos y condición de victoria). El uso de `Math.random`
 * está aislado en `crearEstadoInicial` (para elegir al azar quién
 * empieza) de modo que el resto de funciones de este archivo sean
 * puras y fáciles de verificar de forma aislada: reciben un
 * `EstadoPartida` y devuelven siempre un nuevo objeto de estado, sin
 * mutar el que reciben ni sus arrays/objetos anidados.
 *
 * No hay referencias al DOM en este archivo.
 *
 * Forma del objeto `EstadoPartida`:
 * {
 *   jugadores: [
 *     { tachados: [false, false, false, false, false, false], lanzamientos: 0 },
 *     { tachados: [false, false, false, false, false, false], lanzamientos: 0 },
 *   ],
 *   jugadorActivo: 0, // 0 o 1
 *   valorResultante: null, // null o 1-6
 *   animacionEnCurso: false,
 *   esperandoTachado: false, // true solo cuando hay un valorResultante nuevo sin tachar aún
 *   partidaTerminada: false,
 *   ganador: null, // null, 0 o 1
 * }
 *
 * Nota: `tachados` se indexa como `tachados[numero - 1]`.
 */

/**
 * Crea el estado inicial de una partida nueva: ambos jugadores sin
 * números tachados y con 0 lanzamientos, y un `jugadorActivo`
 * elegido al azar (0 o 1).
 *
 * @returns {object} EstadoPartida
 */
export function crearEstadoInicial() {
  return {
    jugadores: [
      { tachados: [false, false, false, false, false, false], lanzamientos: 0 },
      { tachados: [false, false, false, false, false, false], lanzamientos: 0 },
    ],
    jugadorActivo: Math.random() < 0.5 ? 0 : 1,
    valorResultante: null,
    animacionEnCurso: false,
    esperandoTachado: false,
    partidaTerminada: false,
    ganador: null,
  };
}

/**
 * Función PURA. Intenta iniciar una nueva tirada.
 *
 * No-op (devuelve el mismo estado recibido) si ya hay una animación
 * en curso, si se está esperando un Intento_De_Tachado, o si la
 * partida ya terminó. En caso contrario, devuelve un nuevo estado
 * con `animacionEnCurso = true`.
 *
 * @param {object} estado - EstadoPartida.
 * @returns {object} EstadoPartida
 */
export function iniciarTirada(estado) {
  if (estado.animacionEnCurso || estado.esperandoTachado || estado.partidaTerminada) {
    return estado;
  }

  return { ...estado, animacionEnCurso: true };
}

/**
 * Función PURA. Se llama cuando la Animación_De_Tirada termina y ya
 * se conoce el `valor` sorteado.
 *
 * No-op (devuelve el mismo estado recibido) si `animacionEnCurso` ya
 * era `false` o si la partida ya terminó. En caso contrario, devuelve
 * un nuevo estado con:
 * - `valorResultante` actualizado al `valor` recibido.
 * - El contador `lanzamientos` del jugador activo incrementado en 1.
 * - `animacionEnCurso = false`.
 * - Si `valor` ya era un Número_Tachado del jugador activo: el turno
 *   termina (`jugadorActivo` pasa al otro jugador, `esperandoTachado`
 *   permanece `false`).
 * - Si `valor` no era un Número_Tachado del jugador activo:
 *   `esperandoTachado = true` y `jugadorActivo` no cambia.
 *
 * @param {object} estado - EstadoPartida.
 * @param {number} valor - Valor_Resultante del dado (1-6).
 * @returns {object} EstadoPartida
 */
export function registrarResultado(estado, valor) {
  if (!estado.animacionEnCurso || estado.partidaTerminada) {
    return estado;
  }

  const jugadorActivo = estado.jugadorActivo;
  const jugadores = estado.jugadores.map((jugador, indice) => {
    if (indice !== jugadorActivo) {
      return jugador;
    }

    return { ...jugador, lanzamientos: jugador.lanzamientos + 1 };
  });

  const numeroYaTachado = estado.jugadores[jugadorActivo].tachados[valor - 1];

  return {
    ...estado,
    jugadores,
    valorResultante: valor,
    animacionEnCurso: false,
    esperandoTachado: numeroYaTachado ? false : true,
    jugadorActivo: numeroYaTachado ? 1 - jugadorActivo : jugadorActivo,
  };
}

/**
 * Función PURA. Procesa un Intento_De_Tachado del jugador activo
 * sobre `numero`.
 *
 * Ignorado (no-op) si `esperandoTachado` es `false` o la partida ya
 * terminó: devuelve `{ estado, aceptado: false }` sin modificar nada.
 *
 * Si `numero` no coincide con `valorResultante`: no muta el tablero y
 * devuelve `{ estado, aceptado: false, valorCorrecto: estado.valorResultante }`.
 *
 * Si `numero` coincide con `valorResultante` (y por la invariante de
 * diseño de `esperandoTachado`, ese número nunca está ya tachado en
 * este punto): lo marca como Número_Tachado en una copia del jugador
 * activo, pone `esperandoTachado = false` y, si el tablero del
 * jugador activo queda completo, marca `partidaTerminada = true` y
 * `ganador` con el índice del jugador activo. Devuelve
 * `{ estado: nuevoEstado, aceptado: true }`.
 *
 * @param {object} estado - EstadoPartida.
 * @param {number} numero - Número (1-6) sobre el que se intenta tachar.
 * @returns {{ estado: object, aceptado: boolean, valorCorrecto?: number }}
 */
export function intentarTachar(estado, numero) {
  if (!estado.esperandoTachado || estado.partidaTerminada) {
    return { estado, aceptado: false };
  }

  if (numero !== estado.valorResultante) {
    return { estado, aceptado: false, valorCorrecto: estado.valorResultante };
  }

  const jugadorActivo = estado.jugadorActivo;
  const jugadorAnterior = estado.jugadores[jugadorActivo];
  const tachados = jugadorAnterior.tachados.map((valor, indice) =>
    indice === numero - 1 ? true : valor
  );
  const tableroCompleto = tachados.every((tachado) => tachado === true);

  const jugadores = estado.jugadores.map((jugador, indice) =>
    indice === jugadorActivo ? { ...jugador, tachados } : jugador
  );

  const nuevoEstado = {
    ...estado,
    jugadores,
    esperandoTachado: false,
    partidaTerminada: tableroCompleto ? true : estado.partidaTerminada,
    ganador: tableroCompleto ? jugadorActivo : estado.ganador,
  };

  return { estado: nuevoEstado, aceptado: true };
}

/**
 * Devuelve un estado inicial canónico, equivalente a
 * `crearEstadoInicial()`, garantizando que los contadores de
 * lanzamientos de ambos jugadores vuelvan a 0.
 *
 * @returns {object} EstadoPartida
 */
export function reiniciarPartida() {
  return crearEstadoInicial();
}
