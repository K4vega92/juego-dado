/**
 * screens/instrucciones.js
 *
 * Pantalla_Instrucciones de DAZAR. JS puro, sin frameworks, siguiendo
 * `structure.md` y el mismo patrón que `screens/jugar-con-amigo.js`.
 *
 * La Tarea 3.1 agrega `construirDOM(contenedor)` y
 * `montarPantallaInstrucciones(contenedor, opciones)`: construye el
 * HTML de la pantalla (título "¡Bienvenid@ a DAZAR!", secciones
 * "¿Cómo se juega?" y "Reglas del juego" con el contenido exacto del
 * steering `product.md`, la sección breve sobre "Jugar con un amigo",
 * Botón_Flecha_Atrás, Botón_Siguiente, y el markup de
 * `crearDropdownConfiguracion()`) y lo inserta dentro de `contenedor`
 * (Requirements 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 8.1, 8.3, 8.5, 9.1,
 * 13.1, 13.3).
 *
 * La Tarea 3.2 agrega `inicializarDropdown(opciones)`: conecta el
 * Dropdown_De_Configuración insertado por `construirDOM` con
 * `logica/audio.js` mediante `inicializarDropdownConfiguracion({
 * getSonidoActivo, setSonidoActivo, getMusicaActiva, setMusicaActiva,
 * onSalir })`, llamándose desde `montarPantallaInstrucciones` justo
 * después de `construirDOM` (Requirements 9.1, 9.4, 9.5, 9.7).
 *
 * La Tarea 3.3 agrega `manejarClicVolver()`/`manejarClicSiguiente()`
 * (invocan `opciones.onVolver()`/`opciones.onSiguiente()`) y el
 * listener de clic delegado en la sección raíz que reproduce el
 * efecto de sonido de clic para cualquier `<button>` de la pantalla,
 * incluyendo los del Dropdown_De_Configuración (Requirements 8.2,
 * 8.4, 8.6, 10.1).
 */

import { crearDropdownConfiguracion, inicializarDropdownConfiguracion } from '../dropdown-configuracion.js';
import {
  getMusicaActiva,
  getSonidoActivo,
  reproducirSonido,
  setMusicaActiva,
  setSonidoActivo,
} from '../logica/audio.js';

/**
 * SVG de Heroicons para el Botón_Flecha_Atrás, copiado tal cual del
 * Requirement 8.5: `viewBox="0 0 24 24"`, `fill="currentColor"`, sin
 * `stroke`, mismo `path`/`clip-rule`, clase `size-5 md:size-6`.
 */
const SVG_FLECHA_ATRAS = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="size-5 md:size-6">
    <path fill-rule="evenodd" d="M7.28 7.72a.75.75 0 0 1 0 1.06l-2.47 2.47H21a.75.75 0 0 1 0 1.5H4.81l2.47 2.47a.75.75 0 1 1-1.06 1.06l-3.75-3.75a.75.75 0 0 1 0-1.06l3.75-3.75a.75.75 0 0 1 1.06 0Z" clip-rule="evenodd" />
</svg>`;

/**
 * SVG de Heroicons para el Botón_Siguiente, copiado tal cual del
 * Requirement 8.5: `viewBox="0 0 24 24"`, `fill="currentColor"`, sin
 * `stroke`, mismo `path`/`clip-rule`, clase `size-5 md:size-6`.
 */
const SVG_FLECHA_SIGUIENTE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="size-5 md:size-6">
    <path fill-rule="evenodd" d="M16.72 7.72a.75.75 0 0 1 1.06 0l3.75 3.75a.75.75 0 0 1 0 1.06l-3.75 3.75a.75.75 0 1 1-1.06-1.06l2.47-2.47H3a.75.75 0 0 1 0-1.5h16.19l-2.47-2.47a.75.75 0 0 1 0-1.06Z" clip-rule="evenodd" />
</svg>`;

