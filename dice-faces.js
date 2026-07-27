// dice-faces.js
// Caras del dado en SVG puro (HTML + Tailwind + JS, sin frameworks).
// Respeta EXACTAMENTE la posición de cada círculo de tu imagen original.

const DOTS_BY_FACE = {
  1: [{ cx: 100.0, cy: 100.0 }],
  2: [
    { cx: 66.5, cy: 65.6 },
    { cx: 133.5, cy: 134.4 },
  ],
  3: [
    { cx: 50, cy: 50 },
    { cx: 100, cy: 100 },
    { cx: 150, cy: 150 },
  ],
  4: [
    { cx: 150, cy: 50 },
    { cx: 50, cy: 50 },
    { cx: 150, cy: 150 },
    { cx: 50, cy: 150 },
  ],
  5: [
    { cx: 150, cy: 50 },
    { cx: 50, cy: 50 },
    { cx: 100, cy: 100 },
    { cx: 150, cy: 150 },
    { cx: 50, cy: 150 },
  ],
  6: [
    { cx: 50, cy: 50 },
    { cx: 150, cy: 50 },
    { cx: 50, cy: 100 },
    { cx: 150, cy: 100 },
    { cx: 50, cy: 150 },
    { cx: 150, cy: 150 },
  ],
};

const RADIUS = 20;

/**
 * Genera el string SVG de una cara del dado (1-6).
 * @param {number} faceNumber - número de la cara (1 a 6)
 * @param {string} extraClass - clases de Tailwind para tamaño (ej. "w-32 h-32")
 * @returns {string} markup del SVG listo para insertar con innerHTML
 */
function getDiceFaceSVG(faceNumber, extraClass = "w-24 h-24") {
  const dots = DOTS_BY_FACE[faceNumber];
  if (!dots) {
    throw new Error(`Cara de dado inválida: ${faceNumber} (debe ser 1-6)`);
  }

  const circles = dots
    .map((d) => `<circle cx="${d.cx}" cy="${d.cy}" r="${RADIUS}" fill="#000000" />`)
    .join("");

  return `
    <svg viewBox="0 0 200 200" class="${extraClass}" xmlns="http://www.w3.org/2000/svg">
      <rect x="0" y="0" width="200" height="200" fill="#ffffff" />
      ${circles}
    </svg>
  `.trim();
}

/**
 * Inserta la cara del dado dentro de un elemento del DOM.
 * @param {string} selector - selector CSS del contenedor (ej. ".cube-face.front")
 * @param {number} faceNumber - número de la cara (1 a 6)
 * @param {string} extraClass - clases de Tailwind para tamaño
 */
function renderDiceFace(selector, faceNumber, extraClass = "w-full h-full") {
  const el = document.querySelector(selector);
  if (!el) {
    console.warn(`No se encontró el elemento: ${selector}`);
    return;
  }
  el.innerHTML = getDiceFaceSVG(faceNumber, extraClass);
}

// Ejemplo de uso para tu cubo 3D con las 6 caras:
//
// renderDiceFace(".cube-face.front",  1);
// renderDiceFace(".cube-face.back",   6);
// renderDiceFace(".cube-face.right",  2);
// renderDiceFace(".cube-face.left",   5);
// renderDiceFace(".cube-face.top",    3);
// renderDiceFace(".cube-face.bottom", 4);

export { getDiceFaceSVG, renderDiceFace, DOTS_BY_FACE };