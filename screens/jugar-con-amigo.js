/**
 * screens/jugar-con-amigo.js
 *
 * Pantalla del modo "Jugar con un amigo" (2 jugadores locales) de
 * DAZAR. JS puro, sin frameworks, siguiendo `structure.md`.
 *
 * La Tarea 4.1 implementó `inyectarEstilosCubo()`: el CSS dedicado
 * del cubo 3D, extraído y adaptado desde `dado-3d.html` (Requirement
 * 7.2/7.3, sección "Extracción del cubo 3D" de `design.md`).
 *
 * La Tarea 5.1 agrega `montarPantallaJugarConAmigo(contenedor,
 * opciones)` y el render inicial: construye el HTML de la pantalla
 * (mensaje de estado, cubo del dado dibujado con `dice-faces.js`,
 * Botón_Tirar y ambos Tablero_Jugador) a partir de
 * `crearEstadoInicial()`, y la función privada `renderPantalla(estado)`
 * que distingue visualmente los Número_Tachado y resalta el tablero
 * del Jugador_Activo (Requirements 1.1, 1.2, 1.3, 2.1, 4.4, 4.7).
 *
 * La Tarea 5.2 agrega `animarCubo(valor, onTerminar)`: la corrección
 * de timing del giro del cubo (rotación calculada con
 * `calcularRotacionFinal`, mensaje "Un giro lo cambia todo…" durante
 * el giro, y revelación "Cara al frente: N" solo cuando termina la
 * transición CSS o el `setTimeout` de respaldo, lo que ocurra primero)
 * (Requirements 2.2, 2.3, 2.4, 3.1, 3.4).
 *
 * La Tarea 5.3 agrega el wiring de clic del Botón_Tirar:
 * `manejarClicTirar()` (función anidada dentro de
 * `montarPantallaJugarConAmigo`, para poder cerrar sobre la variable
 * local `estado`) llama a `iniciarTirada(estado)` (no-op puro si no
 * procede, Requirement 2.5), y si procede, re-renderiza de inmediato
 * para deshabilitar el Botón_Tirar (Requirement 5.2), obtiene
 * `tirarDado()`, inicia `animarCubo`, y al terminar llama a
 * `registrarResultado` y vuelve a renderizar (Requirement 5.3).
 *
 * La Tarea 5.4 agrega el wiring de clic en los números de ambos
 * tableros: `manejarClicNumero(jugadorIdx, numero)` (función anidada,
 * mismo patrón que `manejarClicTirar`) ignora el clic si no
 * corresponde al Jugador_Activo, si todavía no hay un
 * Valor_Resultante esperando tachado, o si hay una animación en
 * curso; en caso contrario llama a `intentarTachar(estado, numero)`
 * y, si el intento es incorrecto, muestra un mensaje `role="status"`
 * no bloqueante cerca del tablero con el valor correcto, ocultándolo
 * solo con su propio `setTimeout` (Requirements 4.1, 4.2, 4.3).
 *
 * La Tarea 5.5 agrega el bloqueo de interacciones por estado sobre
 * ambos `.tablero`: `renderPantalla(estado)` calcula, por cada
 * tablero, un `deshabilitado = jugadorIdx !== estado.jugadorActivo ||
 * estado.animacionEnCurso || estado.partidaTerminada`, y lo aplica
 * tanto visualmente (`aria-disabled`, estilos de opacidad/pointer)
 * como funcionalmente (`disabled` nativo en cada botón `.numero` del
 * tablero), como defensa adicional a la comprobación que ya hacía
 * `manejarClicNumero` (Requirements 4.5, 4.6, 6.3).
 *
 * La Tarea 5.6 agrega la declaración de ganador (Requirements 6.1,
 * 6.2, 6.4, 6.5, 8.2, 8.3, 8.4, 8.5): cuando `manejarClicNumero`
 * detecta, tras un Intento_De_Tachado aceptado, que
 * `estado.partidaTerminada` quedó en `true`, llama a
 * `mostrarMensajesResultado(estado)`, que muestra "GANASTE" (verde)
 * sobre el `.tablero` ganador y "PERDISTE" (rojo) sobre el perdedor
 * durante 4000ms y luego abre `#modal-resumen` (poblado por
 * `mostrarModalResumen(estado)` con las estadísticas de lanzamientos
 * de ambos jugadores, distinguidas por color sin nombrar "Jugador
 * 1"/"Jugador 2"). Los botones del modal se manejan por delegación de
 * eventos con `manejarJugarOtraVez()` (reinicia la partida, oculta el
 * modal y vuelve a renderizar sin recargar la página) y
 * `manejarSalirAlMenu()` (invoca `opciones.onSalirAlMenu` si fue
 * provisto).
 */

