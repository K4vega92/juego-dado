---
inclusion: always
---
juego-dado/
  assets/
    img/
    music/
    sounds/
  screens/       -> una pantalla por archivo, JS puro
  logica/        -> lógica del dado, del bot/IA, etc.
  main.js        -> llama y controla las screens

## Código ya construido

- dice-faces.js: módulo JS puro ya terminado y listo para reutilizar
  tal cual. Genera y dibuja en el DOM las 6 caras del dado en SVG
  (sin imágenes), respetando la posición exacta de cada punto.

- dado-3d.html: NO es una pantalla reutilizable, es un prototipo
  standalone (HTML completo con su propio head/body) donde ya se
  validó que el cubo 3D funciona bien. De aquí hay que extraer y
  mover a la pantalla de partida real (dentro de screens/):
  - el HTML del cubo (.scene, .cube, las 6 .face)
  - el CSS del cubo (tamaño, posiciones rotateX/rotateY por cara)
  - la lógica de tirar el dado (número aleatorio, vueltas de giro,
    animación de 2s máximo)
  Este prototipo usa dice-faces.js para pintar las caras.