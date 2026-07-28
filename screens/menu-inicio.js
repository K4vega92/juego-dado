/**
 * screens/menu-inicio.js
 *
 * Pantalla del Menú_De_Inicio de DAZAR. JS puro, sin frameworks,
 * siguiendo `structure.md`.
 *
 * La Tarea 1.1 agrega `construirDOM(contenedor)` y
 * `montarPantallaMenuInicio(contenedor, opciones)`: construye el
 * HTML de la pantalla (logo centrado, Botón_Jugar, Botón_Música,
 * Botón_Sonido, y el `<p>` reservado para el
 * Mensaje_Música_Apagada, vacío por defecto) y lo inserta dentro
 * de `contenedor` (Requirements 1.2, 1.3, 1.4, 2.1, 2.2, 2.3, 2.4,
 * 2.5, 3.5, 13.1, 13.3).
 *
 * La Tarea 1.2 agrega `renderIconos()`: lee el estado real de
 * música/sonido desde `logica/audio.js` y actualiza los íconos del
 * Botón_Música/Botón_Sonido acorde a ese estado, llamándose desde
 * `montarPantallaMenuInicio` justo después de `construirDOM`
 * (Requirements 3.1, 3.2).
 *
 * La Tarea 1.3 agrega `renderMensajeMusicaApagada()`: muestra u
 * oculta el Mensaje_Música_Apagada debajo del Botón_Música leyendo
 * directamente `getMusicaActiva()` de `logica/audio.js`, sin ningún
 * intento de reproducción automática al montar (no existe autoplay:
 * la música solo se enciende ante un clic explícito del jugador
 * sobre el Botón_Música o el control de música del
 * Dropdown_De_Configuración) (Requirements 4.1, 4.2, 4.3, 4.4, 4.6).
 *
 * La Tarea 1.4 agrega `manejarClicJugar()`, `manejarClicMusica()` y
 * `manejarClicSonido()`: el wiring de clic de Botón_Jugar/
 * Botón_Música/Botón_Sonido, conectado desde
 * `montarPantallaMenuInicio` justo después de `construirDOM`
 * (Requirements 3.3, 3.4, 5.1, 5.2, 6.1).
 */

import {
  getMusicaActiva,
  getSonidoActivo,
  reproducirSonido,
  setMusicaActiva,
  setSonidoActivo,
} from '../logica/audio.js';

/**
 * Texto del Mensaje_Música_Apagada, tal cual lo fija el Glosario de
 * `requirements.md`.
 */
const TEXTO_MENSAJE_MUSICA_APAGADA = 'Haz clic para escuchar la música de fondo';

/**
 * SVG de Heroicons para el ícono de música encendida, copiado tal
 * cual desde `prueba.html` (Requirement 3.5, sección "SVG exactos
 * (Heroicons)" de `design.md`).
 */
const SVG_MUSICA_ON = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-5 md:size-6">
    <path stroke-linecap="round" stroke-linejoin="round" d="m9 9 10.5-3m0 6.553v3.75a2.25 2.25 0 0 1-1.632 2.163l-1.32.377a1.803 1.803 0 1 1-.99-3.467l2.31-.66a2.25 2.25 0 0 0 1.632-2.163Zm0 0V2.25L9 5.25v10.303m0 0v3.75a2.25 2.25 0 0 1-1.632 2.163l-1.32.377a1.803 1.803 0 0 1-.99-3.467l2.31-.66A2.25 2.25 0 0 0 9 15.553Z" />
</svg>`;

/**
 * SVG de Heroicons para el ícono de música apagada (mismo `path` que
 * `SVG_MUSICA_ON` más la línea diagonal de "mute"), copiado tal cual
 * desde `prueba.html` (Requirement 3.5).
 */
const SVG_MUSICA_OFF = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-5 md:size-6">
    <path stroke-linecap="round" stroke-linejoin="round" d="m9 9 10.5-3m0 6.553v3.75a2.25 2.25 0 0 1-1.632 2.163l-1.32.377a1.803 1.803 0 1 1-.99-3.467l2.31-.66a2.25 2.25 0 0 0 1.632-2.163Zm0 0V2.25L9 5.25v10.303m0 0v3.75a2.25 2.25 0 0 1-1.632 2.163l-1.32.377a1.803 1.803 0 0 1-.99-3.467l2.31-.66A2.25 2.25 0 0 0 9 15.553Z" />
    <path stroke-linecap="round" stroke-linejoin="round" d="M3 3l18 18" />
</svg>`;

