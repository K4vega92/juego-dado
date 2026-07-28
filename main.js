// main.js
// Punto de entrada de DAZAR. Llama y controla las screens (screens/).
// Actúa como Controlador_Principal: decide qué pantalla está montada
// dentro de #app en cada momento y reemplaza su contenido en cada
// transición de navegación (Menú_De_Inicio -> Pantalla_Instrucciones
// -> Pantalla_Jugar_Con_Amigo, y los caminos de regreso).

import { montarPantallaMenuInicio } from './screens/menu-inicio.js';
import { montarPantallaInstrucciones } from './screens/instrucciones.js';
import { montarPantallaJugarConAmigo } from './screens/jugar-con-amigo.js';

const app = document.getElementById('app');

function mostrarMenuInicio() {
  montarPantallaMenuInicio(app, { onJugar: mostrarInstrucciones });
}

function mostrarInstrucciones() {
  montarPantallaInstrucciones(app, {
    onVolver: mostrarMenuInicio,
    onSiguiente: mostrarJugarConAmigo,
  });
}

function mostrarJugarConAmigo() {
  montarPantallaJugarConAmigo(app, { onSalirAlMenu: mostrarMenuInicio });
}

mostrarMenuInicio();

