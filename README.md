# DAZAR - juego de dado digital, "solo el azar decide"

<p align="center">
  <img src="./assets/img/logo2.jpg" alt="Logo DAZAR" width="180"/>
</p>

<h1 align="center">🎲 DAZAR</h1>
<p align="center"><i>"Solo el azar decide"</i></p>

<p align="center">
  <img src="./assets/img/codigofacilitologo.png" alt="Código Facilito" height="40"/>
  &nbsp;&nbsp;
  <img src="./assets/img/kirologo.png" alt="Kiro" height="40"/>
</p>

<p align="center">
  Proyecto creado para el Reto 1 <b>"Desarrolla el videojuego que siempre quisiste crear"</b> de Código Facilito, construido con la ayuda de <b>Kiro</b>.
</p>

---

## 🕹️ ¿Qué es DAZAR? (DADO + AZAR = DAZAR)

DAZAR es un juego con un dado digital para **2 jugadores locales** (en el mismo dispositivo, tomando turnos). No hay tableros complicados ni reglas raras, solo un dado y un poco de suerte.

## ▶️ Jugar / Demo

🔗 **Demo en línea:** https://k4vega92.github.io/juego-dado/

📂 **Repositorio:** https://github.com/K4vega92/juego-dado

## 📖 ¿Cómo se juega?
1. El jugador que inicia lanza el dado y tacha en su tablero el
   número que salió.
2. Después vuelve a lanzar el dado.
3. Si sale un número que aún no ha tachado, también lo tacha y
   vuelve a lanzar el dado.
4. Repite este proceso hasta que salga un número que ya estaba
   tachado.
5. Cuando salga un número repetido, su turno termina y juega el
   siguiente jugador.
6. Los jugadores continúan turnándose de la misma forma, hasta que
   uno de ellos tache todos los números de su tablero. Ese jugador
   gana la partida.

Reglas del juego
- Tu turno termina cuando salga un número que ya habías tachado.
- Mientras sigan saliendo números nuevos, puedes seguir lanzando el
  dado.
- Gana el primer jugador que tache todos los números de su tablero.

**Resumiendo la regla de oro:** mientras te salgan números nuevos, sigues tirando. En cuanto se repite uno, pierdes el turno.

## 🛠️ Tecnologías

- **HTML + Tailwind CSS + JavaScript puro** — sin frameworks ni librerías externas.
- **CSS 3D** (transform, perspective, preserve-3d) para animar el dado como un cubo real que gira.
- **Kiro** — usado durante todo el desarrollo con specs completas (requirements → design → tasks) para dos partes clave del proyecto:
  1. La pantalla y lógica del modo *"Jugar con un amigo"* (dado, turnos, tachado, condición de victoria).
  2. El menú de inicio, la pantalla de instrucciones y la navegación entre pantallas.

## 🧩 Estructura del proyecto

```
juego-dado/
├── index.html
├── main.js                      # Controlador principal: navega entre pantallas
├── dice-faces.js                # Dibuja las caras del dado (SVG)
├── dropdown-configuracion.js    # Menú de música/sonido reutilizable
├── package.json                 # Scripts de build/watch de Tailwind
├── screens/
│   ├── menu-inicio.js           # Pantalla de inicio
│   ├── instrucciones.js         # Pantalla de instrucciones
│   └── jugar-con-amigo.js       # Pantalla del juego (2 jugadores)
├── logica/
│   ├── dado.js                  # Lógica pura del dado (tirar, rotación 3D)
│   ├── partida.js               # Lógica pura de la partida (turnos, victoria)
│   └── audio.js                 # Estado de música y efectos de sonido
└── assets/
    ├── css/
    │   ├── input.css            # Fuente de Tailwind (directivas @tailwind)
    │   └── output.css           # CSS generado y minificado, listo para producción
    ├── img/                     # Logo e imágenes
    ├── music/                   # Música de fondo
    └── sounds/                  # Efectos de sonido
```

La lógica del juego (`logica/`) está separada de las pantallas (`screens/`): las pantallas solo dibujan y escuchan clics, y le preguntan a la lógica qué debe pasar. Esto hace que el juego sea más fácil de revisar y de corregir si algo falla.

## 💻 Cómo correrlo en tu computadora

Para simplemente jugar no necesitas instalar nada: el CSS ya viene generado y minificado en `assets/css/output.css`.

1. Clona el repositorio.
2. Abre `index.html` en tu navegador (o usa una extensión tipo "Live Server").
3. ¡Listo, ya puedes jugar!

### 🎨 Modificar los estilos (Tailwind)

Si quieres tocar el diseño y regenerar el CSS, necesitas Node.js instalado:

```bash
npm install
```

Esto instala Tailwind CSS como dependencia de desarrollo. Luego puedes usar los scripts definidos en `package.json`:

```bash
npm run build:css
```
Genera `assets/css/output.css` una sola vez, ya minificado.

```bash
npm run watch:css
```
Deja Tailwind escuchando cambios en `assets/css/input.css` y regenera `output.css` automáticamente mientras trabajas.

## 🎯 Sobre el reto

Este proyecto responde al reto de crear un videojuego original y jugable de principio a fin, implementando el ciclo completo del juego: lógica, controles, sistema de turnos y puntaje, y estados de inicio/juego/fin — todo construido con ayuda de Kiro para ir de la idea al producto.

## 👥 Equipo 456 

