// dropdown-configuracion.js
// Dropdown de configuración (ícono de engrane siempre visible, esquina
// superior derecha) con música on/off, sonido on/off y salir.
// JS puro + Tailwind, responsivo (mismo layout en móvil y desktop,
// solo cambia el tamaño de los íconos con las clases size-5 md:size-6
// que ya traen los SVG).

const SVG_CONFIGURACION = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-5 md:size-6">
<path stroke-linecap="round" stroke-linejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.325.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 0 1 1.37.49l1.296 2.247a1.125 1.125 0 0 1-.26 1.431l-1.003.827c-.293.241-.438.613-.43.992a7.723 7.723 0 0 1 0 .255c-.008.378.137.75.43.991l1.004.827c.424.35.534.955.26 1.43l-1.298 2.247a1.125 1.125 0 0 1-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.47 6.47 0 0 1-.22.128c-.331.183-.581.495-.644.869l-.213 1.281c-.09.543-.56.94-1.11.94h-2.594c-.55 0-1.019-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 0 1-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 0 1-1.369-.49l-1.297-2.247a1.125 1.125 0 0 1 .26-1.431l1.004-.827c.292-.24.437-.613.43-.991a6.932 6.932 0 0 1 0-.255c.007-.38-.138-.751-.43-.992l-1.004-.827a1.125 1.125 0 0 1-.26-1.43l1.297-2.247a1.125 1.125 0 0 1 1.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.086.22-.128.332-.183.582-.495.644-.869l.214-1.28Z" />
<path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
</svg>`;

const SVG_MUSICA_ON = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-5 md:size-6">
<path stroke-linecap="round" stroke-linejoin="round" d="m9 9 10.5-3m0 6.553v3.75a2.25 2.25 0 0 1-1.632 2.163l-1.32.377a1.803 1.803 0 1 1-.99-3.467l2.31-.66a2.25 2.25 0 0 0 1.632-2.163Zm0 0V2.25L9 5.25v10.303m0 0v3.75a2.25 2.25 0 0 1-1.632 2.163l-1.32.377a1.803 1.803 0 0 1-.99-3.467l2.31-.66A2.25 2.25 0 0 0 9 15.553Z" />
</svg>`;

const SVG_MUSICA_OFF = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-5 md:size-6">
<path stroke-linecap="round" stroke-linejoin="round" d="m9 9 10.5-3m0 6.553v3.75a2.25 2.25 0 0 1-1.632 2.163l-1.32.377a1.803 1.803 0 1 1-.99-3.467l2.31-.66a2.25 2.25 0 0 0 1.632-2.163Zm0 0V2.25L9 5.25v10.303m0 0v3.75a2.25 2.25 0 0 1-1.632 2.163l-1.32.377a1.803 1.803 0 0 1-.99-3.467l2.31-.66A2.25 2.25 0 0 0 9 15.553Z" />
<path stroke-linecap="round" stroke-linejoin="round" d="M3 3l18 18" />
</svg>`;

const SVG_SONIDO_ON = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-5 md:size-6">
<path stroke-linecap="round" stroke-linejoin="round" d="M19.114 5.636a9 9 0 0 1 0 12.728M16.463 8.288a5.25 5.25 0 0 1 0 7.424M6.75 8.25l4.72-4.72a.75.75 0 0 1 1.28.53v15.88a.75.75 0 0 1-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.009 9.009 0 0 1 2.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75Z" />
</svg>`;

const SVG_SONIDO_OFF = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-5 md:size-6">
<path stroke-linecap="round" stroke-linejoin="round" d="M17.25 9.75 19.5 12m0 0 2.25 2.25M19.5 12l2.25-2.25M19.5 12l-2.25 2.25m-10.5-6 4.72-4.72a.75.75 0 0 1 1.28.53v15.88a.75.75 0 0 1-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.009 9.009 0 0 1 2.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75Z" />
</svg>`;

const SVG_SALIR = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-5 md:size-6">
<path stroke-linecap="round" stroke-linejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15m3 0 3-3m0 0-3-3m3 3H9" />
</svg>`;

/**
 * Genera el HTML del dropdown de configuración.
 * Posición: fixed, esquina superior derecha, con espacio (top-4/right-4
 * en móvil, top-6/right-6 desde md:) para no pegarse a los bordes del
 * dispositivo (notch, isla dinámica, barra de estado, etc).
 * @returns {string} markup listo para insertar en el DOM.
 */
