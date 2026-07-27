/**
 * logica/dado.js
 *
 * Funciones puras relacionadas con el dado (valor sorteado y
 * rotación 3D del cubo). El uso de `Math.random` está aislado en
 * `tirarDado` y `generarVueltasAleatorias` para que el cálculo de la
 * rotación final (`calcularRotacionFinal`) sea una función pura,
 * fácil de verificar de forma aislada.
 *
 * No hay referencias al DOM en este archivo.
 */

/**
 * Devuelve un entero aleatorio entre 1 y 6 (ambos inclusive).
 * @returns {number}
 */
export function tirarDado() {
  return Math.floor(Math.random() * 6) + 1;
}

/**
 * Rotación base (en grados, antes de sumar las vueltas de relleno)
 * que deja la cara `valor` mirando al frente de la escena.
 *
 * Es el inverso exacto de las reglas `rotateX`/`rotateY` definidas
 * por cara en el CSS de `dado-3d.html`:
 *
 *   .face[data-n="1"] { transform: rotateY(0deg)   ... }  -> base 1: { x: 0,   y: 0 }
 *   .face[data-n="4"] { transform: rotateY(180deg) ... }  -> base 4: { x: 0,   y: 180 }
 *   .face[data-n="3"] { transform: rotateY(90deg)  ... }  -> base 3: { x: 0,   y: -90 }
 *   .face[data-n="5"] { transform: rotateY(-90deg) ... }  -> base 5: { x: 0,   y: 90 }
 *   .face[data-n="6"] { transform: rotateX(90deg)  ... }  -> base 6: { x: -90, y: 0 }
 *   .face[data-n="2"] { transform: rotateX(-90deg) ... }  -> base 2: { x: 90,  y: 0 }
 *
 * Si el CSS de una cara cambia, este mapa debe actualizarse junto
 * con él (ver comentario equivalente en `dado-3d.html`).
 *
 * @param {number} valor - Cara del dado (1-6).
 * @returns {{ x: number, y: number }}
 */
export function rotacionBase(valor) {
  const base = {
    1: { x: 0, y: 0 },
    4: { x: 0, y: 180 },
    3: { x: 0, y: -90 },
    5: { x: 0, y: 90 },
    6: { x: -90, y: 0 },
    2: { x: 90, y: 0 },
  };

  return { ...base[valor] };
}

/**
 * Genera vueltas de relleno aleatorias (múltiplos de 360, con signo
 * aleatorio) para los ejes X e Y del cubo. Sumar múltiplos de 360 a
 * una rotación no cambia qué cara queda al frente, pero produce el
 * efecto visual de giro.
 *
 * El uso de `Math.random` vive únicamente aquí, para mantener
 * `calcularRotacionFinal` pura y testeable de forma aislada.
 *
 * @returns {{ vueltasX: number, vueltasY: number }}
 */
export function generarVueltasAleatorias() {
  const vueltasX = (2 + Math.floor(Math.random() * 3)) * 360 * (Math.random() < 0.5 ? 1 : -1);
  const vueltasY = (2 + Math.floor(Math.random() * 3)) * 360 * (Math.random() < 0.5 ? 1 : -1);

  return { vueltasX, vueltasY };
}

/**
 * Función PURA (no usa `Math.random`): combina la rotación base de
 * `valor` con las vueltas de relleno ya generadas para calcular la
 * rotación final absoluta del cubo.
 *
 * Cumple: (rotacionFinal.x - rotacionBase(valor).x) % 360 === 0, y lo
 * mismo para `y`, ya que solo se suman múltiplos de 360.
 *
 * @param {number} valor - Cara del dado (1-6).
 * @param {number} vueltasX - Múltiplo de 360 (con signo) para el eje X.
 * @param {number} vueltasY - Múltiplo de 360 (con signo) para el eje Y.
 * @returns {{ x: number, y: number }}
 */
export function calcularRotacionFinal(valor, vueltasX, vueltasY) {
  const base = rotacionBase(valor);

  return {
    x: base.x + vueltasX,
    y: base.y + vueltasY,
  };
}