import { renderDiceFace } from '../dice-faces.js';
import {
  crearEstadoInicial,
  iniciarTirada,
  intentarTachar,
  registrarResultado,
  reiniciarPartida,
} from '../logica/partida.js';
import { calcularRotacionFinal, generarVueltasAleatorias, tirarDado } from '../logica/dado.js';
import {
  crearDropdownConfiguracion,
  inicializarDropdownConfiguracion,
} from '../dropdown-configuracion.js';
import {
  getSonidoActivo,
  setSonidoActivo,
  getMusicaActiva,
  setMusicaActiva,
  reproducirSonido,
} from '../logica/audio.js';

/**
 * Inserta en `document.head` un `<style id="estilos-cubo-dado">` con
 * las reglas CSS del Cubo_Del_Dado que no pueden expresarse con
 * clases de Tailwind (Requirement 7.2): `perspective`,
 * `transform-style: preserve-3d`, y la posición 3D
 * (`rotateX`/`rotateY`/`translateZ`) de cada una de las 6 caras.
 *
 * Es idempotente: si el `<style>` ya existe (por ejemplo porque
 * `main.js` remontó la pantalla), la función retorna de inmediato
 * sin insertar un segundo tag ni duplicar reglas.
 *
 * Por qué estas reglas no se pueden expresar con utilidades de
 * Tailwind (Requirement 7.3):
 * - `perspective`: Tailwind no expone ninguna utilidad para esta
 *   propiedad CSS.
 * - `transform-style: preserve-3d`: tampoco tiene utilidad propia, y
 *   es indispensable para que las 6 caras conserven su posición
 *   relativa en el espacio 3D en vez de aplastarse en el plano.
 * - `rotateX`/`rotateY`/`translateZ` por cara: requieren valores
 *   numéricos exactos (grados y `calc()` sobre una variable propia)
 *   que no forman parte del set de utilidades de transform de
 *   Tailwind. Se podrían generar como clases arbitrarias
 *   (`rotate-x-[90deg]`, etc.), pero eso es frágil ante el purgado de
 *   clases dinámicas de Tailwind y esparciría la matemática 3D del
 *   dado entre el HTML y el CSS en vez de mantenerla en un solo
 *   lugar (este bloque). Por eso vive aquí, en un `<style>` dedicado.
 */
export function inyectarEstilosCubo() {
  if (document.getElementById('estilos-cubo-dado')) {
    return;
  }

  const estilos = document.createElement('style');
  estilos.id = 'estilos-cubo-dado';
  estilos.textContent = `
/* ===== TAMAÑO DEL DADO ===== */
/* --size-dado controla el tamaño del cubo y de cada cara. Si se
   cambia este valor, translateZ (más abajo) se ajusta solo porque
   depende de --size-dado con calc(), así que solo hay que tocar este
   único lugar. */
:root {
  --size-dado: 150px;
}

/* Perspectiva de la escena 3D: Tailwind no expone perspective. */
.scene {
  perspective: 800px;
}

/* preserve-3d no tiene utilidad de Tailwind y es indispensable para
   que las 6 caras mantengan su posición relativa en 3D en vez de
   aplastarse sobre el plano. */
.cube {
  width: var(--size-dado);
  height: var(--size-dado);
  position: relative;
  transform-style: preserve-3d;
  /* Duración calibrada a 1.1s para que, sumada al margen de
     seguridad del setTimeout de respaldo que se agrega en la Tarea
     5.2 (~200ms), la Animación_De_Tirada completa (clic -> revelación)
     nunca exceda los 2000ms exigidos por el Requirement 3.1. */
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

/* El SVG que inyecta dice-faces.js debe llenar toda la cara. */
.face svg {
  width: 100%;
  height: 100%;
  display: block;
}

/* ===== POSICIÓN DE CADA CARA EN EL CUBO ===== */
/* rotateX/rotateY + translateZ no son expresables como utilidades de
   Tailwind (ver comentario de la función). Cada regla indica a qué
   cara del dado (1-6) corresponde. Mismos valores que dado-3d.html. */
.face[data-n="1"] { transform: rotateY(0deg)    translateZ(calc(var(--size-dado) / 2)); } /* cara 1: frente */
.face[data-n="4"] { transform: rotateY(180deg)  translateZ(calc(var(--size-dado) / 2)); } /* cara 4: atrás */
.face[data-n="3"] { transform: rotateY(90deg)   translateZ(calc(var(--size-dado) / 2)); } /* cara 3: derecha */
.face[data-n="5"] { transform: rotateY(-90deg)  translateZ(calc(var(--size-dado) / 2)); } /* cara 5: izquierda */
.face[data-n="6"] { transform: rotateX(90deg)   translateZ(calc(var(--size-dado) / 2)); } /* cara 6: arriba */
.face[data-n="2"] { transform: rotateX(-90deg)  translateZ(calc(var(--size-dado) / 2)); } /* cara 2: abajo */
`;

  document.head.appendChild(estilos);
}