export function crearDropdownConfiguracion() {
  return `
    <div id="dropdown-config" class="fixed top-10 right-4 md:top-14 md:right-6 z-50">
      <button
        type="button"
        id="btn-toggle-config"
        aria-label="Configuración"
        aria-expanded="false"
        class="flex items-center justify-center rounded-full bg-white p-3 shadow-md hover:bg-gray-50 [&_svg]:size-6 [&_svg]:md:size-8"
      >${SVG_CONFIGURACION}</button>

      <div
        id="panel-config"
        hidden
        class="absolute right-0 mt-2 flex w-44 flex-col gap-1 rounded-xl bg-white p-2 shadow-lg"
      >
        <button
          type="button"
          id="btn-toggle-sonido"
          class="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
        >
          <span id="icono-sonido">${SVG_SONIDO_ON}</span>
          <span id="texto-sonido">Sonido: On</span>
        </button>

        <button
          type="button"
          id="btn-toggle-musica"
          class="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
        >
          <span id="icono-musica">${SVG_MUSICA_ON}</span>
          <span id="texto-musica">Música: On</span>
        </button>

        <hr class="my-1 border-gray-200" />

        <button
          type="button"
          id="btn-salir"
          class="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
        >
          ${SVG_SALIR}
          <span>Salir</span>
        </button>
      </div>
    </div>

    <div
      id="modal-confirmar-salir"
      hidden
      class="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 px-4"
    >
      <div class="w-full max-w-xs rounded-xl bg-white p-6 text-center shadow-lg">
        <p class="mb-5 text-base font-medium text-gray-800">¿Seguro que quieres salir?</p>
        <div class="flex justify-center gap-3">
          <button
            type="button"
            id="btn-confirmar-salir-si"
            class="rounded-lg bg-green-600 px-5 py-2 text-sm font-semibold text-white hover:bg-green-700"
          >Sí</button>
          <button
            type="button"
            id="btn-confirmar-salir-no"
            class="rounded-lg bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700"
          >No</button>
        </div>
      </div>
    </div>
  `;
}

/**
 * Conecta los eventos del dropdown de configuración.
 * @param {object} opciones
 * @param {() => boolean} opciones.getSonidoActivo - devuelve el estado actual del sonido.
 * @param {(activo: boolean) => void} opciones.setSonidoActivo - actualiza el estado del sonido.
 * @param {() => boolean} opciones.getMusicaActiva - devuelve el estado actual de la música.
 * @param {(activo: boolean) => void} opciones.setMusicaActiva - actualiza el estado de la música.
 * @param {() => void} opciones.onSalir - se llama tras confirmar "Salir" (regresar al menú).
 */
export function inicializarDropdownConfiguracion(opciones) {
  const {
    getSonidoActivo,
    setSonidoActivo,
    getMusicaActiva,
    setMusicaActiva,
    onSalir,
  } = opciones;

  const btnToggleConfig = document.getElementById('btn-toggle-config');
  const panelConfig = document.getElementById('panel-config');
  const btnToggleSonido = document.getElementById('btn-toggle-sonido');
  const btnToggleMusica = document.getElementById('btn-toggle-musica');
  const btnSalir = document.getElementById('btn-salir');
  const modalConfirmarSalir = document.getElementById('modal-confirmar-salir');
  const btnConfirmarSalirSi = document.getElementById('btn-confirmar-salir-si');
  const btnConfirmarSalirNo = document.getElementById('btn-confirmar-salir-no');

  function actualizarUiSonido() {
    const activo = getSonidoActivo();
    document.getElementById('icono-sonido').innerHTML = activo ? SVG_SONIDO_ON : SVG_SONIDO_OFF;
    document.getElementById('texto-sonido').textContent = `Sonido: ${activo ? 'On' : 'Off'}`;
  }

  function actualizarUiMusica() {
    const activa = getMusicaActiva();
    document.getElementById('icono-musica').innerHTML = activa ? SVG_MUSICA_ON : SVG_MUSICA_OFF;
    document.getElementById('texto-musica').textContent = `Música: ${activa ? 'On' : 'Off'}`;
  }

  // Estado visual inicial (por si getSonidoActivo/getMusicaActiva ya
  // traen un valor persistido de otra pantalla).
  actualizarUiSonido();
  actualizarUiMusica();

  btnToggleConfig.addEventListener('click', () => {
    const abierto = !panelConfig.hidden;
    panelConfig.hidden = abierto;
    btnToggleConfig.setAttribute('aria-expanded', String(!abierto));
  });

  // Cierra el dropdown si se hace clic fuera de él.
  document.addEventListener('click', (evento) => {
    const dentroDelDropdown = evento.target.closest('#dropdown-config');
    if (!dentroDelDropdown && !panelConfig.hidden) {
      panelConfig.hidden = true;
      btnToggleConfig.setAttribute('aria-expanded', 'false');
    }
  });

  btnToggleSonido.addEventListener('click', () => {
    setSonidoActivo(!getSonidoActivo());
    actualizarUiSonido();
  });

  btnToggleMusica.addEventListener('click', () => {
    setMusicaActiva(!getMusicaActiva());
    actualizarUiMusica();
  });

  btnSalir.addEventListener('click', () => {
    panelConfig.hidden = true;
    btnToggleConfig.setAttribute('aria-expanded', 'false');
    modalConfirmarSalir.hidden = false;
  });

  btnConfirmarSalirSi.addEventListener('click', () => {
    modalConfirmarSalir.hidden = true;
    onSalir();
  });

  btnConfirmarSalirNo.addEventListener('click', () => {
    modalConfirmarSalir.hidden = true;
  });
}