/**
 * Construye el HTML completo de la pantalla (Requirements 7.2, 7.3,
 * 7.4, 7.5, 8.1, 8.3, 8.5, 9.1, 13.3) y lo inserta dentro de
 * `contenedor`. La estructura sigue la sección "Estructura del DOM:
 * screens/instrucciones.js" de `design.md`:
 * - Botón_Flecha_Atrás (`#btn-volver`) fijo en la esquina superior
 *   izquierda.
 * - `crearDropdownConfiguracion()` en la esquina superior derecha
 *   (ya viene con su propio posicionamiento `fixed`).
 * - Título "¡Bienvenid@ a DAZAR!" y las tres secciones de contenido
 *   ("¿Cómo se juega?", "Reglas del juego", "Jugar con un amigo")
 *   agrupadas en un contenedor `flex flex-col gap-6 max-w-2xl
 *   mx-auto".
 * - Botón_Siguiente (`#btn-siguiente`) fijo en la esquina inferior
 *   derecha.
 *
 * El contenido de "¿Cómo se juega?" y "Reglas del juego" es el mismo
 * texto documentado en el steering `product.md` del proyecto
 * (Requirements 7.3, 7.4), reproducido también en la sección
 * "Contenido de la Pantalla_Instrucciones" de `design.md`. La
 * sección sobre "Jugar con un amigo" (Requirement 7.5) no proviene de
 * `product.md`: es una nota breve agregada por esta spec.
 *
 * @param {HTMLElement} contenedor
 */
function construirDOM(contenedor) {
  contenedor.innerHTML = `
    <section class="min-h-screen p-4 pt-16 md:p-8 md:pt-20">
      <button
        type="button"
        id="btn-volver"
        aria-label="Volver al menú de inicio"
        class="fixed top-4 left-4 md:top-6 md:left-6 flex items-center justify-center rounded-full bg-white p-2 shadow-md hover:bg-gray-50"
      >${SVG_FLECHA_ATRAS}</button>

      ${crearDropdownConfiguracion()}

      <div class="flex flex-col gap-6 max-w-2xl mx-auto">
        <h1 class="text-2xl font-bold text-center">¡Bienvenid@ a DAZAR!</h1>

        <section>
          <h2 class="text-lg font-semibold mb-2">¿Cómo se juega?</h2>
          <ol class="list-decimal list-inside space-y-1">
            <li>El jugador que inicia lanza el dado y tacha en su tablero el número que salió.</li>
            <li>Después vuelve a lanzar el dado.</li>
            <li>Si sale un número que aún no ha tachado, también lo tacha y vuelve a lanzar el dado.</li>
            <li>Repite este proceso hasta que salga un número que ya estaba tachado.</li>
            <li>Cuando salga un número repetido, su turno termina y juega el siguiente jugador.</li>
            <li>Los jugadores continúan turnándose de la misma forma, hasta que uno de ellos tache todos los números de su tablero. Ese jugador gana la partida.</li>
          </ol>
        </section>

        <section>
          <h2 class="text-lg font-semibold mb-2">Reglas del juego</h2>
          <ul class="list-disc list-inside space-y-1">
            <li>Tu turno termina cuando salga un número que ya habías tachado.</li>
            <li>Mientras sigan saliendo números nuevos, puedes seguir lanzando el dado.</li>
            <li>Gana el primer jugador que tache todos los números de su tablero.</li>
          </ul>
        </section>

        <section>
          <h2 class="text-lg font-semibold mb-2">Jugar con un amigo</h2>
          <p>El modo "Jugar con un amigo" es para 2 jugadores locales, que se turnan usando el mismo dispositivo.</p>
        </section>
      </div>

      <button
        type="button"
        id="btn-siguiente"
        class="fixed bottom-4 right-4 md:bottom-6 md:right-6 flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white"
      >Siguiente ${SVG_FLECHA_SIGUIENTE}</button>
    </section>
  `;
}