/**
 * Genera el HTML de un Tablero_Jugador (números 1-6). El contenido
 * de cada celda (tachado o no, tablero activo o no) lo termina de
 * aplicar `renderPantalla(estado)`; aquí solo se define la
 * estructura estática con `data-numero` para poder ubicarlas después.
 *
 * @param {number} jugadorIdx - 0 o 1.
 * @returns {string} markup del `.tablero`.
 */
function crearMarkupTablero(jugadorIdx) {
  const celdas = [1, 2, 3, 4, 5, 6]
    .map(
      (numero) =>
        `<button type="button" class="numero rounded-md border py-2 text-lg font-semibold disabled:opacity-40 disabled:cursor-not-allowed" data-numero="${numero}">${numero}</button>`
    )
    .join('');

  return `
    <div class="tablero relative grid grid-cols-3 gap-2 p-4 rounded-xl border w-full max-w-xs" data-jugador="${jugadorIdx}">
      <p
        id="mensaje-error-${jugadorIdx}"
        role="status"
        class="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-red-100 px-2 py-1 text-xs font-medium text-red-700 empty:hidden"
      ></p>
      <p
        id="mensaje-resultado-${jugadorIdx}"
        role="status"
        class="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap text-xl font-bold empty:hidden"
      ></p>
      <p
        id="etiqueta-jugador-${jugadorIdx}"
        class="col-span-3 text-sm font-semibold text-center mb-1"
      >Jugador ${jugadorIdx + 1}</p>
      ${celdas}
    </div>
  `;
}

/**
 * Construye el HTML completo de la pantalla (Requirement 1.1, 1.2,
 * 2.1) y lo inserta dentro de `contenedor`. La estructura sigue la
 * sección "Estructura del DOM" de `design.md`: `#mensaje-estado`,
 * `.scene > .cube#cubo-dado > .face` (x6), `#btn-tirar`, `.tableros`
 * con ambos `.tablero`, y `#modal-resumen` oculto.
 *
 * Después de insertar el HTML, dibuja las 6 caras del dado con
 * `renderDiceFace` de `dice-faces.js` (sin modificar ese módulo),
 * igual que en el prototipo `dado-3d.html`.
 *
 * @param {HTMLElement} contenedor
 */
function construirDOM(contenedor) {
  const caras = [1, 2, 3, 4, 5, 6]
    .map((n) => `<div class="face" data-n="${n}"></div>`)
    .join('');

  contenedor.innerHTML = `
    <section class="flex min-h-screen flex-col items-center justify-center gap-4 p-4 md:gap-6 md:p-8">
      <p id="mensaje-estado" class="text-center text-lg font-medium" role="status"></p>
      <div class="tableros flex flex-col md:flex-row md:items-start md:justify-center gap-6 w-full max-w-4xl">
        ${crearMarkupTablero(0)}
        <div class="scene flex justify-center w-full order-first md:order-none md:w-auto">
          <div class="cube" id="cubo-dado">
            ${caras}
          </div>
        </div>
        ${crearMarkupTablero(1)}
      </div>
      <button
        type="button"
        id="btn-tirar"
        class="px-6 py-3 rounded-lg bg-blue-600 text-white disabled:opacity-40 disabled:cursor-not-allowed"
      >Tirar el dado</button>
      <div
        id="modal-resumen"
        hidden
        class="fixed inset-0 flex items-center justify-center bg-black/50"
      >
        <div class="bg-white rounded-xl p-6 w-full max-w-sm mx-4"></div>
      </div>
    </section>
    ${crearDropdownConfiguracion()}
  `;

  [1, 2, 3, 4, 5, 6].forEach((n) => {
    renderDiceFace(`.face[data-n="${n}"]`, n, '');
  });
}