/**
 * SVG de Heroicons para el ícono de sonido encendido, copiado tal
 * cual desde `prueba.html` (Requirement 3.5).
 */
const SVG_SONIDO_ON = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-5 md:size-6">
    <path stroke-linecap="round" stroke-linejoin="round" d="M19.114 5.636a9 9 0 0 1 0 12.728M16.463 8.288a5.25 5.25 0 0 1 0 7.424M6.75 8.25l4.72-4.72a.75.75 0 0 1 1.28.53v15.88a.75.75 0 0 1-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.009 9.009 0 0 1 2.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75Z" />
</svg>`;

/**
 * SVG de Heroicons para el ícono de sonido apagado (mismo `path` que
 * `SVG_SONIDO_ON` más las líneas de "mute"), copiado tal cual desde
 * `prueba.html` (Requirement 3.5).
 */
const SVG_SONIDO_OFF = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-5 md:size-6">
    <path stroke-linecap="round" stroke-linejoin="round" d="M17.25 9.75 19.5 12m0 0 2.25 2.25M19.5 12l2.25-2.25M19.5 12l-2.25 2.25m-10.5-6 4.72-4.72a.75.75 0 0 1 1.28.53v15.88a.75.75 0 0 1-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.009 9.009 0 0 1 2.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75Z" />
</svg>`;

/**
 * Construye el HTML completo de la pantalla (Requirements 1.3, 2.1,
 * 2.2, 2.3, 2.4, 2.5, 3.5, 13.3) y lo inserta dentro de `contenedor`.
 * La estructura sigue la sección "Estructura del DOM:
 * screens/menu-inicio.js" de `design.md`: logo centrado, Botón_Jugar
 * (`#btn-jugar`, solo texto "Jugar" en negro y negrita, sin ícono),
 * Botón_Música (`#btn-musica`, con `#icono-musica` dentro) y
 * Botón_Sonido (`#btn-sonido`, con `#icono-sonido` dentro), y
 * `#mensaje-musica-apagada` vacío por defecto. No incluye el
 * Dropdown_De_Configuración (Requirement 1.3).
 *
 * El ícono inicial de música/sonido se deja en su estado "on" como
 * contenido de partida: `renderIconos()` (Tarea 1.2) es quien lo
 * actualiza acorde al estado real de `logica/audio.js` en cada
 * montaje.
 *
 * El contenedor raíz no repite `bg-[#faf9f6]` (ya definido en el
 * `<body>` de `index.html`, Requirement 2.5).
 *
 * @param {HTMLElement} contenedor
 */
function construirDOM(contenedor) {
  contenedor.innerHTML = `
    <section class="flex min-h-screen flex-col items-center justify-center gap-4 p-4 md:gap-6">
      <img src="assets/img/logo.png" alt="Logo de DAZAR" class="w-32 md:w-40" />
      <div class="flex flex-col gap-3 md:gap-4">
        <button
          type="button"
          id="btn-jugar"
          class="bg-[#faf9f6] border-2 border-black rounded-xl px-6 py-3 font-bold text-black"
        >Jugar</button>
        <button
          type="button"
          id="btn-musica"
          class="bg-[#faf9f6] border-2 border-black rounded-xl px-6 py-3 flex items-center justify-center"
        ><span id="icono-musica">${SVG_MUSICA_ON}</span></button>
        <button
          type="button"
          id="btn-sonido"
          class="bg-[#faf9f6] border-2 border-black rounded-xl px-6 py-3 flex items-center justify-center"
        ><span id="icono-sonido">${SVG_SONIDO_ON}</span></button>
      </div>
      <p id="mensaje-musica-apagada" class="text-center text-sm" role="status"></p>
    </section>
  `;
}

/**
 * Actualiza los íconos del Botón_Música y del Botón_Sonido acorde al
 * estado real de `logica/audio.js` (Requirements 3.1, 3.2): muestra
 * `SVG_MUSICA_ON`/`SVG_SONIDO_ON` cuando el estado correspondiente
 * está activo, o `SVG_MUSICA_OFF`/`SVG_SONIDO_OFF` en caso contrario.
 * No necesita recibir el contenedor porque `construirDOM` reemplaza
 * el `innerHTML` completo de `#app` en cada montaje, así que siempre
 * hay como máximo una instancia de `#icono-musica`/`#icono-sonido`
 * en el documento.
 */