/**
 * Conecta el Dropdown_De_Configuración ya insertado por
 * `construirDOM` con el estado real de `logica/audio.js`
 * (Requirements 9.1, 9.4): las 4 opciones `getSonidoActivo`,
 * `setSonidoActivo`, `getMusicaActiva` y `setMusicaActiva` se pasan
 * directamente, sin ninguna adaptación intermedia, y `onSalir` se
 * limita a invocar `opciones.onVolver()` (Requirement 9.5), para que
 * el "Sí" del modal de confirmación de salida propio de
 * `dropdown-configuracion.js` regrese al Menú_De_Inicio.
 *
 * No se agrega ningún modal propio adicional: el único modal de
 * confirmación de salida es el que ya provee
 * `inicializarDropdownConfiguracion` (Requirement 9.7).
 *
 * @param {{ onVolver?: () => void }} opciones
 */
function inicializarDropdown(opciones) {
  inicializarDropdownConfiguracion({
    getSonidoActivo,
    setSonidoActivo,
    getMusicaActiva,
    setMusicaActiva,
    onSalir: () => opciones.onVolver(),
  });
}

/**
 * Maneja el clic en el Botón_Flecha_Atrás (Requirement 8.2): invoca
 * `opciones.onVolver()` para que el Controlador_Principal regrese al
 * Menú_De_Inicio. El sonido de clic no se dispara aquí: lo cubre el
 * listener delegado agregado en `montarPantallaInstrucciones`.
 *
 * @param {{ onVolver?: () => void }} opciones
 */
function manejarClicVolver(opciones) {
  opciones.onVolver?.();
}

/**
 * Maneja el clic en el Botón_Siguiente (Requirement 8.4): invoca
 * `opciones.onSiguiente()` para que el Controlador_Principal avance a
 * la Pantalla_Jugar_Con_Amigo. El sonido de clic no se dispara aquí:
 * lo cubre el listener delegado agregado en
 * `montarPantallaInstrucciones`.
 *
 * @param {{ onSiguiente?: () => void }} opciones
 */
function manejarClicSiguiente(opciones) {
  opciones.onSiguiente?.();
}

/**
 * Monta la Pantalla_Instrucciones dentro de `contenedor`: construye
 * el DOM inicial de la pantalla, conecta el Dropdown_De_Configuración
 * con `logica/audio.js` y `opciones.onVolver` (Tarea 3.2), conecta el
 * clic de Botón_Flecha_Atrás/Botón_Siguiente con
 * `opciones.onVolver`/`opciones.onSiguiente`, y agrega un único
 * listener de clic delegado sobre la sección raíz que reproduce
 * `reproducirSonido('click')` para cualquier `click` cuyo `target`
 * esté dentro de un `<button>` (Requirement 8.6): esto cubre
 * Botón_Flecha_Atrás, Botón_Siguiente, y también los botones del
 * Dropdown_De_Configuración insertado en la misma sección raíz por
 * `construirDOM`, sin necesitar lógica aparte para ese caso
 * (Requirement 10.1).
 *
 * @param {HTMLElement} contenedor
 * @param {{ onVolver?: () => void, onSiguiente?: () => void }} [opciones]
 *   - onVolver se invoca desde el Botón_Flecha_Atrás (Requirement 8.2)
 *     y desde el "Sí" del modal de salida del Dropdown_De_Configuración
 *     (Requirement 9.5).
 *   - onSiguiente se invoca desde el Botón_Siguiente (Requirement 8.4).
 */
export function montarPantallaInstrucciones(contenedor, opciones = {}) {
  construirDOM(contenedor);
  inicializarDropdown(opciones);

  const seccionEl = contenedor.querySelector('section');

  document.getElementById('btn-volver')?.addEventListener('click', () => manejarClicVolver(opciones));
  document.getElementById('btn-siguiente')?.addEventListener('click', () => manejarClicSiguiente(opciones));

  seccionEl?.addEventListener('click', (evento) => {
    if (evento.target.closest('button')) {
      reproducirSonido('click');
    }
  });
}