/**
 * (Re)genera visualmente la pantalla a partir de `estado`
 * (Requirements 4.4, 4.5, 4.6, 4.7, 6.3):
 * - Cada número de cada `.tablero` distingue si es Número_Tachado
 *   (`line-through opacity-40 bg-gray-100`) o no.
 * - El `.tablero` del Jugador_Activo se resalta con
 *   `ring-2 ring-blue-500`; el del Jugador_Inactivo no. Este
 *   resaltado es independiente del deshabilitado: el tablero activo
 *   puede seguir mostrando el anillo mientras está deshabilitado por
 *   animación o por fin de partida (sección "Bloqueo de
 *   interacciones" de `design.md`).
 * - La Etiqueta_Jugador (`#etiqueta-jugador-0`/`#etiqueta-jugador-1`,
 *   texto fijo "Jugador 1"/"Jugador 2" agregado en
 *   `crearMarkupTablero`) se colorea en el mismo cálculo de
 *   `esActivo` que decide el `ring-2 ring-blue-500` del tablero:
 *   `text-blue-500` si es la del Jugador_Activo, `text-gray-500` en
 *   caso contrario, para que ambos indicadores queden siempre
 *   sincronizados en cada render (Requirements 4.8, 4.9, 4.10). No
 *   se ve afectada por `deshabilitado`: permanece visible aunque el
 *   `.tablero` completo quede con `opacity-60 pointer-events-none`
 *   (Requirement 4.8).
 * - Bloqueo de interacciones por estado (Tarea 5.5): cada `.tablero`
 *   calcula `deshabilitado = jugadorIdx !== estado.jugadorActivo ||
 *   estado.animacionEnCurso || estado.partidaTerminada` y lo aplica:
 *   - Visualmente: `opacity-60 pointer-events-none` en el `.tablero`
 *     y `aria-disabled` acorde.
 *   - Funcionalmente: el atributo nativo `disabled` en cada botón
 *     `.numero` del tablero, para que sean realmente inclicables (no
 *     solo por estilo), como defensa adicional a la comprobación que
 *     ya hace `manejarClicNumero` (Requirements 4.5 tablero inactivo,
 *     4.6 ambos tableros durante la animación, 6.3 ambos tableros de
 *     forma permanente al terminar la partida).
 * - `#mensaje-estado` muestra un texto acorde al estado actual (el
 *   texto de "Un giro lo cambia todo…"/"Cara al frente: N" se agrega
 *   en la Tarea 5.2, junto con `animarCubo`).
 * - `#btn-tirar` queda `disabled` si `estado.animacionEnCurso ||
 *   estado.esperandoTachado || estado.partidaTerminada` (sección
 *   "Bloqueo de interacciones" de `design.md`); como
 *   `partidaTerminada` nunca vuelve a `false` salvo por
 *   `reiniciarPartida()`, esto también cumple el deshabilitado
 *   permanente del Botón_Tirar del Requirement 6.3.
 *
 * @param {object} estado - EstadoPartida.
 */
function renderPantalla(estado) {
  const mensajeEl = document.getElementById('mensaje-estado');
  if (mensajeEl) {
    // El mensaje se deriva del estado en vez de forzar siempre un
    // texto fijo: si ya se reveló un Valor_Resultante (el giro más
    // reciente terminó), se mantiene "Cara al frente: N" hasta el
    // próximo giro (Requirement 2.4). Esto evita que este re-render
    // -llamado también justo después de que `animarCubo` revela el
    // resultado, para actualizar tableros/botón- sobrescriba ese
    // mensaje con el texto genérico de turno antes de que el usuario
    // llegue a verlo. Mientras la Animación_De_Tirada está en curso,
    // `animarCubo` ya puso "Un giro lo cambia todo…" inmediatamente
    // después de este render en el mismo flujo síncrono, así que no
    // hace falta duplicar esa lógica aquí.
    mensajeEl.textContent =
      estado.valorResultante !== null
        ? `Cara al frente: ${estado.valorResultante}`
        : '¡Es tu turno! Presiona "Tirar el dado" para comenzar.';
  }

  document.querySelectorAll('.tablero').forEach((tableroEl) => {
    const jugadorIdx = Number(tableroEl.dataset.jugador);
    const esActivo = jugadorIdx === estado.jugadorActivo;

    tableroEl.classList.toggle('ring-2', esActivo);
    tableroEl.classList.toggle('ring-blue-500', esActivo);

    const etiquetaEl = document.getElementById(`etiqueta-jugador-${jugadorIdx}`);
    if (etiquetaEl) {
      etiquetaEl.classList.toggle('text-blue-500', esActivo);
      etiquetaEl.classList.toggle('text-gray-500', !esActivo);
    }

    const deshabilitado =
      jugadorIdx !== estado.jugadorActivo || estado.animacionEnCurso || estado.partidaTerminada;

    tableroEl.classList.toggle('opacity-60', deshabilitado);
    tableroEl.classList.toggle('pointer-events-none', deshabilitado);
    tableroEl.setAttribute('aria-disabled', deshabilitado ? 'true' : 'false');

    const tachados = estado.jugadores[jugadorIdx].tachados;
    tableroEl.querySelectorAll('.numero').forEach((celdaEl) => {
      const numero = Number(celdaEl.dataset.numero);
      const tachado = tachados[numero - 1];

      celdaEl.classList.toggle('line-through', tachado);
      celdaEl.classList.toggle('opacity-40', tachado);
      celdaEl.classList.toggle('bg-gray-100', tachado);
      celdaEl.disabled = deshabilitado;
    });
  });

  const btnTirarEl = document.getElementById('btn-tirar');
  if (btnTirarEl) {
    btnTirarEl.disabled =
      estado.animacionEnCurso || estado.esperandoTachado || estado.partidaTerminada;
  }
}

