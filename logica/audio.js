// logica/audio.js
// Controla la música de fondo y los efectos de sonido de DAZAR.
// Estado compartido entre pantallas: cualquier screen puede importar
// este módulo y usar las mismas funciones/estado, sin reiniciarse al
// cambiar de pantalla (mientras no se recargue la página).

const musicaFondo = new Audio('./assets/music/game-menu.mp3');
musicaFondo.loop = true;

const SONIDO_CLICK = './assets/sounds/click-sound.mp3';
const SONIDO_DADO = './assets/sounds/dice.mp3';

let musicaActiva = false;
let sonidoActivo = true;

/**
 * Reproduce un efecto de sonido corto (clic de botón o tirar dado).
 * No hace nada si el sonido está desactivado.
 * @param {'click' | 'dado'} nombre
 */
export function reproducirSonido(nombre) {
  if (!sonidoActivo) {
    return;
  }

  const ruta = nombre === 'dado' ? SONIDO_DADO : SONIDO_CLICK;
  // Se crea una instancia nueva cada vez para permitir sonidos
  // superpuestos (por ejemplo varios clics seguidos rápido).
  const efecto = new Audio(ruta);
  efecto.play().catch(() => {
    // Los navegadores bloquean el autoplay antes de la primera
    // interacción del usuario; se ignora el error silenciosamente,
    // el sonido simplemente no se reproduce esa vez.
  });
}

/**
 * Enciende o apaga la música de fondo (loop).
 * @param {boolean} activa
 */
export function setMusicaActiva(activa) {
  musicaActiva = activa;

  if (activa && musicaFondo.paused) {
    musicaFondo.play().catch(() => {});
  } else if (!activa && !musicaFondo.paused) {
    musicaFondo.pause();
  }
}

/** @returns {boolean} */
export function getMusicaActiva() {
  return musicaActiva;
}

/**
 * Enciende o apaga los efectos de sonido (clic, dado).
 * @param {boolean} activo
 */
export function setSonidoActivo(activo) {
  sonidoActivo = activo;
}

/** @returns {boolean} */
export function getSonidoActivo() {
  return sonidoActivo;
}