// main.js
// Punto de entrada de DAZAR. Llama y controla las screens (screens/).
// Las siguientes specs irán agregando aquí la lógica de arranque
// (mostrar la pantalla inicial, manejar el flujo entre pantallas, etc.)

import { montarPantallaJugarConAmigo } from './screens/jugar-con-amigo.js';

// Todavía no existe una pantalla de menú principal en el proyecto,
// así que `onSalirAlMenu` no tiene a dónde navegar por ahora. Se deja
// como no-op intencional; una spec futura que agregue el menú
// principal debe reemplazar esto por la navegación real.
montarPantallaJugarConAmigo(document.getElementById('app'), { onSalirAlMenu: () => {} });