/**
 * Anima el giro del Cubo_Del_Dado hasta dejar la cara `valor` al
 * frente, corrigiendo el bug de timing observado en `dado-3d.html`
 * (donde el resultado se mostraba de forma síncrona, antes de que el
 * cubo terminara de girar visualmente).
 *
 * Secuencia (sección "Corrección del timing" de `design.md`):
 * 1. Cambia `#mensaje-estado` a "Un giro lo cambia todo…" de
 *    inmediato (Requirement 2.2) y oculta el Valor_Resultante
 *    mientras el giro está en curso (Requirement 2.3).
 * 2. Calcula la rotación final con `generarVueltasAleatorias()` +
 *    `calcularRotacionFinal(valor, vueltasX, vueltasY)` (Requirement
 *    3.2, 3.3) y la aplica a `cube.style.transform`, garantizando
 *    que la cara `valor` quede orientada al frente (Requirement 3.3).
 * 3. Escucha `transitionend` en el cubo con `{ once: true }` y, en
 *    paralelo, arma un `setTimeout` de respaldo (1300ms: los 1100ms
 *    de la transición CSS definida en `inyectarEstilosCubo` + ~200ms
 *    de margen) para el caso en que el evento no llegue a disparar
 *    (por ejemplo con animaciones del sistema deshabilitadas). Una
 *    bandera `finalizado` asegura que `onTerminar` se llame una sola
 *    vez sin importar cuál de los dos dispare primero, cancelando el
 *    que no ganó la carrera (Requirement 3.4).
 * 4. Solo dentro de ese callback final se actualiza el mensaje a
 *    "Cara al frente: (número)" (Requirement 2.4) y se invoca
 *    `onTerminar(valor)`.
 *
 * El total (clic -> revelación) queda acotado por el `setTimeout` de
 * respaldo en 1300ms, muy por debajo del límite de 2000ms del
 * Requirement 3.1.
 *
 * @param {number} valor - Cara del dado (1-6) que debe quedar al frente.
 * @param {(valor: number) => void} onTerminar - Callback invocado una
 *   sola vez cuando termina la Animación_De_Tirada.
 */
function animarCubo(valor, onTerminar) {
  const cube = document.getElementById('cubo-dado');
  const mensajeEl = document.getElementById('mensaje-estado');

  if (mensajeEl) {
    mensajeEl.textContent = 'Un giro lo cambia todo…';
  }

  const { vueltasX, vueltasY } = generarVueltasAleatorias();
  const { x, y } = calcularRotacionFinal(valor, vueltasX, vueltasY);

  if (cube) {
    cube.style.transform = `rotateX(${x}deg) rotateY(${y}deg)`;
  }

  let finalizado = false;

  const finalizar = () => {
    if (finalizado) {
      return;
    }
    finalizado = true;

    clearTimeout(timeoutId);
    if (cube) {
      cube.removeEventListener('transitionend', finalizar);
    }

    if (mensajeEl) {
      mensajeEl.textContent = `Cara al frente: ${valor}`;
    }

    onTerminar(valor);
  };

  if (cube) {
    cube.addEventListener('transitionend', finalizar, { once: true });
  }

  // Respaldo: 1100ms de transición CSS (ver inyectarEstilosCubo) +
  // ~200ms de margen, para que la Animación_De_Tirada siempre
  // termine incluso si `transitionend` no llega a disparar.
  const timeoutId = setTimeout(finalizar, 1300);
}

/**
 * Muestra durante 4 segundos los mensajes emergentes "GANASTE"
 * (verde) sobre el `.tablero` del jugador ganador y "PERDISTE"
 * (rojo) sobre el `.tablero` del jugador perdedor (Requirement 6.4),
 * usando los `#mensaje-resultado-{jugadorIdx}` agregados en
 * `crearMarkupTablero`. Al terminar los 4000ms, limpia ambos mensajes
 * y llama a `onFinalizar()` (Requirement 6.5), que en
 * `montarPantallaJugarConAmigo` se usa para abrir el modal de
 * resumen.
 *
 * No depende de "Jugador 1"/"Jugador 2": solo usa `estado.ganador`
 * para decidir a qué `.tablero` le corresponde cada mensaje.
 *
 * @param {object} estado - EstadoPartida con `partidaTerminada` true.
 * @param {() => void} onFinalizar - Callback invocado cuando terminan
 *   los 4 segundos de mensajes.
 */
function mostrarMensajesResultado(estado, onFinalizar) {
  const ganadorIdx = estado.ganador;
  const perdedorIdx = 1 - ganadorIdx;

  const mensajeGanadorEl = document.getElementById(`mensaje-resultado-${ganadorIdx}`);
  const mensajePerdedorEl = document.getElementById(`mensaje-resultado-${perdedorIdx}`);

  if (mensajeGanadorEl) {
    mensajeGanadorEl.textContent = 'GANASTE';
    mensajeGanadorEl.classList.add('text-green-600');
  }

  if (mensajePerdedorEl) {
    mensajePerdedorEl.textContent = 'PERDISTE';
    mensajePerdedorEl.classList.add('text-red-600');
  }

  setTimeout(() => {
    if (mensajeGanadorEl) {
      mensajeGanadorEl.textContent = '';
      mensajeGanadorEl.classList.remove('text-green-600');
    }

    if (mensajePerdedorEl) {
      mensajePerdedorEl.textContent = '';
      mensajePerdedorEl.classList.remove('text-red-600');
    }

    onFinalizar();
  }, 4000);
}