function renderIconos() {
  const iconoMusica = document.getElementById('icono-musica');
  if (iconoMusica) {
    iconoMusica.innerHTML = getMusicaActiva() ? SVG_MUSICA_ON : SVG_MUSICA_OFF;
  }

  const iconoSonido = document.getElementById('icono-sonido');
  if (iconoSonido) {
    iconoSonido.innerHTML = getSonidoActivo() ? SVG_SONIDO_ON : SVG_SONIDO_OFF;
  }
}

/**
 * Muestra u oculta el Mensaje_Música_Apagada debajo del Botón_Música
 * leyendo directamente `getMusicaActiva()` de `logica/audio.js`
 * (Requirements 4.3, 4.4): muestra el mensaje si devuelve falso, o lo
 * oculta si devuelve verdadero. Es puramente derivada del estado real
 * del Módulo_De_Audio, sin depender de ningún estado local del
 * módulo, así que produce el mismo resultado tanto en el primer
 * montaje como en cualquier remontaje posterior (Requirement 4.6).
 */
function renderMensajeMusicaApagada() {
  const mensaje = document.getElementById('mensaje-musica-apagada');
  if (mensaje) {
    mensaje.textContent = getMusicaActiva() ? '' : TEXTO_MENSAJE_MUSICA_APAGADA;
  }
}

/**
 * Maneja el clic en el Botón_Jugar (Requirements 5.1, 6.1):
 * reproduce el efecto de sonido de clic e invoca `opciones.onJugar`
 * si fue provisto al llamar `montarPantallaMenuInicio` (misma
 * convención de `opciones.onX?.()` que `manejarSalirAlMenu` en
 * `screens/jugar-con-amigo.js`; la navegación real hacia
 * Instrucciones se define en una tarea/spec posterior).
 *
 * @param {{ onJugar?: () => void }} opciones
 */
function manejarClicJugar(opciones) {
  reproducirSonido('click');
  opciones.onJugar?.();
}

/**
 * Maneja el clic en el Botón_Música (Requirements 3.3, 4.3, 4.4, 4.5,
 * 5.1, 5.2): invierte el estado de la música de fondo respecto al
 * estado actual (`getMusicaActiva()`), actualiza el ícono con
 * `renderIconos()` para reflejar de inmediato el nuevo estado,
 * actualiza el Mensaje_Música_Apagada con `renderMensajeMusicaApagada()`
 * acorde al nuevo estado, y reproduce el efecto de sonido de clic.
 */
function manejarClicMusica() {
  setMusicaActiva(!getMusicaActiva());
  renderIconos();
  renderMensajeMusicaApagada();
  reproducirSonido('click');
}

/**
 * Maneja el clic en el Botón_Sonido (Requirements 3.4, 5.1, 5.2):
 * invierte el estado de los efectos de sonido respecto al estado
 * actual (`getSonidoActivo()`), actualiza el ícono con
 * `renderIconos()` para reflejar de inmediato el nuevo estado, y
 * reproduce el efecto de sonido de clic (el propio clic en el
 * Botón_Sonido sigue sonando aunque el nuevo estado sea "apagado",
 * ya que `reproducirSonido` se llama después de aplicar el cambio de
 * estado con `setSonidoActivo`, que es quien decide si ese sonido en
 * particular se escucha o no).
 */
function manejarClicSonido() {
  setSonidoActivo(!getSonidoActivo());
  renderIconos();
  reproducirSonido('click');
}

/**
 * Monta el Menú_De_Inicio dentro de `contenedor` (Requirements 1.1,
 * 1.2): construye el DOM inicial de la pantalla, actualiza los
 * íconos de música/sonido acorde al estado real de `logica/audio.js`
 * (Requirements 3.1, 3.2), muestra/oculta el Mensaje_Música_Apagada
 * acorde a ese mismo estado sin intentar reproducir música
 * automáticamente (Requirements 4.1, 4.2, 4.3, 4.4, 4.6), y conecta
 * el wiring de clic de Botón_Jugar/Botón_Música/Botón_Sonido
 * (Requirements 3.3, 3.4, 5.1, 5.2, 6.1).
 *
 * @param {HTMLElement} contenedor
 * @param {{ onJugar?: () => void }} [opciones] - onJugar se invoca al
 *   presionar el Botón_Jugar (Requirement 6.1).
 */
export function montarPantallaMenuInicio(contenedor, opciones = {}) {
  construirDOM(contenedor);
  renderIconos();
  renderMensajeMusicaApagada();

  document.getElementById('btn-jugar').addEventListener('click', () => manejarClicJugar(opciones));
  document.getElementById('btn-musica').addEventListener('click', manejarClicMusica);
  document.getElementById('btn-sonido').addEventListener('click', manejarClicSonido);
}