/**
 * Puebla la tarjeta interna de `#modal-resumen` con las estadísticas
 * de lanzamientos de ambos jugadores, distinguiendo visualmente al
 * ganador (verde) del perdedor (rojo): esa distinción por color sigue
 * siendo la forma principal de diferenciarlos (Requirement 8.2). Junto
 * al rol ("Ganador"/"Perdedor") también se muestra la Etiqueta_Jugador
 * ("Jugador 1"/"Jugador 2") correspondiente, como información
 * adicional derivada de `ganadorIdx`/`perdedorIdx`, consistente con la
 * Etiqueta_Jugador ya usada en los tableros (Requirement 4.8). Además
 * agrega los botones "Jugar otra vez" (`#btn-jugar-otra-vez`,
 * Requirement 8.3) y "Salir al menú" (`#btn-salir-menu`, Requirement
 * 8.4), y muestra el modal quitándole el atributo `hidden`.
 *
 * El contenido se reconstruye cada vez que se llama (en vez de
 * armarse una sola vez en `construirDOM`) para no tener que
 * mantenerlo sincronizado con el estado entre partidas; los botones
 * se manejan por delegación de eventos en `montarPantallaJugarConAmigo`.
 *
 * @param {object} estado - EstadoPartida con `partidaTerminada` true.
 */
function mostrarModalResumen(estado) {
  const modalEl = document.getElementById('modal-resumen');
  if (!modalEl) {
    return;
  }

  const tarjetaEl = modalEl.querySelector('div');
  const ganadorIdx = estado.ganador;
  const perdedorIdx = 1 - ganadorIdx;
  const lanzamientosGanador = estado.jugadores[ganadorIdx].lanzamientos;
  const lanzamientosPerdedor = estado.jugadores[perdedorIdx].lanzamientos;

  if (tarjetaEl) {
    tarjetaEl.innerHTML = `
      <h2 class="text-xl font-bold text-center mb-4">Resumen de la partida</h2>
      <div class="flex flex-col gap-3 mb-6">
        <div class="rounded-lg border-2 border-green-600 bg-green-50 p-3">
          <p class="font-bold text-green-700">Ganador — Jugador ${ganadorIdx + 1}</p>
          <p class="text-sm text-green-700">Lanzamientos: ${lanzamientosGanador}</p>
        </div>
        <div class="rounded-lg border-2 border-red-600 bg-red-50 p-3">
          <p class="font-bold text-red-700">Perdedor — Jugador ${perdedorIdx + 1}</p>
          <p class="text-sm text-red-700">Lanzamientos: ${lanzamientosPerdedor}</p>
        </div>
      </div>
      <div class="flex flex-col gap-2">
        <button
          type="button"
          id="btn-jugar-otra-vez"
          class="px-4 py-2 rounded-lg bg-blue-600 text-white"
        >Jugar otra vez</button>
        <button
          type="button"
          id="btn-salir-menu"
          class="px-4 py-2 rounded-lg border border-gray-400 text-gray-700"
        >Salir al menú</button>
      </div>
    `;
  }

  modalEl.hidden = false;
}

/**
 * Monta la pantalla dentro de `contenedor`: inyecta el CSS dedicado
 * del cubo (idempotente), parte siempre de un `crearEstadoInicial()`
 * nuevo (Requirement 1.1, 1.2), construye el DOM, hace el primer
 * `renderPantalla(estado)` para que la pantalla refleje ese estado
 * inicial de inmediato, y conecta el clic del Botón_Tirar.
 *
 * El wiring de eventos para clic en número ya está agregado (Tarea
 * 5.4), el bloqueo de interacciones por estado (tablero inactivo,
 * animación en curso, partida terminada) ya está agregado (Tarea
 * 5.5), y la declaración de ganador junto con el wiring de jugar otra
 * vez/salir al menú ya está agregado (Tarea 5.6).
 *
 * @param {HTMLElement} contenedor
 * @param {{ onSalirAlMenu?: () => void }} [opciones]
 */
export function montarPantallaJugarConAmigo(contenedor, opciones = {}) {
  inyectarEstilosCubo();

  let estado = crearEstadoInicial();

  // Un id de setTimeout por jugador (índice 0/1), para poder
  // cancelar/reemplazar el mensaje de error pendiente de ese tablero
  // si el jugador vuelve a fallar antes de que el anterior se oculte
  // por sí solo.
  const timeoutsMensajeError = [null, null];

  construirDOM(contenedor);
  renderPantalla(estado);

  inicializarDropdownConfiguracion({
    getSonidoActivo,
    setSonidoActivo,
    getMusicaActiva,
    setMusicaActiva,
    onSalir: manejarSalirAlMenu,
  });

  // Tarea 5.3: sonido de clic del Dropdown_De_Configuración
  // (Requirement 10.1). Se acota a `#dropdown-config` y a
  // `#modal-confirmar-salir` (no a toda la pantalla), porque el
  // Requirement 10 no exige sonido de clic para los números del
  // tablero, "Tirar el dado" ni los botones del modal de resumen, que
  // ya tienen su propio comportamiento definido en specs anteriores.
  [document.getElementById('dropdown-config'), document.getElementById('modal-confirmar-salir')].forEach(
    (elementoEl) => {
      elementoEl?.addEventListener('click', (evento) => {
        if (evento.target.closest('button')) {
          reproducirSonido('click');
        }
      });
    }
  );

  /**
   * Maneja el clic en el Botón_Tirar (Requirement 2.5, 5.2, 5.3).
   *
   * Función anidada (en vez de privada a nivel de módulo) para poder
   * cerrar sobre la variable local `estado` de
   * `montarPantallaJugarConAmigo`, que es la misma instancia que usan
   * los `renderPantalla(estado)` de esta función.
   *
   * 1. Llama `iniciarTirada(estado)`. Como `iniciarTirada` es un
   *    no-op puro (devuelve la misma referencia de estado) cuando no
   *    procede -animación en curso, esperando tachado, o partida
   *    terminada-, comparar por referencia detecta ese no-op sin
   *    necesidad de revisar cada bandera por separado; si no procede,
   *    la función retorna de inmediato sin ningún otro efecto
   *    (Requirement 2.5: ignora el doble clic durante la animación).
   * 2. Si procede: actualiza `estado` y vuelve a renderizar de
   *    inmediato, para que `renderPantalla` deshabilite el
   *    Botón_Tirar ya que `animacionEnCurso` ahora es `true`
   *    (Requirement 5.2).
   * 3. Obtiene el `valor` con `tirarDado()` y arranca `animarCubo`.
   *    Cuando la animación termina, llama `registrarResultado` con
   *    el valor final, actualiza `estado` y vuelve a renderizar
   *    (Requirement 5.3), lo que también deja el Botón_Tirar
   *    habilitado o deshabilitado según corresponda al nuevo estado
   *    (turno pasó, esperando tachado, o partida terminada).
   */
  function manejarClicTirar() {
    const estadoTrasIniciar = iniciarTirada(estado);

    if (estadoTrasIniciar === estado) {
      return;
    }

    estado = estadoTrasIniciar;
    renderPantalla(estado);

    const valor = tirarDado();
    reproducirSonido('dado');

    animarCubo(valor, (valorFinal) => {
      estado = registrarResultado(estado, valorFinal);
      renderPantalla(estado);
    });
  }

  /**
   * Maneja el clic en un número (`.numero`) de un Tablero_Jugador
   * (Requirements 4.1, 4.2, 4.3).
   *
   * Función anidada, mismo motivo que `manejarClicTirar`: necesita
   * cerrar sobre la variable local `estado` (para leerla y, si el
   * intento es aceptado, reasignarla) y sobre `timeoutsMensajeError`
   * (para poder cancelar/reemplazar el `setTimeout` pendiente del
   * mensaje de error de ese mismo tablero).
   *
   * 1. Ignora el clic (no llama ni siquiera a `intentarTachar`) si:
   *    - `jugadorIdx` no es el `Jugador_Activo` (Requirement 4.5,
   *      reforzado también a nivel de bloqueo visual/funcional en
   *      `renderPantalla`, Tarea 5.5).
   *    - `esperandoTachado` es `false` (todavía no hay
   *      Valor_Resultante para tachar, Requirement 4.1).
   *    - `animacionEnCurso` es `true` (Requirement 4.6).
   *    - `partidaTerminada` es `true` (Requirement 6.3): defensa en
   *      profundidad además del atributo `disabled` nativo que
   *      `renderPantalla` aplica a cada botón `.numero` cuando la
   *      partida termina (Tarea 5.5); `intentarTachar` también
   *      ignora esta situación por su cuenta, pero se comprueba aquí
   *      también para no depender únicamente de esa capa.
   * 2. Si no fue ignorado, llama `intentarTachar(estado, numero)`:
   *    - Si `aceptado` es `true`: el número quedó tachado (y puede
   *      haber terminado la partida). Se actualiza `estado` y se
   *      vuelve a renderizar para reflejar el nuevo estado del
   *      tablero (Requirement 4.2). Si además `estado.partidaTerminada`
   *      quedó en `true`, se dispara la declaración de ganador
   *      (Requirement 6.1, 6.2): `mostrarMensajesResultado` muestra
   *      "GANASTE"/"PERDISTE" durante 4 segundos y, al terminar, abre
   *      el modal de resumen con `mostrarModalResumen` (Requirements
   *      6.4, 6.5, 8.2).
   *    - Si `aceptado` es `false`: no cambia el tablero, así que no
   *      hace falta volver a renderizar toda la pantalla. En cambio,
   *      se muestra el mensaje de error no bloqueante
   *      (`role="status"`, definido en `crearMarkupTablero`) del
   *      tablero de `jugadorIdx` con el `valorCorrecto`, y se
   *      programa (o reprograma, si ya había uno pendiente para ese
   *      mismo tablero) un `setTimeout` de ~2000ms que lo vuelve a
   *      vaciar (Requirement 4.3, sección "Error Handling" de
   *      `design.md`).
   *
   * @param {number} jugadorIdx - 0 o 1: a qué Tablero_Jugador
   *   pertenece el número en el que se hizo clic.
   * @param {number} numero - Número (1-6) sobre el que se intenta tachar.
   */
  function manejarClicNumero(jugadorIdx, numero) {
    if (
      jugadorIdx !== estado.jugadorActivo ||
      !estado.esperandoTachado ||
      estado.animacionEnCurso ||
      estado.partidaTerminada
    ) {
      return;
    }

    const resultado = intentarTachar(estado, numero);

    if (resultado.aceptado) {
      estado = resultado.estado;
      renderPantalla(estado);
      reproducirSonido('click');

      if (estado.partidaTerminada) {
        mostrarMensajesResultado(estado, () => {
          mostrarModalResumen(estado);
        });
      }

      return;
    }

    const mensajeErrorEl = document.getElementById(`mensaje-error-${jugadorIdx}`);
    if (mensajeErrorEl) {
      mensajeErrorEl.textContent = `Número incorrecto. El resultado fue ${resultado.valorCorrecto}.`;

      if (timeoutsMensajeError[jugadorIdx] !== null) {
        clearTimeout(timeoutsMensajeError[jugadorIdx]);
      }

      timeoutsMensajeError[jugadorIdx] = setTimeout(() => {
        mensajeErrorEl.textContent = '';
        timeoutsMensajeError[jugadorIdx] = null;
      }, 2000);
    }
  }

  /**
   * Maneja el clic en "Jugar otra vez" del modal de resumen
   * (Requirement 8.3, 8.5): reinicia por completo el estado de la
   * Partida con `reiniciarPartida()` (tableros, turno y contador de
   * lanzamientos vuelven a su valor inicial), oculta
   * `#modal-resumen` y vuelve a renderizar la pantalla con el nuevo
   * `estado`, sin recargar la página.
   */
  function manejarJugarOtraVez() {
    estado = reiniciarPartida();

    const modalEl = document.getElementById('modal-resumen');
    if (modalEl) {
      modalEl.hidden = true;
    }

    renderPantalla(estado);
  }

  /**
   * Maneja el clic en "Salir al menú" del modal de resumen
   * (Requirement 8.4): invoca `opciones.onSalirAlMenu` si fue
   * provisto al llamar `montarPantallaJugarConAmigo`; no hace nada
   * en caso contrario (la navegación real se define en una spec
   * posterior).
   */
  function manejarSalirAlMenu() {
    opciones.onSalirAlMenu?.();
  }

  const btnTirarEl = document.getElementById('btn-tirar');
  if (btnTirarEl) {
    btnTirarEl.addEventListener('click', manejarClicTirar);
  }

  document.querySelectorAll('.tablero').forEach((tableroEl) => {
    const jugadorIdx = Number(tableroEl.dataset.jugador);

    tableroEl.addEventListener('click', (evento) => {
      const botonEl = evento.target.closest('.numero');
      if (!botonEl) {
        return;
      }

      manejarClicNumero(jugadorIdx, Number(botonEl.dataset.numero));
    });
  });

  // Delegación de eventos sobre #modal-resumen: sus botones
  // (#btn-jugar-otra-vez, #btn-salir-menu) recién existen en el DOM
  // después de que `mostrarModalResumen` puebla la tarjeta interna,
  // así que se escucha en el contenedor del modal (que sí existe
  // desde `construirDOM`) en vez de en los botones directamente.
  const modalResumenEl = document.getElementById('modal-resumen');
  if (modalResumenEl) {
    modalResumenEl.addEventListener('click', (evento) => {
      if (evento.target.closest('#btn-jugar-otra-vez')) {
        manejarJugarOtraVez();
        return;
      }

      if (evento.target.closest('#btn-salir-menu')) {
        manejarSalirAlMenu();
      }
    });
  }
}
