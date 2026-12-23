// =============================================================
// viewer.js — Motor 3D · v3
// =============================================================

// -------------------------------------------------------------
// PARTE 0 — IDIOMA (ES/EN)
// El idioma llega desde el padre por postMessage y se guarda en
// window.VIEWER_LANG. Aquí están los helpers de traducción.
// -------------------------------------------------------------
// Devuelve el valor en inglés de un campo de datos si el idioma es 'en'
// y existe la variante '<campo>_en'; si no, devuelve el valor original.
function txL(obj, campo) {
  if (!obj) return '';
  if (window.VIEWER_LANG === 'en' && obj[campo + '_en'] != null && obj[campo + '_en'] !== '') {
    return obj[campo + '_en'];
  }
  return obj[campo] != null ? obj[campo] : '';
}
// Traduce un texto fijo de interfaz (botones, toasts) según el idioma.
function txUI(es) {
  if (window.VIEWER_LANG === 'en' && UI_TR[es] != null) return UI_TR[es];
  return es;
}
// Diccionario de textos fijos de interfaz ES -> EN
const UI_TR = {
  // Botones del ribbon / panel
  '▶ Animación':'▶ Animation',
  '⏸ Animación':'⏸ Animation',
  '↻ Completando...':'↻ Completing...',
  '✂ Corte correa':'✂ Belt cut',
  '⚙ Detalle polea':'⚙ Pulley detail',
  '🔩 Detalle prensado':'🔩 Pressing detail',
  '✂ Ocultar corte':'✂ Hide cut',
  '⚙ Ocultar detalle':'⚙ Hide detail',
  '⚙ Ocultar polea':'⚙ Hide pulley',
  '🔩 Ocultar prensado':'🔩 Hide pressing',
  'Volver a inicio':'Back to start',
  // Títulos (tooltips) de botones
  'Desactivar vista de corte':'Disable cut view',
  'Mostrar detalle de corte de la banda':'Show belt cut detail',
  'Desactivar detalle de polea':'Disable pulley detail',
  'Mostrar detalle de polea':'Show pulley detail',
  'Mostrar detalle de prensado':'Show pressing detail',
  // Botones dentro de los paneles de hotspot
  'Mostrar':'Show',
  'Ocultar':'Hide',
  'Quiero saber más →':'Learn more →',
  'Vista en corte correa':'Belt cut view',
  'Vista en capas correa':'Belt layer view',
  // Toasts (mensajes emergentes)
  'Animación iniciada':'Animation started',
  'Completando ciclo...':'Completing cycle...',
  'Detalle de polea activado':'Pulley detail enabled',
  'Detalle de prensado activado':'Pressing detail enabled',
  'Vista de corte activada':'Cut view enabled',
  'Restaurando vista normal...':'Restoring normal view...',
  'El viewer aún está cargando':'The viewer is still loading',
  'Espera que termine la animación actual':'Wait for the current animation to finish',
  'Para acceder a otro componente, primero presione ⚙ Ocultar polea':'To access another component, first press ⚙ Hide pulley',
  'Para acceder a otro componente, primero presione ✂ Ocultar corte':'To access another component, first press ✂ Hide cut',
  'Para acceder a otro componente, primero presione 🔩 Ocultar prensado':'To access another component, first press 🔩 Hide pressing',
  'Para acceder a ⚙ Detalle polea, primero presione ✂ Ocultar corte para finalizar la animación actual':'To access ⚙ Pulley detail, first press ✂ Hide cut to finish the current animation',
  'Para acceder a ⚙ Detalle polea, primero presione 🔩 Ocultar prensado para finalizar la animación actual':'To access ⚙ Pulley detail, first press 🔩 Hide pressing to finish the current animation',
  'Para acceder a ✂ Corte correa, primero presione ⚙ Ocultar polea para finalizar la animación actual':'To access ✂ Belt cut, first press ⚙ Hide pulley to finish the current animation',
  'Para acceder a ✂ Corte correa, primero presione 🔩 Ocultar prensado para finalizar la animación actual':'To access ✂ Belt cut, first press 🔩 Hide pressing to finish the current animation',
  'Para acceder a 🔩 Detalle prensado, primero presione ⚙ Ocultar polea para finalizar la animación actual':'To access 🔩 Pressing detail, first press ⚙ Hide pulley to finish the current animation',
  'Para acceder a 🔩 Detalle prensado, primero presione ✂ Ocultar corte para finalizar la animación actual':'To access 🔩 Pressing detail, first press ✂ Hide cut to finish the current animation',
  'Presione botón ⚙ Ocultar polea para cerrar el panel correctamente':'Press the ⚙ Hide pulley button to close the panel correctly',
  'Presione botón ✂ Ocultar corte para cerrar el panel correctamente':'Press the ✂ Hide cut button to close the panel correctly',
  'Presione botón 🔩 Ocultar prensado para cerrar el panel correctamente':'Press the 🔩 Hide pressing button to close the panel correctly',
  'Presione ⚙ Ocultar polea para tener acceso al visualizador':'Press ⚙ Hide pulley to access the viewer',
  'Presione  ⚙ Ocultar polea para tener acceso al visualizador':'Press ⚙ Hide pulley to access the viewer',
  'Presione 🔩 Ocultar prensado para tener acceso al visualizador':'Press 🔩 Hide pressing to access the viewer',
  'Presionar botón ✂ Ocultar corte para tener acceso al visualizador':'Press the ✂ Hide cut button to access the viewer'
};
// Construye dinámicamente los toasts que dependen de "modo.ocultar".
function txUIDin(plantilla, ocultarES) {
  var ocultarEN = txUI(ocultarES);
  if (window.VIEWER_LANG !== 'en') return plantilla.replace('{O}', ocultarES);
  if (plantilla === 'PARA_USAR_ANIM')
    return 'To use Animation, first press ' + ocultarEN + ' to finish the current animation';
  if (plantilla === 'ACCESO_VOLVER')
    return 'Press the "' + ocultarEN + '" button to access the Back to start button';
  return plantilla.replace('{O}', ocultarEN);
}
window.txL = txL;
window.txUI = txUI;
window.txUIDin = txUIDin;
window.UI_TR = UI_TR;

// -------------------------------------------------------------
// PARTE 1 — RENDERER
// -------------------------------------------------------------
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type    = THREE.PCFSoftShadowMap;
renderer.outputEncoding    = THREE.sRGBEncoding;
renderer.toneMapping       = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;

const canvasArea = document.getElementById('canvas-area');
// Si el contenedor aún no tiene tamaño (iframe inicializado oculto), usar
// un tamaño de respaldo; el ResizeObserver corrige al hacerse visible.
const _w0 = canvasArea.offsetWidth  || 1280;
const _h0 = canvasArea.offsetHeight || 720;
renderer.setSize(_w0, _h0);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
canvasArea.appendChild(renderer.domElement);
const canvas = canvasArea;

// -------------------------------------------------------------
// PARTE 2 — ESCENA, CÁMARA, LUCES
// -------------------------------------------------------------
const scene  = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, _w0 / _h0, 0.1, 20);
camera.position.set(2.0355, 0.2114, 2.5045);
const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
scene.add(ambientLight);
const keyLight = new THREE.DirectionalLight(0xffffff, 1.0);
keyLight.position.set(5, 10, 5);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
scene.add(keyLight);
const fillLight = new THREE.DirectionalLight(0x4488cc, 0.4);
fillLight.position.set(-5, 3, -3);
scene.add(fillLight);
const rimLight = new THREE.DirectionalLight(0xF5A623, 0.3);
rimLight.position.set(0, -2, -8);
scene.add(rimLight);

// -------------------------------------------------------------
// PARTE 3 — ORBIT CONTROLS
// -------------------------------------------------------------
const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping  = true;
controls.dampingFactor  = 0.06;
controls.update();
controls.minDistance    = 0.1;
controls.maxDistance    = 7.0;
controls.maxPolarAngle  = Math.PI * 0.85;
controls.target.set(-0.7241, -0.1893, 1.2130);
controls.update();

// -------------------------------------------------------------
// PARTE 4 — ESTADO GLOBAL Y CONFIGURACIONES
// -------------------------------------------------------------

// Modelos
let modeloCargado       = null;
let modeloEnsamble      = null;
let modeloBanda         = null;
let modeloEnsambleCorte = null;
let modeloBandaCorte    = null;

// Hotspots y UI
let datosHotspots        = [];
let _hotspotAbierto      = null;   // hotspot cuyo panel está abierto (para re-render al cambiar idioma)
let hotspotsMeshes       = [];
let hotspotActivo        = null;
let cuerpoActivo         = null;
let materialesOriginales = new Map();

// Carga de GLBs
let _glbsCargados = 0;
const _TOTAL_GLBS = 4;

// Raycaster
const raycaster = new THREE.Raycaster();
const mouse     = new THREE.Vector2();
const COLOR_SELECCIONADO = new THREE.Color(0xF5D78E); // amarillo suave para resalte

// Variables de rotación de cuerpo individual
let _pivote         = null;
let _meshRotando    = null;
let _rotacionActiva = false;

// Variables de rotación de poleas
let _pivotesPoleas  = [];

// Variables de animación del parche
let _texturaParche      = null;
let _movimientoActivo   = false;
let _completandoCiclo   = false;
let _distanciaRecorrida = 0;
let _offsetInicial      = 0;
let _multiploDestino    = 0;
let _buscandoMultiplo   = false;

// Variables del detalle de corte
let _modoCorteActivo           = false;
let _animCorteId               = null;
let _animBajadaId              = null;
let _posicionesOriginalesCorte = new Map();

// Variables del detalle de prensa
let _modoPrensa          = false;
let _gruposPolines     = [];
let _raycastBloqueado    = false;
let _vistaInicioCorte    = null;
let _activandoCorteDesdePanel = false;
let _animPrensaIds       = []; // requestAnimationFrame IDs activos

// Variables del detalle de polea
let _modoPoleaActivo      = false;
let _camPosCorriendo      = false; // true mientras la cámara se mueve
let _indiceMostrarPolea   = -1;   // índice del botón Mostrar activo al activar detalle
// _rutinaCorriendo: true mientras se ejecuta una animación
// bloquea ambos botones (Animación y Detalle corte banda)
let _rutinaCorriendo           = false;

// Variables de animación de cámara
let _camAnimId         = null;  // rAF id de la animación de cámara
let _camPosAnterior    = null;  // posición guardada antes de activar corte
let _camTargetAnterior = null;  // target guardado antes de activar corte

// Mientras una animación de cámara programada (vista de hotspot, polea,
// corte, prensa o retorno) está en curso, suspendemos el damping de
// OrbitControls. Si no se hace, el controls.update() del loop animar()
// aplica inercia sobre la cámara y "pelea" con el lerp de la animación,
// provocando un sobreimpulso/rebote al inicio del movimiento (la cámara
// parecía partir desde un punto lejano y volver). Al terminar se restaura.
let _camAnimCount = 0;  // animaciones de cámara programadas activas
let _poleaAnimToken = 0;  // token: solo la última activación de polea aplica su estado final
let _dampingPrevio = controls.enableDamping;
function suspenderDamping() {
  if (_camAnimCount === 0) _dampingPrevio = controls.enableDamping;
  _camAnimCount++;
  controls.enableDamping = false;
}
function restaurarDamping() {
  _camAnimCount = Math.max(0, _camAnimCount - 1);
  if (_camAnimCount === 0) controls.enableDamping = _dampingPrevio;
}

// -------------------------------------------------------------
// CONFIGURACIONES
// -------------------------------------------------------------
const ROTACION_CONFIG = {
  nombreCuerpo: 'REEMPLAZAR_CON_NOMBRE_DEL_CUERPO',
  eje: 'y',
  velocidad: 0.01,
  ejeRotacion: { x: 0, y: 0, z: 0 },
  autoStart: false,
};

const TEXTURA_CONFIG = {
  nombreBanda:  'Banda_sin_artesa_1',
  nombreParche: 'Banda_sin_artesa_2',
  rangoUV:       2.4998,
  velocidadU:    0.002,
  autoStart:     false,
};

const POLEAS_CONFIG = {
  nombres:  ['Polea_rec_07_2','Polea_rec_00_2'],
  eje:      'x',
  velocidad: 0.024,
  centros: [
    { x: -0.5215, y: -0.3252, z:  2.8977 },
    { x: -0.5215, y: -0.3252, z: -2.8977 },
  ],
};

const CUERPOS_CORTE_TRASLACION = [
  // Textil corte
  'Corte_caucho_tela_1','Corte_caucho_tela_2','Corte_union_tela','Corte_textil_tela',
  // Textil capas
  'Capas_caucho_tela_1','Capas_caucho_tela_2','Capas_union_tela_1','Capas_union_tela_2',
  'Capas_union_tela_3','Capas_union_intermedia_tela','Capas_textil_tela_1','Capas_textil_tela_2',
  // Cable corte
  'Corte_caucho_cable','Corte_piola_cable',
  // Cable capas
  'Capas_caucho_cable','Capas_bounding_cable','Capas_edge_cable','Capas_inner_cable',
  'Capas_union_intermedia_cable','Capas_piola_cable',
];

// Posición final de cámara para el detalle de corte
const CAM_CORTE = {
  pos:    { x: -0.2224, y: 0.5345, z: -0.0776 },
  target: { x: -0.2894, y: 0.5110, z: -0.1480 },
};

// Posición final de cámara para el detalle de prensa
const CAM_PRENSA = {
  pos:    { x: 0.5743, y: 0.0052, z: -0.0171 },
  target: { x: -0.4707, y: -0.3838, z: -0.3464 },
};

// Cámaras para hotspots con movimiento suave
const CAM_HOTSPOTS = {
  4:  { pos: { x: 0.2721,  y: 0.4919,  z: -0.7343 }, target: { x: 0.0264,  y: 0.2893,  z: -0.9554 } },
  5:  { pos: { x: -0.0545, y: -0.1515, z: -0.8090 }, target: { x: -0.1125, y: -0.1719, z: -0.8878 } },
  6:  { pos: { x: 0.1392,  y: -0.2625, z: -1.1758 }, target: { x: 0.0449,  y: -0.2482, z: -1.2061 } },
  8:  { pos: { x: 0.5088,  y: -0.3866, z: -2.0417 }, target: { x: 0.3154,  y: -0.4034, z: -2.0262 } },
  9:  { pos: { x: 0.0202,  y: -0.2472, z: 2.3875  }, target: { x: -0.1251, y: -0.2535, z: 2.2280  } },
  10: { pos: { x: -0.1137, y: -0.2308, z: -0.9194 }, target: { x: -0.2111, y: -0.2617, z: -1.0407 } },
  11: { pos: { x: 0.5788,  y: -0.3488, z: -2.5634 }, target: { x: 0.2725,  y: -0.3899, z: -2.5565 } },
};

// Posición final de cámara para el detalle de polea
const CAM_POLEA = {
  pos:    { x: -0.1874, y: -0.2565, z: 3.1987 },
  target: { x: -1.0171, y: -0.7536, z: 1.1509 },
};

// -------------------------------------------------------------
// PARTE 6 — CARGA DE 4 GLBs
// -------------------------------------------------------------
const loader       = new THREE.GLTFLoader();
const loadingBar   = document.getElementById('loading-bar');
const loadingPanel = document.getElementById('loading-panel');
const loadingPct   = document.getElementById('loading-pct');

// Helper: obtener todos los nombres de cuerpos de SECUENCIA_PRENSA
function getTodosCuerposPrensa() {
  const lista = [];
  SECUENCIA_PRENSA.forEach(function(paso) {
    const nombres = paso.grupos
      ? paso.grupos.flatMap(function(g) { return g.nombres; })
      : paso.conjuntos
        ? paso.conjuntos.map(function(c) { return c.nombre; })
        : paso.nombres || [];
    nombres.forEach(function(n) { if (!lista.includes(n)) lista.push(n); });
  });
  return lista;
}

// Helper: animar cámara suavemente de A a B
function animarCamara(posIni, tgtIni, posFin, tgtFin, durMs, onEnd) {
  // Cancelar cualquier animación de cámara en curso para que la nueva
  // no se solape con ella (evita el "rebote"/tirón cuando se encadena
  // una vista sobre otra que aún no terminó). Todas las animaciones de
  // cámara comparten _camAnimId, así que una nueva siempre reemplaza a
  // la anterior partiendo desde la posición pasada como posIni.
  if (_camAnimId) { cancelAnimationFrame(_camAnimId); _camAnimId = null; }
  suspenderDamping();
  // inicio se fija en el PRIMER frame con el mismo reloj que usa
  // requestAnimationFrame. No usar performance.now() aquí: el timestamp
  // que rAF entrega puede estar en otra base temporal, lo que daría
  // (ahora - inicio) negativo y un ease negativo que extrapola la cámara
  // hacia atrás durante ~1s (el "movimiento extraño" del arranque).
  let inicio = null;
  function paso(ahora) {
    if (inicio === null) inicio = ahora;
    const t    = Math.min((ahora - inicio) / durMs, 1);
    const ease = t < 0.5 ? 2*t*t : -1+(4-2*t)*t;
    camera.position.lerpVectors(posIni, posFin, ease);
    controls.target.lerpVectors(tgtIni, tgtFin, ease);
    controls.update();
    if (t < 1) {
      _camAnimId = requestAnimationFrame(paso);
    } else {
      _camAnimId = null;
      restaurarDamping();
      if (onEnd) onEnd();
    }
  }
  _camAnimId = requestAnimationFrame(paso);
}

function ambosModelosCargados() {
  modeloCargado = modeloEnsamble;

  const cajaEns   = new THREE.Box3().setFromObject(modeloEnsamble);
  const tamEns    = new THREE.Vector3();
  const centroEns = new THREE.Vector3();
  cajaEns.getSize(tamEns);
  cajaEns.getCenter(centroEns);

  modeloEnsamble.position.sub(centroEns);

  const escalaMax = 6;
  const escalaAct = Math.max(tamEns.x, tamEns.y, tamEns.z);
  const factor    = escalaAct > escalaMax ? escalaMax / escalaAct : 1;

  modeloEnsamble.scale.setScalar(factor);
  modeloBanda.scale.setScalar(factor);

  scene.add(modeloEnsamble);
  scene.add(modeloBanda);

  if (modeloEnsambleCorte) {
    modeloEnsambleCorte.scale.setScalar(factor);
    modeloEnsambleCorte.position.copy(modeloEnsamble.position);
    scene.add(modeloEnsambleCorte);
  }
  if (modeloBandaCorte) {
    modeloBandaCorte.scale.setScalar(factor);
    scene.add(modeloBandaCorte);
  }

  modeloEnsamble.updateMatrixWorld(true);

  let meshReferencia = null;
  modeloEnsamble.traverse(function (obj) {
    if (obj.isMesh && obj.name === 'Polea_base_1') meshReferencia = obj;
  });

  if (!meshReferencia) {
    console.warn('⚠ No se encontró "Polea_base_1" — banda en Y=0');
    modeloBanda.position.set(0, 0, 0);
  } else {
    meshReferencia.updateMatrixWorld(true);
    const cajaRef   = new THREE.Box3().setFromObject(meshReferencia);
    const centroRef = new THREE.Vector3();
    cajaRef.getCenter(centroRef);
    modeloBanda.position.y = centroRef.y;
    if (modeloBandaCorte) modeloBandaCorte.position.y = centroRef.y;
    modeloBanda.position.x = modeloEnsamble.position.x;
    if (modeloBandaCorte) modeloBandaCorte.position.x = modeloEnsamble.position.x;
  }

  [modeloEnsamble, modeloBanda, modeloEnsambleCorte, modeloBandaCorte].forEach(function (modelo) {
    if (!modelo) return;
    modelo.traverse(function (obj) {
      if (obj.isMesh) {
        obj.castShadow    = true;
        obj.receiveShadow = true;
        materialesOriginales.set(obj.uuid, obj.material.clone());
      }
    });
  });

  // Ocultar cuerpos del ensamble que no deben ser visibles al inicio
  // y excluirlos del raycasting
  const CUERPOS_OCULTOS_INICIO = [
    'Polea_rec_01_1',
    'Polea_rec_01_2',
    'Polea_rec_02_1',
    'Polea_rec_02_2',
    'Polea_rec_03',
    'Polea_rec_04_1',
    'Polea_rec_04_2',
    'Polea_rec_06_1',
    'Polea_rec_06_2',
    'guatero',
    'plancha_gruesa_03',
    'plancha_gruesa_01_2',
    'plancha_gruesa_01_3',
    'plancha_gruesa_02',
    'plancha_gruesa_04',
    'plancha_presion',
    'plancha_gruesa_03_1',
    'plancha_gruesa_01_4',
    'plancha_gruesa_01_5',
    'plancha_gruesa_02_1',
    'plancha_gruesa_04_1',
    'Pasador_prensa',
    'Estructura_prensa',
    'Estructura_prensa_1',
    'Seguro_prensa',
    'Seguro_prensa_1',
    'Pasador_prensa_1',
    'Seguro_prensa_2',
    'Seguro_prensa_3',
    'Pasador_prensa_2',
    'Estructura_prensa_2',
    'Estructura_prensa_3',
    'Seguro_prensa_4',
    'Seguro_prensa_5',
    'Pasador_prensa_3',
    'Seguro_prensa_6',
    'Seguro_prensa_7',
    'Pasador_prensa_4',
    'Estructura_prensa_4',
    'Estructura_prensa_5',
    'Seguro_prensa_8',
    'Seguro_prensa_9',
    'Pasador_prensa_5',
    'Seguro_prensa_10',
    'Seguro_prensa_11',
    'Pasador_prensa_6',
    'Estructura_prensa_6',
    'Estructura_prensa_7',
    'Seguro_prensa_12',
    'Seguro_prensa_13',
    'Pasador_prensa_7',
    'Seguro_prensa_14',
    'Seguro_prensa_15',
    'Pasador_prensa_8',
    'Estructura_prensa_8',
    'Estructura_prensa_9',
    'Seguro_prensa_16',
    'Seguro_prensa_17',
    'Pasador_prensa_9',
    'Seguro_prensa_18',
    'Seguro_prensa_19',
    'estructura_soporte_prensa',
  ];
  modeloEnsamble.traverse(function (obj) {
    if (obj.isMesh && CUERPOS_OCULTOS_INICIO.includes(obj.name)) {
      obj.visible = false;
      obj.userData.ocultoPorDefecto = true;
    }
  });

  // Guardar posición X original de cuerpos con traslación en prensa
  const CUERPOS_TRASLACION_PRENSA = [
    'Pasador_prensa','Seguro_prensa','Seguro_prensa_1',
    'Seguro_prensa_2','Seguro_prensa_3','Pasador_prensa_1',
    'Pasador_prensa_2','Seguro_prensa_4','Seguro_prensa_5',
    'Seguro_prensa_6','Seguro_prensa_7','Pasador_prensa_3',
    'Pasador_prensa_4','Seguro_prensa_8','Seguro_prensa_9',
    'Seguro_prensa_10','Seguro_prensa_11','Pasador_prensa_5',
    'Pasador_prensa_6','Seguro_prensa_12','Seguro_prensa_13',
    'Seguro_prensa_14','Seguro_prensa_15','Pasador_prensa_7',
    'Pasador_prensa_8','Seguro_prensa_16','Seguro_prensa_17',
    'Seguro_prensa_18','Seguro_prensa_19','Pasador_prensa_9',
  ];
  // Guardar posición original de todos los cuerpos de la secuencia prensa
  const TODOS_CUERPOS_PRENSA_SAVE = getTodosCuerposPrensa();
  CUERPOS_TRASLACION_PRENSA.forEach(function(n) {
    if (!TODOS_CUERPOS_PRENSA_SAVE.includes(n)) TODOS_CUERPOS_PRENSA_SAVE.push(n);
  });

  modeloEnsamble.traverse(function(obj) {
    if (obj.isMesh && TODOS_CUERPOS_PRENSA_SAVE.includes(obj.name)) {
      materialesOriginales.set(obj.uuid + '_posX', obj.position.clone());
    }
  });

  // ── Posición inicial visible de cuerpos de prensa ─────────
  // Desplazar -1.3 en X global y +2.3 en Z global usando worldToLocal
  // y dejar visibles todos los cuerpos de la secuencia
  const TODOS_CUERPOS_PRENSA_INIT = getTodosCuerposPrensa();

  modeloEnsamble.updateMatrixWorld(true);
  modeloEnsamble.traverse(function(obj) {
    if (obj.isMesh && TODOS_CUERPOS_PRENSA_INIT.includes(obj.name)) {
      // Guardar posición inicial antes del desplazamiento
      materialesOriginales.set(obj.uuid + '_posInicial', obj.position.clone());
      // Obtener posición mundial, aplicar desplazamiento, convertir a local
      const posMundo = new THREE.Vector3();
      obj.getWorldPosition(posMundo);
      posMundo.x += -1.3;
      posMundo.z +=  2.3;
      if (obj.parent) {
        obj.position.copy(obj.parent.worldToLocal(posMundo));
      }
      obj.visible = true;
      obj.userData.ocultoPorDefecto = false;
    }
  });

  // ── Grupos de polines: Polin_10/11/12 más cercanos entre sí ──
  // Se calculan al cargar y se usan en el raycasting
  _gruposPolines = [];
  const _polines = { 10: [], 11: [], 12: [] };
  modeloEnsamble.traverse(function(o) {
    if (o.isMesh && o.name === 'Polin_10') { const p = new THREE.Vector3(); o.getWorldPosition(p); _polines[10].push({ mesh: o, pos: p }); }
    if (o.isMesh && o.name === 'Polin_11') { const p = new THREE.Vector3(); o.getWorldPosition(p); _polines[11].push({ mesh: o, pos: p }); }
    if (o.isMesh && o.name === 'Polin_12') { const p = new THREE.Vector3(); o.getWorldPosition(p); _polines[12].push({ mesh: o, pos: p }); }
  });
  // Ordenar cada grupo por Z
  [10,11,12].forEach(function(n) { _polines[n].sort(function(a,b) { return a.pos.z - b.pos.z; }); });
  // Agrupar por índice (mismo índice = mismo grupo espacial)
  const minLen = Math.min(_polines[10].length, _polines[11].length, _polines[12].length);
  for (let gi = 0; gi < minLen; gi++) {
    _gruposPolines.push([
      _polines[10][gi].mesh,
      _polines[11][gi].mesh,
      _polines[12][gi].mesh,
    ]);
  }

  cargarHotspots();
  if (TEXTURA_CONFIG.autoStart) iniciarMovimientoParche();
  loadingPanel.classList.add('oculto');
  setTimeout(() => { loadingPanel.style.display = 'none'; }, 700);
}

loader.load('modelos/ensamble.glb',
  function (gltf) { modeloEnsamble = gltf.scene;
    // Recalcular normales para eliminar faceting en cuerpos con normales planas
    modeloEnsamble.traverse(function(child) {
      if (child.isMesh) child.geometry.computeVertexNormals();
    });
    _glbsCargados++; if (_glbsCargados === _TOTAL_GLBS) ambosModelosCargados(); },
  function (prog) { if (prog.total > 0 && loadingPct) loadingPct.textContent = 'Ensamble: ' + Math.round((prog.loaded / prog.total) * 100) + '%'; },
  function (error) {
    console.error('❌ Error ensamble.glb:', error);
    if (loadingPct) loadingPct.textContent = 'Error: ensamble.glb';
    if (loadingBar) loadingBar.style.background = '#E05C3A';
    const msg = document.getElementById('loading-msg');
    if (msg) { msg.innerHTML = '⚠ No se encontró <code>modelos/ensamble.glb</code>'; msg.style.color = '#B8CCD8'; msg.style.fontSize = '12px'; }
    requestAnimationFrame(animar);
  }
);
loader.load('modelos/banda.glb',
  function (gltf) { modeloBanda = gltf.scene; _glbsCargados++; if (_glbsCargados === _TOTAL_GLBS) ambosModelosCargados(); },
  function (prog) { if (prog.total > 0 && loadingPct) loadingPct.textContent = 'Banda: ' + Math.round((prog.loaded / prog.total) * 100) + '%'; },
  function (error) { console.error('❌ Error banda.glb:', error); requestAnimationFrame(animar); }
);
loader.load('modelos/ensamble_corte.glb',
  function (gltf) { modeloEnsambleCorte = gltf.scene; modeloEnsambleCorte.visible = false; _glbsCargados++; if (_glbsCargados === _TOTAL_GLBS) ambosModelosCargados(); },
  function (prog) { if (prog.total > 0 && loadingPct) loadingPct.textContent = 'Corte: ' + Math.round((prog.loaded / prog.total) * 100) + '%'; },
  function () { console.warn('⚠ ensamble_corte.glb no encontrado'); _glbsCargados++; if (_glbsCargados === _TOTAL_GLBS) ambosModelosCargados(); }
);
loader.load('modelos/banda_corte.glb',
  function (gltf) { modeloBandaCorte = gltf.scene; modeloBandaCorte.visible = false; _glbsCargados++; if (_glbsCargados === _TOTAL_GLBS) ambosModelosCargados(); },
  function (prog) { if (prog.total > 0 && loadingPct) loadingPct.textContent = 'Banda corte: ' + Math.round((prog.loaded / prog.total) * 100) + '%'; },
  function () { console.warn('⚠ banda_corte.glb no encontrado'); _glbsCargados++; if (_glbsCargados === _TOTAL_GLBS) ambosModelosCargados(); }
);

// -------------------------------------------------------------
// PARTE 7 — CARGAR HOTSPOTS
// -------------------------------------------------------------
function cargarHotspots() {
  fetch('datos/hotspots.json')
    .then(r => r.json())
    .then(function (datos) {
      datosHotspots = datos;
      datos.forEach(crearEtiquetaHTMLHotspot);
      construirBarraTitulos(datos);
      if (ROTACION_CONFIG.autoStart) iniciarRotacion();
      // El viewer ya está listo: pedir al padre el idioma actual y aplicarlo.
      try { window.parent.postMessage({ tipo: 'belt3d-pide-idioma' }, '*'); } catch (e) {}
      if (typeof window.aplicarIdiomaViewer === 'function') window.aplicarIdiomaViewer();
    })
    .catch(err => console.error('Error hotspots.json:', err));
}

// -------------------------------------------------------------
// BARRA VERTICAL DE TÍTULOS (lista de los 11 hotspots)
// -------------------------------------------------------------
function construirBarraTitulos(datos) {
  const barra = document.getElementById('barra-titulos');
  if (!barra) return;
  barra.innerHTML = '';
  datos.forEach(function (d) {
    const item = document.createElement('div');
    item.className = 'titulo-hotspot';
    item.dataset.id = d.id;
    item.innerHTML = '<span class="num">' + d.id + '</span>' +
                     '<span class="txt">' + txL(d, 'nombre') + '</span>';
    // Click → abrir el panel del hotspot
    item.addEventListener('click', function (e) {
      e.stopPropagation();
      const dd = datosHotspots.find(h => h.id === parseInt(this.dataset.id));
      if (dd) mostrarPanelDetalle(dd);
    });
    // Hover sobre el título → resaltar también el hotspot correspondiente
    item.addEventListener('mouseenter', function () { resaltarHotspot(d.id, true); });
    item.addEventListener('mouseleave', function () { resaltarHotspot(d.id, false); });
    barra.appendChild(item);
  });
}

// Reconstruye la barra de títulos con el idioma actual (usa los datos cacheados)
function reconstruirBarraTitulos() {
  if (datosHotspots && datosHotspots.length) construirBarraTitulos(datosHotspots);
}

// Si hay un panel de hotspot abierto, lo vuelve a renderizar con el idioma
// actual (re-traduce nombre, categoría, descripción, subtipos, etc.).
function refrescarPanelAbierto() {
  if (_hotspotAbierto && document.getElementById('panel-detalle').classList.contains('visible')) {
    var datos = _hotspotAbierto;
    mostrarPanelDetalle(datos);
  }
}

// Resaltado bidireccional título <-> hotspot (clase 'resaltado'/'hover-sync')
function resaltarHotspot(id, on) {
  const item = document.querySelector('.titulo-hotspot[data-id="' + id + '"]');
  const punto = document.querySelector('.hotspot-label[data-id="' + id + '"]');
  if (item)  item.classList.toggle('resaltado', on);
  if (punto) punto.classList.toggle('hover-sync', on);
}

// Mostrar u ocultar la barra de títulos (sincronizado con el panel lateral)
function mostrarBarraTitulos(visible) {
  const barra = document.getElementById('barra-titulos');
  if (barra) barra.classList.toggle('oculta', !visible);
}
window.mostrarBarraTitulos = mostrarBarraTitulos;

// -------------------------------------------------------------
// PARTE 8 — CREAR ETIQUETA HTML DE HOTSPOT
// -------------------------------------------------------------
function crearEtiquetaHTMLHotspot(datos) {
  const el = document.createElement('div');
  el.className   = 'hotspot-label';
  el.textContent = datos.id;
  el.dataset.id  = datos.id;
  el.addEventListener('click', function (e) {
    e.stopPropagation();
    const d = datosHotspots.find(h => h.id === parseInt(this.dataset.id));
    if (d) mostrarPanelDetalle(d);
  });
  // Hover sobre el punto del hotspot → resaltar también su título en la barra
  el.addEventListener('mouseenter', function () { resaltarHotspot(datos.id, true); });
  el.addEventListener('mouseleave', function () { resaltarHotspot(datos.id, false); });
  document.getElementById('hotspots-container').appendChild(el);
  hotspotsMeshes.push({
    etiqueta:   el,
    posicion3D: new THREE.Vector3(datos.posicion_3d.x, datos.posicion_3d.y, datos.posicion_3d.z),
    datos: datos
  });
}

// -------------------------------------------------------------
// PARTE 9 — MOSTRAR PANEL DE DETALLE
// -------------------------------------------------------------
function mostrarPanelDetalle(datos) {
  // Bloquear si hay modo especial activo (excepto hotspot 1 desde corte y hotspot 3 desde polea)
  const modoActivo = _modoCorteActivo || _modoPoleaActivo || _modoPrensa;
  const esHotspot1EnCorte = _modoCorteActivo && datos.id === 1;
  const esHotspot3EnPolea = _modoPoleaActivo && datos.id === 3;
  const esHotspot7EnPrensa = _modoPrensa && datos.id === 7;
  if (modoActivo && !esHotspot1EnCorte && !esHotspot3EnPolea && !esHotspot7EnPrensa) {
    if (_modoCorteActivo)  mostrarToast('Para acceder a otro componente, primero presione ✂ Ocultar corte');
    if (_modoPoleaActivo)  mostrarToast('Para acceder a otro componente, primero presione ⚙ Ocultar polea');
    if (_modoPrensa)       mostrarToast('Para acceder a otro componente, primero presione 🔩 Ocultar prensado');
    return;
  }
  if (hotspotActivo) hotspotActivo.classList.remove('activo');
  const etiqueta = document.querySelector('.hotspot-label[data-id="' + datos.id + '"]');
  if (etiqueta) { etiqueta.classList.add('activo'); hotspotActivo = etiqueta; }
  if (datos.nombre_cuerpo || (Array.isArray(datos.cuerpos_extra) && datos.cuerpos_extra.length > 0)) {
    restaurarColorCuerpos();
    if (datos.nombre_cuerpo) resaltarCuerpoSinRestaurar(datos.nombre_cuerpo);
    if (Array.isArray(datos.cuerpos_extra)) {
      datos.cuerpos_extra.forEach(function(nombre) { resaltarCuerpoSinRestaurar(nombre); });
    }
  }

  document.getElementById('panel-num').textContent       = datos.id;
  document.getElementById('panel-categoria').textContent = txL(datos, 'categoria').toUpperCase();
  document.getElementById('panel-nombre').textContent    = txL(datos, 'nombre');
  document.getElementById('panel-desc').textContent      = txL(datos, 'descripcion_corta');

  const contenedorSubtipos = document.getElementById('panel-subtipos');
  const contenedorSimple   = document.getElementById('panel-specs-simple');
  const imgPanel           = document.getElementById('panel-foto');

  if (datos.subtipos && datos.subtipos.length > 0) {
    if (imgPanel)         imgPanel.style.display = 'none';
    if (contenedorSimple) contenedorSimple.style.display = 'none';
    contenedorSubtipos.innerHTML = '';
    datos.subtipos.forEach(function (sub) {
      const divSub = document.createElement('div');
      divSub.className = 'subtipo';

      // ── Título ──────────────────────────────────────────
      const tit = document.createElement('div');
      tit.className = 'subtipo-titulo'; tit.textContent = txL(sub, 'titulo');
      divSub.appendChild(tit);

      // ── Descripción ─────────────────────────────────────
      if (sub.descripcion) {
        const desc = document.createElement('p');
        desc.className = 'subtipo-desc'; desc.textContent = txL(sub, 'descripcion');
        divSub.appendChild(desc);
      }

      // ── CASO ESPECIAL: sección informativa ──────────────────
      if (sub.tipo_especial === 'info_revestimiento') {
        const infoDiv = document.createElement('div');
        infoDiv.className = 'subtipo';
        const infoTit = document.createElement('div');
        infoTit.className = 'subtipo-titulo';
        infoTit.textContent = txL(sub, 'titulo');
        infoDiv.appendChild(infoTit);
        const infoDesc = document.createElement('p');
        infoDesc.className = 'subtipo-desc';
        infoDesc.innerHTML = (window.VIEWER_LANG === 'en')
          ? 'Pulley lagging increases friction, protects against wear and evacuates material/water. ' +
            'Ceramic rubber offers a higher friction coefficient (μ ≈ 0.4–0.5) than rubber alone, reducing belt tension according to Euler\u2019s equation ' +
            '(<span style="font-style:italic; font-weight:600;">T<sub>1</sub>/T<sub>2</sub> = e<sup>μθ</sup></span>). ' +
            'Lower tension means less load on splices, shafts and bearings, less heating and less slippage. ' +
            'Pure ceramic maximizes wear resistance, but is more aggressive on the belt. ' +
            'Lagging selection depends on the pulley position and the abrasiveness.'
          : 'El revestimiento de poleas aumenta la fricción, protege contra el desgaste y evacúa material/agua. ' +
            'El caucho cerámico ofrece mayor coeficiente de fricción (μ ≈ 0,4–0,5) que el solo caucho, reduciendo la tensión de banda según la ecuación de Euler ' +
            '(<span style="font-style:italic; font-weight:600;">T<sub>1</sub>/T<sub>2</sub> = e<sup>μθ</sup></span>). ' +
            'Menor tensión implica menos carga en empalmes, ejes y rodamientos, menos calentamiento y menos deslizamiento. ' +
            'El cerámico puro maximiza la resistencia al desgaste, pero es más agresivo con la banda. ' +
            'La selección del revestimiento depende de la posición de la polea y de la abrasividad.';
        infoDiv.appendChild(infoDesc);
        if (sub.nota) {
          const notaInfo = document.createElement('p');
          notaInfo.className = 'panel-desc';
          notaInfo.style.whiteSpace = 'pre-line';
          notaInfo.style.marginTop = '8px';
          notaInfo.textContent = txL(sub, 'nota');
          infoDiv.appendChild(notaInfo);
        }
        const btnSaber = document.createElement('button');
        btnSaber.className   = 'subtipo-btn';
        btnSaber.textContent = txUI('Quiero saber más →');
        // Abre el documento PDF en una pestaña nueva del navegador.
        // window.top asegura que se abra fuera del iframe del visualizador.
        btnSaber.onclick = function() {
          window.open('docs/revestimientos_poleas.pdf', '_blank', 'noopener');
        };
        // (botón de documento externo deshabilitado en esta versión)
        contenedorSubtipos.appendChild(infoDiv);
        return;
      }

      // ── CASO ESPECIAL: items_polea (hotspot 3) ───────────
      if (sub.items_polea && sub.items_polea.length > 0) {
        // Título RECUBRIMIENTOS eliminado según solicitud

        sub.items_polea.forEach(function(item, idx) {
          const fila = document.createElement('div');
          fila.className = 'item-kit-fila';

          const num = document.createElement('span');
          num.className = 'item-kit-num';
          num.textContent = (idx + 1) + '.';

          const texto = document.createElement('span');
          texto.className = 'item-kit-texto';
          texto.textContent = txL(item, 'texto');

          fila.appendChild(num);
          fila.appendChild(texto);

          // Botón Mostrar
          const btnM = document.createElement('button');
          btnM.className   = 'btn-mostrar btn-mostrar-polea';
          btnM.textContent = txUI('Mostrar');
          btnM.onclick     = (function(btnRef, cuerpos) {
            return function() {
              // 1. Cambiar cuerpos visibles inmediatamente
              if (window.beltViewer && window.beltViewer.activarVistaPolea)
                window.beltViewer.activarVistaPolea(cuerpos);

              // 2. Si Detalle polea no está activo, activarlo
              if (window.beltViewer && !window.beltViewer.estaModoPoleaActivo()) {
                if (typeof window.activarDetallePoleaDesdeViewer === 'function') {
                  // Guardar índice ANTES — todavía existe el btnRef en el DOM
                  const todosBtn = document.querySelectorAll('.btn-mostrar-polea');
                  const indice   = Array.from(todosBtn).indexOf(btnRef);
                  window.beltViewer._setIndiceMostrar(indice);

                  // activarDetallePoleaDesdeViewer recrea el panel (mostrarPanelDetalle)
                  // justo después el botón en posición `indice` es el nuevo btn del DOM
                  window.activarDetallePoleaDesdeViewer(cuerpos, function() {
                    // Al terminar animación: asegurar activo
                    const btns = document.querySelectorAll('.btn-mostrar-polea');
                    const i    = window.beltViewer._getIndiceMostrar();
                    if (btns[i]) {
                      document.querySelectorAll('.btn-mostrar-polea.activo').forEach(b => b.classList.remove('activo'));
                      btns[i].classList.add('activo');
                    }
                  });
                }
              } else {
                // Modo polea ya activo — solo marcar visualmente
                document.querySelectorAll('.btn-mostrar-polea.activo').forEach(b => b.classList.remove('activo'));
                btnRef.classList.add('activo');
              }
            };
          })(btnM, item.cuerpos);

          fila.appendChild(btnM);
          divSub.appendChild(fila);
        });

        // Nota imagen: del subtipo o del raíz en el primer subtipo items_polea
        const esPrimerSubPolea = datos.subtipos && (datos.subtipos.indexOf(sub) === 0);
        const notaPolea = sub.nota ? txL(sub,'nota') : (esPrimerSubPolea && datos.nota ? txL(datos,'nota') : null);
        if (notaPolea) {
          const notaP = document.createElement('p');
          notaP.className = 'panel-desc';
          notaP.style.marginTop = '10px';
          notaP.style.whiteSpace = 'pre-line';
          notaP.style.fontSize = '11px';
          notaP.style.color = 'var(--gris-apagado)';
          notaP.textContent = notaPolea;
          divSub.appendChild(notaP);
        }

        contenedorSubtipos.appendChild(divSub);
        return; // saltar el resto del forEach
      }

      // ── Botones Vista en corte / Detalle de partes ──────
      // Solo mostrar si el subtipo tiene vista_corte o vista_capas definidos
      const tieneVistas = sub.vista_corte || sub.vista_capas;
      const tituloNorm = sub.titulo.toLowerCase();
      const esCable    = tituloNorm.includes('cable');
      const vistaCorte = esCable ? 'cable_corte' : 'textil_corte';
      const vistaCapas = esCable ? 'cable_capas' : 'textil_capas';

      const grupoVistas = tieneVistas ? document.createElement('div') : null;
      if (grupoVistas) {
      grupoVistas.className = 'grupo-vistas';
      grupoVistas.dataset.grupo = esCable ? 'cable' : 'textil';

      const btnCorte = document.createElement('button');
      // Leer la vista objetivo desde window (seteada por index.html antes de abrir el panel)
      // Si coincide con este botón → marcar activo desde el inicio, sin flash
      const _vistaObj = window.vistaObjetivoCorte || (_modoCorteActivo ? 'textil_corte' : null);
      btnCorte.className = (_vistaObj === vistaCorte) ? 'btn-vista activo' : 'btn-vista';
      btnCorte.textContent = txUI('Vista en corte correa');
      btnCorte.dataset.vista = vistaCorte;

      const btnCapas = document.createElement('button');
      btnCapas.className = (_vistaObj === vistaCapas) ? 'btn-vista activo' : 'btn-vista';
      btnCapas.textContent = txUI('Vista en capas correa');
      btnCapas.dataset.vista = vistaCapas;

      // Función para desactivar botones Mostrar de TODOS los grupos
      function desactivarTodosMostrar() {
        document.querySelectorAll('.btn-mostrar.activo').forEach(b => b.classList.remove('activo'));
      }

      // Función auxiliar para activar corte si no está activo
      function asegurarCorteActivo(vistaObjetivo, callback) {
        if (_modoCorteActivo) {
          callback();
        } else {
          // Activar corte con vista objetivo, ejecutar callback inmediatamente.
          // _activandoCorteDesdePanel evita que activarDetalleCorte reconstruya
          // el panel (lo que pisaría el botón de vista elegido por el usuario).
          _vistaInicioCorte = vistaObjetivo;
          _activandoCorteDesdePanel = true;
          if (typeof window.toggleDetalleCorteExterno === 'function') {
            window.toggleDetalleCorteExterno();
          }
          _activandoCorteDesdePanel = false;
          // Ejecutar callback de inmediato — la vista ya se setea en activarDetalleCorte
          callback();
        }
      }

      btnCorte.onclick = (function(gv, vc) {
        return function() {
          // Limpiar TODOS los btn-vista (ambas secciones)
          document.querySelectorAll('.btn-vista.activo').forEach(b => b.classList.remove('activo'));
          btnCorte.classList.add('activo');
          desactivarTodosMostrar();
          asegurarCorteActivo(vc, function() {
            if (window.beltViewer) window.beltViewer.activarVista(vc);
          });
        };
      })(grupoVistas, vistaCorte);

      btnCapas.onclick = (function(gv, vl) {
        return function() {
          // Limpiar TODOS los btn-vista (ambas secciones)
          document.querySelectorAll('.btn-vista.activo').forEach(b => b.classList.remove('activo'));
          btnCapas.classList.add('activo');
          desactivarTodosMostrar();
          asegurarCorteActivo(vl, function() {
            if (window.beltViewer) window.beltViewer.activarVista(vl);
          });
        };
      })(grupoVistas, vistaCapas);

      if (grupoVistas) grupoVistas.appendChild(btnCorte);
      if (grupoVistas) grupoVistas.appendChild(btnCapas);
      } // fin if(tieneVistas)
      if (grupoVistas) divSub.appendChild(grupoVistas);

      // ── Lista de ítems con botones Mostrar ──────────────
      if (sub.items && sub.items.length > 0) {
        const listaTit = document.createElement('div');
        listaTit.className = 'panel-specs-titulo';
        listaTit.textContent = (window.VIEWER_LANG === 'en') ? 'SPLICING KIT ITEMS' : 'ÍTEMS DEL KIT DE EMPALME';
        divSub.appendChild(listaTit);

        sub.items.forEach(function(item, idx) {
          const fila = document.createElement('div');
          fila.className = 'item-kit-fila';

          const numSpan = document.createElement('span');
          numSpan.className = 'item-kit-num';
          numSpan.textContent = (idx + 1) + '.';

          const textoSpan = document.createElement('span');
          textoSpan.className = 'item-kit-texto';
          textoSpan.textContent = txL(item, 'texto');

          fila.appendChild(numSpan);
          fila.appendChild(textoSpan);

          // Botón Mostrar solo si el ítem tiene cuerpos_resaltar
          if (item.cuerpos_resaltar && item.cuerpos_resaltar.length > 0) {
            const btnMostrar = document.createElement('button');
            btnMostrar.className = 'btn-mostrar';
            btnMostrar.textContent = txUI('Mostrar');
            btnMostrar.dataset.cuerpos = JSON.stringify(item.cuerpos_resaltar);
            btnMostrar.dataset.grupo   = esCable ? 'cable' : 'textil';

             btnMostrar.onclick = (function(btn, cuerpos, gv, esC) {
               return function() {
                 // Marcar botón activo
                 document.querySelectorAll('.btn-mostrar.activo').forEach(b => b.classList.remove('activo'));
                 btn.classList.add('activo');

                 // Marcar btn-vista capas de este grupo como activo
                 if (gv) {
                   gv.querySelectorAll('.btn-vista').forEach(b => b.classList.remove('activo'));
                   const btnCapasGrupo = gv.querySelector('.btn-vista[data-vista$="_capas"]');
                   if (btnCapasGrupo) btnCapasGrupo.classList.add('activo');
                 }
                 // Desactivar vistas del otro grupo
                 document.querySelectorAll('.grupo-vistas').forEach(g => {
                   if (g !== gv) g.querySelectorAll('.btn-vista').forEach(b => b.classList.remove('activo'));
                 });

                 const vistaCapasObjetivo = esC ? 'cable_capas' : 'textil_capas';
                 const ejecutar = function() {
                   activarVista(vistaCapasObjetivo);
                   restaurarColorCuerpos();
                   cuerpos.forEach(function(nombre) { resaltarCuerpoSinRestaurar(nombre); });
                 };

                 // Marcar btn Mostrar activo inmediatamente
                 document.querySelectorAll('.btn-mostrar.activo').forEach(b => b.classList.remove('activo'));
                 btn.classList.add('activo');
                 // Marcar btn-vista capas activo inmediatamente
                 document.querySelectorAll('.btn-vista').forEach(function(b) {
                   b.classList.toggle('activo', b.dataset.vista === vistaCapasObjetivo);
                 });

                 if (!_modoCorteActivo) {
                   // Activar corte SIN reconstruir el panel
                   _vistaInicioCorte = vistaCapasObjetivo;
                   _activandoCorteDesdePanel = true; // señal para no reconstruir panel
                   if (typeof window.toggleDetalleCorteExterno === 'function') {
                     window.toggleDetalleCorteExterno();
                   } else {
                     const btnCorteUI = document.getElementById('btn-corte');
                     if (btnCorteUI) btnCorteUI.click();
                   }
                   _activandoCorteDesdePanel = false;
                   // Esperar animación para ejecutar cambio 3D
                   setTimeout(ejecutar, 5500);
                 } else {
                   ejecutar();
                 }
               };
             })(btnMostrar, item.cuerpos_resaltar, grupoVistas, esCable);

            fila.appendChild(btnMostrar);
          }

          divSub.appendChild(fila);
        });
      }

      // ── Imagen (al final, antes del botón ficha) ─────────
      // Imágenes del subtipo: soporta campo 'imagen' (string) e 'imagenes' (array)
      const listaImagenes = sub.imagenes
        ? sub.imagenes
        : sub.imagen ? [sub.imagen] : [];
      listaImagenes.forEach(function(src) {
        const img = document.createElement('img');
        img.className = 'subtipo-img';
        img.src = src;
        img.alt = sub.titulo;
        img.style.marginBottom = '6px';
        img.onerror = function() { this.style.display = 'none'; };
        divSub.appendChild(img);
      });

      // ── Nota imagen: del subtipo o del raíz en el último subtipo ──
      const esUltimoSub = datos.subtipos && (datos.subtipos.indexOf(sub) === datos.subtipos.length - 1);
      const notaTexto = sub.nota ? txL(sub,'nota') : (esUltimoSub && datos.nota ? txL(datos,'nota') : null);
      if (notaTexto) {
        const notaSub = document.createElement('p');
        notaSub.className = 'panel-desc';
        notaSub.style.marginTop = '10px';
        notaSub.style.whiteSpace = 'pre-line';
        notaSub.style.fontSize = '11px';
        notaSub.style.color = 'var(--gris-apagado)';
        notaSub.textContent = notaTexto;
        divSub.appendChild(notaSub);
      }

      // ── Botón ficha técnica ──────────────────────────────
      // (eliminado: ya no se muestra "Ver ficha técnica completa")

      contenedorSubtipos.appendChild(divSub);
    });
  } else {
    contenedorSubtipos.innerHTML = '';
    if (imgPanel) {
      if (datos.foto && !datos.items) {
        imgPanel.src     = datos.foto;
        imgPanel.onerror = function () { this.style.display = 'none'; };
        imgPanel.onload  = function () { this.style.display = 'block'; };
      } else {
        imgPanel.style.display = 'none';
        imgPanel.src = '';
      }
    }
    // Mostrar contenedor siempre; el botón azul fantasma se maneja ocultando solo el btn
    if (contenedorSimple) contenedorSimple.style.display = 'block';
    const tablaSpecs = document.getElementById('panel-specs');
    tablaSpecs.innerHTML = '';
    if (datos.specs) {
      Object.entries(datos.specs).forEach(function ([k, v]) {
        const fila = document.createElement('div');
        fila.className = 'spec-fila';
        fila.innerHTML = '<span class="spec-clave">' + k + '</span><span class="spec-valor">' + v + '</span>';
        tablaSpecs.appendChild(fila);
      });
    }
    // Lista de ítems con hover + grilla de imágenes
    // Limpiar duplicados antes de insertar
    ['lista-items-panel','grilla-imagenes','lista-items-tit'].forEach(function(cls) {
      const el = tablaSpecs.parentElement.querySelector('.' + cls);
      if (el) el.remove();
    });

    if (datos.items && datos.items.length > 0) {
      const imagenesItems = datos.items.map(function(it) { return it.imagen || null; });
      const tieneImagenes = imagenesItems.some(Boolean);

      // Grilla de imágenes
      var grillaDiv = null;
      var wrappers  = [];
      if (tieneImagenes) {
        grillaDiv = document.createElement('div');
        grillaDiv.className = 'grilla-imagenes lista-imagenes-panel';
        grillaDiv.style.flexDirection = 'column';
        grillaDiv.style.gap = '8px';
        grillaDiv.style.width = '100%';

        imagenesItems.forEach(function(src, i) {
          var wrap = document.createElement('div');
          wrap.className = 'grilla-img-wrap';
          wrap.style.width = '100%';
          wrap.dataset.idx = i;
          if (src) {
            var img = document.createElement('img');
            img.src = src;
            img.alt = datos.items[i].texto;
            img.className = 'grilla-img';

            img.onerror = function() { this.parentElement.style.display = 'none'; };
            wrap.appendChild(img);
          }
          grillaDiv.appendChild(wrap);
          wrappers.push(wrap);
        });

        // Igualar altura imágenes 1 y 2 esperando que ambas carguen
        function igualarAlturas() {
          var img1 = wrappers[0] ? wrappers[0].querySelector('img') : null;
          var img2 = wrappers[1] ? wrappers[1].querySelector('img') : null;
          if (!img1 || !img2) return;

          // Calcular altura natural de imagen 2 con el ancho que tendrá en fila 2
          // Imagen 2 en fila 1 tiene width = 1/3 del panel (igual que fila 2)
          var anchoImg2 = img2.offsetWidth;
          if (anchoImg2 === 0) return; // aún no renderizado

          // Altura proporcional de img2 dado su ancho actual
          var h2Natural = (img2.naturalHeight / img2.naturalWidth) * anchoImg2;

          // Aplicar esa misma altura a imagen 1
          img1.style.height   = h2Natural + 'px';
          img1.style.width    = 'auto';
          img1.style.maxWidth = '100%';

          // Fijar altura de imagen 2 igual
          img2.style.height   = h2Natural + 'px';
          img2.style.width    = 'auto';
          img2.style.maxWidth = '100%';
        }

        var img1 = wrappers[0] ? wrappers[0].querySelector('img') : null;
        var img2 = wrappers[1] ? wrappers[1].querySelector('img') : null;
        var cargadas = 0;
        function onLoad() {
          cargadas++;
          if (cargadas >= 2) igualarAlturas();
        }
        if (img1) {
          if (img1.complete) onLoad(); else img1.addEventListener('load', onLoad);
        }
        if (img2) {
          if (img2.complete) onLoad(); else img2.addEventListener('load', onLoad);
        }
      }

      // Título lista
      var listaTit = document.createElement('div');
      listaTit.className = 'panel-specs-titulo lista-items-tit';
      listaTit.textContent = (datos.titulo_items ? txL(datos, 'titulo_items') : (window.VIEWER_LANG === 'en' ? 'ITEMS' : 'ÍTEMS'));

      // Lista con hover
      var listaDiv = document.createElement('div');
      listaDiv.className = 'lista-items-panel';
      listaDiv.style.marginBottom = '10px';

      datos.items.forEach(function(item, idx) {
        var fila = document.createElement('div');
        fila.className = 'item-kit-fila item-lista-hover';

        var num = document.createElement('span');
        num.className = 'item-kit-num';
        num.textContent = (idx + 1) + '.';

        var texto = document.createElement('span');
        texto.className = 'item-kit-texto';
        texto.textContent = txL(item, 'texto');

        fila.appendChild(num);
        fila.appendChild(texto);
        listaDiv.appendChild(fila);

        // Hover → resaltar borde imagen correspondiente
        (function(fi, wi) {
          fi.addEventListener('mouseenter', function() {
            wrappers.forEach(function(w, j) { w.classList.toggle('resaltado', j === wi); });
          });
          fi.addEventListener('mouseleave', function() {
            wrappers.forEach(function(w) { w.classList.remove('resaltado'); });
          });
        })(fila, idx);
      });

      tablaSpecs.parentElement.insertBefore(listaTit, tablaSpecs);
      tablaSpecs.parentElement.insertBefore(listaDiv, tablaSpecs);
      if (grillaDiv) tablaSpecs.parentElement.insertBefore(grillaDiv, tablaSpecs);

       // Nota debajo — eliminar previa y reinsertar si existe
       tablaSpecs.parentElement.querySelectorAll('.nota-panel').forEach(function(el) { el.remove(); });
       if (datos.nota) {
         var notaDiv = document.createElement('p');
         notaDiv.className = 'panel-desc nota-panel';
         notaDiv.style.marginTop = '10px';
         notaDiv.style.whiteSpace = 'pre-line';
         notaDiv.style.fontSize = '11px';
         notaDiv.style.color = 'var(--gris-apagado)';
         notaDiv.textContent = txL(datos, 'nota');
         tablaSpecs.parentElement.insertBefore(notaDiv, tablaSpecs);
       }

    }
  }

  // ── Imagen única del panel (al final), si el hotspot define imagen_panel ──
  // Se renderiza igual para hotspots con subtipos o simples. Reemplaza
  // las imágenes por-item/por-subtipo cuando se quiere "una sola imagen".
  (function(){
    const cont = document.getElementById('panel-detalle');
    // Quitar una imagen de panel previa para no acumular
    cont.querySelectorAll('.imagen-panel-unica').forEach(function(el){ el.remove(); });
    if (datos.imagen_panel) {
      const img = document.createElement('img');
      img.className = 'subtipo-img imagen-panel-unica';
      img.src = datos.imagen_panel;
      img.alt = datos.nombre || '';
      img.style.width = '100%';
      img.style.marginTop = '12px';
      img.onerror = function(){ this.style.display = 'none'; };
      // Insertar dentro del cuerpo del panel (tras subtipos/specs)
      const cuerpo = document.getElementById('panel-subtipos').parentElement;
      cuerpo.appendChild(img);
    }
  })();
  // Botón de detalle corte — mostrar solo si el hotspot lo indica
  const contenedorBotonCorte = document.getElementById('panel-boton-corte');
  if (contenedorBotonCorte) {
    contenedorBotonCorte.style.display = datos.boton_corte ? 'block' : 'none';
  }
  const contenedorBotonPolea = document.getElementById('panel-boton-polea');
  if (contenedorBotonPolea) {
    contenedorBotonPolea.style.display = datos.boton_polea ? 'flex' : 'none';
  }
  const contenedorBotonPrensa = document.getElementById('panel-boton-prensa');
  if (contenedorBotonPrensa) {
    contenedorBotonPrensa.style.display = (datos.id === 7) ? 'flex' : 'none';
  }
  // Mover cámara si el hotspot tiene posición definida
  if (datos.id && CAM_HOTSPOTS[datos.id]) moverCamaraHotspot(datos.id);

  document.getElementById('panel-detalle').classList.add('visible');
  _hotspotAbierto = datos;
  // Esconder la barra de títulos hacia la izquierda (sincronizada con el panel)
  mostrarBarraTitulos(false);
}
window.mostrarPanelDetalle = mostrarPanelDetalle;

// -------------------------------------------------------------
// PARTE 10 — CERRAR PANEL
// -------------------------------------------------------------
// Mover cámara suavemente al abrir hotspot (sin bloqueo permanente, 2s)
function moverCamaraHotspot(id) {
  const cam = CAM_HOTSPOTS[id];
  if (!cam) return;
  controls.enabled = false;
  animarCamara(
    camera.position.clone(), controls.target.clone(),
    new THREE.Vector3(cam.pos.x, cam.pos.y, cam.pos.z),
    new THREE.Vector3(cam.target.x, cam.target.y, cam.target.z),
    2000,
    function() { controls.enabled = true; }
  );
}

function cerrarPanel(forzar) {
  // Mostrar mensaje si algún modo especial está activo
  if ((_modoCorteActivo || _modoPoleaActivo || _modoPrensa) && !forzar) {
    if (_modoCorteActivo)  mostrarToast('Presione botón ✂ Ocultar corte para cerrar el panel correctamente');
    if (_modoPoleaActivo)  mostrarToast('Presione botón ⚙ Ocultar polea para cerrar el panel correctamente');
    if (_modoPrensa)       mostrarToast('Presione botón 🔩 Ocultar prensado para cerrar el panel correctamente');
    return;
  }
  document.getElementById('panel-detalle').classList.remove('visible');
  _hotspotAbierto = null;
  // Reaparece la barra de títulos (sincronizada con el cierre del panel)
  mostrarBarraTitulos(true);
  if (hotspotActivo) { hotspotActivo.classList.remove('activo'); hotspotActivo = null; }
  restaurarColorCuerpos();
}
window.cerrarPanel = cerrarPanel;

// -------------------------------------------------------------
// PARTE 11 — RESALTAR / RESTAURAR CUERPOS
// -------------------------------------------------------------
function resaltarCuerpoSinRestaurar(nombreCuerpo) {
  const _nbanda  = [TEXTURA_CONFIG.nombreBanda, TEXTURA_CONFIG.nombreParche];
  const _esBanda = _nbanda.includes(nombreCuerpo);
  [modeloCargado, modeloBanda, modeloEnsamble, modeloEnsambleCorte, modeloBandaCorte].forEach(function (modelo) {
    if (!modelo) return;
    modelo.traverse(function (obj) {
      if (!obj.isMesh) return;
      const debeResaltar = obj.name === nombreCuerpo || (_esBanda && _nbanda.includes(obj.name));
      if (debeResaltar) {
        // Guardar material original si no está guardado
        if (!materialesOriginales.has(obj.uuid)) {
          materialesOriginales.set(obj.uuid, obj.material);
        }
        obj.material = obj.material.clone();
        obj.material.color.copy(COLOR_SELECCIONADO);
        obj.material.emissive          = new THREE.Color(0xF5D78E);
        obj.material.emissiveIntensity = 0.12;
        cuerpoActivo = obj;
      }
    });
  });
}

function resaltarCuerpo(nombreCuerpo) {
  if (!modeloCargado) return;
  restaurarColorCuerpos();
  resaltarCuerpoSinRestaurar(nombreCuerpo);
}

function restaurarColorCuerpos() {
  [modeloCargado, modeloBanda, modeloEnsamble, modeloEnsambleCorte, modeloBandaCorte].forEach(function (modelo) {
    if (!modelo) return;
    modelo.traverse(function (obj) {
      if (obj.isMesh && materialesOriginales.has(obj.uuid))
        obj.material = materialesOriginales.get(obj.uuid).clone();
    });
  });
  cuerpoActivo = null;
}

// -------------------------------------------------------------
// PARTE 12 — CLIC EN EL CANVAS
// -------------------------------------------------------------
renderer.domElement.addEventListener('click', function (evento) {
  const rect = renderer.domElement.getBoundingClientRect();
  mouse.x =  ((evento.clientX - rect.left) / rect.width)  * 2 - 1;
  mouse.y = -((evento.clientY - rect.top)  / rect.height) * 2 + 1;
  raycaster.setFromCamera(mouse, camera);

  if (modeloCargado || modeloBanda) {
    const meshesDelModelo = [];
    if (modeloCargado)       modeloCargado.traverse(function (obj)       { if (obj.isMesh && obj.visible) meshesDelModelo.push(obj); });
    if (modeloBanda)         modeloBanda.traverse(function (obj)         { if (obj.isMesh && obj.visible) meshesDelModelo.push(obj); });
    if (modeloEnsambleCorte) modeloEnsambleCorte.traverse(function (obj) { if (obj.isMesh && obj.visible) meshesDelModelo.push(obj); });
    if (modeloBandaCorte)    modeloBandaCorte.traverse(function (obj)    { if (obj.isMesh && obj.visible) meshesDelModelo.push(obj); });

    const intersecciones = raycaster.intersectObjects(meshesDelModelo, false);

    if (intersecciones.length === 0) {
      if (_modoPrensa) {
        mostrarToast('Presione 🔩 Ocultar prensado para tener acceso al visualizador');
      } else if (_modoPoleaActivo) {
        mostrarToast('Presione  ⚙ Ocultar polea para tener acceso al visualizador');
      } else if (_modoCorteActivo) {
        mostrarToast('Presionar botón ✂ Ocultar corte para tener acceso al visualizador');
      } else {
        restaurarColorCuerpos();
        if (hotspotActivo) { hotspotActivo.classList.remove('activo'); hotspotActivo = null; }
        cerrarPanel();
      }
      return;
    }

    const _nombresBanda = [TEXTURA_CONFIG.nombreBanda, TEXTURA_CONFIG.nombreParche];
    const _hitBanda     = intersecciones.find(h => _nombresBanda.includes(h.object.name));
    const cuerpoTocado  = _hitBanda ? _hitBanda.object : intersecciones[0].object;
    const punto         = _hitBanda ? _hitBanda.point  : intersecciones[0].point;

    // ── Bloquear clic en cuerpos con polea o prensa activo ─────
    if (_modoPoleaActivo) {
      mostrarToast('Presione ⚙ Ocultar polea para tener acceso al visualizador');
      return;
    }
    if (_modoPrensa) {
      mostrarToast('Presione 🔩 Ocultar prensado para tener acceso al visualizador');
      return;
    }

    // ── Toast si hay modo polea o prensa activo ────────────
    if (_modoPoleaActivo) {
      mostrarToast('Presione ⚙ Ocultar polea para tener acceso al visualizador');
      return;
    }
    if (_modoPrensa) {
      mostrarToast('Presione 🔩 Ocultar prensado para tener acceso al visualizador');
      return;
    }

    // Bloquear raycasting para otros casos (prensa en animación etc.)
    if (_raycastBloqueado) return;

    // ── Raycasting en modo corte ─────────────────────────
    if (_modoCorteActivo) {
      // Detalle de partes → bloquear clics en cuerpos
      if (_vistaActual && _vistaActual.endsWith('_capas')) {
        mostrarToast('Presionar botón ✂ Ocultar corte para tener acceso al visualizador');
        return;
      }
      // Vista en corte → raycasting por grupos con etiqueta
      const grupoRay = GRUPOS_RAYCASTING_CORTE.find(g => g.cuerpos.includes(cuerpoTocado.name));
      if (grupoRay) {
        restaurarColorCuerpos();
        if (modeloEnsambleCorte) {
          modeloEnsambleCorte.traverse(o => {
            if (o.isMesh && grupoRay.cuerpos.includes(o.name)) {
              o.material = o.material.clone();
              o.material.color.copy(COLOR_SELECCIONADO);
              o.material.emissive          = new THREE.Color(0xF5D78E);
              o.material.emissiveIntensity = 0.12;
            }
          });
        }
        mostrarToast(grupoRay.etiqueta);
        return;
      }
      // Cuerpo en modo corte pero no raycasting → ignorar
      if (TODOS_CUERPOS_VISTAS.includes(cuerpoTocado.name)) return;
    }

    // ── Raycasting grupos de polines ─────────────────────────
    if (['Polin_10','Polin_11','Polin_12'].includes(cuerpoTocado.name) && _gruposPolines) {
      const grupoPolines = _gruposPolines.find(function(g) {
        return g.includes(cuerpoTocado);
      });
      if (grupoPolines) {
        // Abrir panel hotspot 9
        const datosPolines = datosHotspots.find(function(h) { return h.id === 9; });
        if (datosPolines) mostrarPanelDetalle(datosPolines);
        // Resaltar DESPUÉS de mostrar panel (mostrarPanelDetalle llama restaurarColorCuerpos)
        restaurarColorCuerpos();
        grupoPolines.forEach(function(m) {
          m.material = m.material.clone();
          m.material.color.copy(COLOR_SELECCIONADO);
          m.material.emissive          = new THREE.Color(0xF5D78E);
          m.material.emissiveIntensity = 0.12;
          cuerpoActivo = m;
        });
        return;
      }
    }

    const datosAsociados = datosHotspots.find(h => {
      if (h.nombre_cuerpo === cuerpoTocado.name) return true;
      if (h.nombre_cuerpo_extra === cuerpoTocado.name) return true;
      if (Array.isArray(h.cuerpos_extra) && h.cuerpos_extra.includes(cuerpoTocado.name)) return true;
      return false;
    });

    if (datosAsociados) {
      mostrarPanelDetalle(datosAsociados);
    } else {
      if (_nombresBanda.includes(cuerpoTocado.name)) {
        const datosBanda = datosHotspots.find(h => h.id === 1);
        if (datosBanda) { mostrarPanelDetalle(datosBanda); return; }
      }
      restaurarColorCuerpos();
      if (hotspotActivo) { hotspotActivo.classList.remove('activo'); hotspotActivo = null; }
      cuerpoTocado.material = cuerpoTocado.material.clone();
      cuerpoTocado.material.color.copy(COLOR_SELECCIONADO);
      cuerpoTocado.material.emissive          = new THREE.Color(0xF5D78E);
      cuerpoTocado.material.emissiveIntensity = 0.15;
      cuerpoActivo = cuerpoTocado;
      mostrarToast('Cuerpo: "' + (cuerpoTocado.name || 'sin nombre') + '" — sin hotspot asignado');
    }
  }
});

// -------------------------------------------------------------
// PARTE 13 — ACTUALIZAR ETIQUETAS
// -------------------------------------------------------------
function actualizarEtiquetas() {
  const rect = renderer.domElement.getBoundingClientRect();
  hotspotsMeshes.forEach(function (hs) {
    const el  = hs.etiqueta;
    const pos = hs.posicion3D.clone().project(camera);
    if (pos.z > 1) { el.style.display = 'none'; return; }
    const px = (( pos.x + 1) / 2) * rect.width  + rect.left;
    const py = ((-pos.y + 1) / 2) * rect.height + rect.top;
    el.style.display = 'flex';
    el.style.left    = (px - 18) + 'px';
    el.style.top     = (py - 18) + 'px';
  });
}

// -------------------------------------------------------------
// PARTE 13B — ANIMACIÓN DEL PARCHE
// -------------------------------------------------------------
function iniciarMovimientoParche() {
  if (!modeloCargado) { console.warn('iniciarMovimientoParche: modelo no cargado.'); return; }
  let meshParche = null;
  const modeloABuscar = modeloBanda || modeloCargado;
  modeloABuscar.traverse(function (obj) {
    if (obj.isMesh && obj.name === TEXTURA_CONFIG.nombreParche) meshParche = obj;
  });
  if (!meshParche) { console.warn('⚠ Mesh parche no encontrado:', TEXTURA_CONFIG.nombreParche); return; }
  let mat = Array.isArray(meshParche.material) ? meshParche.material[0] : meshParche.material;
  if (!mat.map) { console.warn('⚠ Material sin textura (map)'); return; }

  _texturaParche      = mat.map;
  _movimientoActivo   = true;
  _rutinaCorriendo    = true; // bloquear hasta que termine o se suelte
  _distanciaRecorrida = 0;
  _buscandoMultiplo   = false;
  _multiploDestino    = 0;
  _offsetInicial      = mat.map.offset.x;

  iniciarRotacionPoleas();

  _texturaParche.wrapS = THREE.RepeatWrapping;
  _texturaParche.wrapT = THREE.RepeatWrapping;
  _texturaParche.needsUpdate = true;
}

// -------------------------------------------------------------
// ROTACIÓN DE POLEAS
// -------------------------------------------------------------
function iniciarRotacionPoleas() {
  if (!modeloCargado) return;
  if (_pivotesPoleas.length > 0) return;

  POLEAS_CONFIG.nombres.forEach(function (nombre, idx) {
    let meshPolea = null;
    modeloCargado.traverse(function (obj) { if (obj.isMesh && obj.name === nombre) meshPolea = obj; });
    if (!meshPolea) { console.warn('⚠ Polea no encontrada:', nombre); return; }

    const centro = POLEAS_CONFIG.centros[idx];
    const pivote = new THREE.Group();
    pivote.position.set(centro.x, centro.y, centro.z);

    const escalaM = new THREE.Vector3();
    meshPolea.getWorldScale(escalaM);
    const escalaReal = escalaM.x;
    pivote.scale.setScalar(escalaReal);

    const padreOriginal   = meshPolea.parent;
    const posicionMundial = new THREE.Vector3();
    meshPolea.getWorldPosition(posicionMundial);

    scene.add(pivote);
    padreOriginal.remove(meshPolea);
    pivote.add(meshPolea);
    meshPolea.position.set(
      (posicionMundial.x - centro.x) / escalaReal,
      (posicionMundial.y - centro.y) / escalaReal,
      (posicionMundial.z - centro.z) / escalaReal
    );
    _pivotesPoleas.push(pivote);
  });
}

function detenerMovimientoParche() {
  if (!_movimientoActivo) return;
  const paso     = 1.000;
  const multiplo = Math.ceil(_distanciaRecorrida / paso) * paso;
  _multiploDestino  = multiplo <= _distanciaRecorrida ? _distanciaRecorrida + paso : multiplo;
  _movimientoActivo = false;
  _buscandoMultiplo = true;
  _rutinaCorriendo  = true; // bloquear hasta que termine el ciclo
}

function reanudarMovimientoParche() { _completandoCiclo = false; _movimientoActivo = true; }

// -------------------------------------------------------------
// PARTE 14 — LOOP DE ANIMACIÓN
// -------------------------------------------------------------
function animar() {
  requestAnimationFrame(animar);
  controls.update();

  if (_pivote && _rotacionActiva)
    _pivote.rotation[ROTACION_CONFIG.eje] += ROTACION_CONFIG.velocidad;

  if (_pivotesPoleas.length > 0 && (_movimientoActivo || _buscandoMultiplo)) {
    _pivotesPoleas.forEach(function (piv) {
      piv.rotation[POLEAS_CONFIG.eje] += POLEAS_CONFIG.velocidad;
    });
  }

  if (_texturaParche && (_movimientoActivo || _buscandoMultiplo)) {
    _texturaParche.offset.x += TEXTURA_CONFIG.velocidadU;
    _distanciaRecorrida     += TEXTURA_CONFIG.velocidadU;

    if (_buscandoMultiplo && _distanciaRecorrida >= _multiploDestino) {
      _texturaParche.offset.x = _offsetInicial;
      _movimientoActivo       = false;
      _buscandoMultiplo       = false;
      _distanciaRecorrida     = 0;
      _multiploDestino        = 0;
      const btnAnim = document.getElementById('btn-animacion');
      if (btnAnim) { btnAnim.classList.remove('activo'); btnAnim.textContent = txUI('▶ Animación'); btnAnim.dataset.textoEs = '▶ Animación'; btnAnim.title = 'Iniciar animación de la banda'; }
      if (typeof window.animacionActiva !== 'undefined') window.animacionActiva = false;
      _rutinaCorriendo = false; // desbloquear botones
    }
  }

  actualizarEtiquetas();
  renderer.render(scene, camera);
}
requestAnimationFrame(animar);

// -------------------------------------------------------------
// PARTE 15 — RESIZE
// -------------------------------------------------------------
// Ajusta cámara y renderer al tamaño actual del canvas. Protege contra
// tamaño 0 (que ocurre si el iframe se inicializa mientras su contenedor
// está oculto): en ese caso no toca nada y espera a tener tamaño real.
function ajustarTamano() {
  const ancho = canvasArea.offsetWidth;
  const alto  = canvasArea.offsetHeight;
  if (ancho === 0 || alto === 0) return;   // aún sin tamaño real
  camera.aspect = ancho / alto;
  camera.updateProjectionMatrix();
  renderer.setSize(ancho, alto);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
}
window.addEventListener('resize', ajustarTamano);
// El cambio display:none -> visible del contenedor padre NO dispara
// 'resize', pero sí cambia el tamaño del canvas. Un ResizeObserver lo
// detecta y reajusta cámara+renderer (causa raíz del fallo en el primer
// ingreso al visualizador, que antes solo se arreglaba recargando).
if (typeof ResizeObserver !== 'undefined') {
  new ResizeObserver(function () { ajustarTamano(); }).observe(canvasArea);
}

// -------------------------------------------------------------
// PARTE 16 — TOAST
// -------------------------------------------------------------
function mostrarToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = (typeof txUI === 'function') ? txUI(msg) : msg;
  t.classList.add('visible');
  clearTimeout(mostrarToast._timer);
  mostrarToast._timer = setTimeout(() => t.classList.remove('visible'), 2500);
}
window.mostrarToast = mostrarToast;

// -------------------------------------------------------------
// DETALLE PRENSA
// -------------------------------------------------------------

const SECUENCIA_PRENSA = [
  { nombres: ['estructura_soporte_prensa'] },
  { nombres: ['Estructura_prensa_1'] },
  { nombres: ['Estructura_prensa_3'] },
  { nombres: ['Estructura_prensa_5'] },
  { nombres: ['Estructura_prensa_7'] },
  { nombres: ['Estructura_prensa_9'] },
  { nombres: ['plancha_gruesa_03','plancha_gruesa_02','plancha_gruesa_04','plancha_gruesa_01_2','plancha_gruesa_01_3'] },
  { nombres: ['plancha_gruesa_03_1','plancha_gruesa_02_1','plancha_gruesa_04_1','plancha_gruesa_01_4','plancha_gruesa_01_5'] },
  { nombres: ['guatero'] },
  { nombres: ['plancha_presion'] },
  { nombres: ['Estructura_prensa'] },
  { nombres: ['Estructura_prensa_2'] },
  { nombres: ['Estructura_prensa_4'] },
  { nombres: ['Estructura_prensa_6'] },
  { nombres: ['Estructura_prensa_8'] },
  { grupos: [
    { nombres: ['Seguro_prensa','Seguro_prensa_1','Pasador_prensa_1'],  dz: -1 },
    { nombres: ['Seguro_prensa_2','Seguro_prensa_3','Pasador_prensa'],  dz: +1 },
  ]},
  { grupos: [
    { nombres: ['Seguro_prensa_4','Seguro_prensa_5','Pasador_prensa_3'],  dz: -1 },
    { nombres: ['Seguro_prensa_6','Seguro_prensa_7','Pasador_prensa_2'],  dz: +1 },
  ]},
  { grupos: [
    { nombres: ['Seguro_prensa_8','Seguro_prensa_9','Pasador_prensa_5'],   dz: -1 },
    { nombres: ['Seguro_prensa_10','Seguro_prensa_11','Pasador_prensa_4'], dz: +1 },
  ]},
  { grupos: [
    { nombres: ['Seguro_prensa_12','Seguro_prensa_13','Pasador_prensa_7'], dz: -1 },
    { nombres: ['Seguro_prensa_14','Seguro_prensa_15','Pasador_prensa_6'], dz: +1 },
  ]},
  { grupos: [
    { nombres: ['Seguro_prensa_16','Seguro_prensa_17','Pasador_prensa_9'], dz: -1 },
    { nombres: ['Seguro_prensa_18','Seguro_prensa_19','Pasador_prensa_8'], dz: +1 },
  ]},
];

function getMeshPrensa(nombre) {
  let res = null;
  modeloEnsamble.traverse(o => { if (o.isMesh && o.name === nombre) res = o; });
  return res;
}

function animarTrasladoPrensa(meshes, dz, duracion) {
  const posOrig = meshes.map(m => m.position.clone());
  meshes.forEach(m => { m.position.z += dz; m.visible = true; });
  let inicio = null;
  function paso(ahora) {
    if (inicio === null) inicio = ahora;
    const t    = Math.min((ahora - inicio) / duracion, 1);
    const ease = t < 0.5 ? 2*t*t : -1+(4-2*t)*t;
    meshes.forEach((m, i) => {
      m.position.z = posOrig[i].z + dz * (1 - ease);
    });
    if (t < 1) { const id = requestAnimationFrame(paso); _animPrensaIds.push(id); }
  }
  const id = requestAnimationFrame(paso);
  _animPrensaIds.push(id);
}

function activarDetallePrensa() {
  _modoPrensa        = true;
  _raycastBloqueado  = true;
  restaurarColorCuerpos();
  _rutinaCorriendo   = true;

  // Abrir panel hotspot 7 sin resalte de cuerpos
  const datosH7 = datosHotspots.find(function(h) { return h.id === 7; });
  if (datosH7) {
    mostrarPanelDetalle(datosH7);
    restaurarColorCuerpos(); // limpiar resalte que pudo aplicar mostrarPanelDetalle
  }

  _camPosAnterior    = camera.position.clone();
  _camTargetAnterior = controls.target.clone();

  // Tras 2s: ocultar cuerpos y restaurar posición original (para que la secuencia parta desde ahí)
  setTimeout(function() {
    if (!_modoPrensa) return;
    modeloEnsamble.traverse(function(obj) {
      if (obj.isMesh) {
        const posInicial = materialesOriginales.get(obj.uuid + '_posInicial');
        if (posInicial !== undefined) {
          obj.position.copy(posInicial);
          obj.visible = false;
        }
      }
    });
  }, 2000);

  const posInicio    = camera.position.clone();
  const targetInicio = controls.target.clone();
  const posFin       = new THREE.Vector3(CAM_PRENSA.pos.x,    CAM_PRENSA.pos.y,    CAM_PRENSA.pos.z);
  const targetFin    = new THREE.Vector3(CAM_PRENSA.target.x, CAM_PRENSA.target.y, CAM_PRENSA.target.z);
  const durCam       = 2500;
  let inicioCam      = null;
  controls.enabled   = false;
  if (_camAnimId) { cancelAnimationFrame(_camAnimId); _camAnimId = null; }
  suspenderDamping();

  function moverCam(ahora) {
    if (inicioCam === null) inicioCam = ahora;
    const t    = Math.min((ahora - inicioCam) / durCam, 1);
    const ease = t < 0.5 ? 2*t*t : -1+(4-2*t)*t;
    camera.position.lerpVectors(posInicio, posFin, ease);
    controls.target.lerpVectors(targetInicio, targetFin, ease);
    controls.update();
    if (t < 1) { _camAnimId = requestAnimationFrame(moverCam); }
    else { _camAnimId = null; restaurarDamping(); controls.enabled = false; iniciarSecuenciaPrensa(); }
  }
  // Sincronizar botón header tras un frame para que el DOM esté listo
  _camAnimId = requestAnimationFrame(moverCam);
}

function iniciarSecuenciaPrensa() {
  let delay = 0;
  const intervalo = 200;
  SECUENCIA_PRENSA.forEach(function(paso) {
    setTimeout(function() {
      if (!_modoPrensa) return;
      if (paso.grupos) {
        paso.grupos.forEach(function(g) {
          const meshes = g.nombres.map(n => getMeshPrensa(n)).filter(Boolean);
          animarTrasladoPrensa(meshes, g.dz, 1000);
        });
      } else {
        paso.nombres.forEach(function(nombre) {
          const m = getMeshPrensa(nombre);
          if (m) m.visible = true;
        });
      }
    }, delay);
    delay += intervalo;
  });
  setTimeout(function() { _rutinaCorriendo = false; }, delay + 1200);
}

function desactivarDetallePrensa() {
  _modoPrensa       = false;
  _raycastBloqueado = false;
  _rutinaCorriendo = true;
  _animPrensaIds.forEach(id => cancelAnimationFrame(id));
  _animPrensaIds = [];

  // Restaurar posición desplazada inicial y hacer visibles
  modeloEnsamble.updateMatrixWorld(true);
  SECUENCIA_PRENSA.forEach(function(paso) {
    const lista = paso.grupos
      ? paso.grupos.flatMap(function(g) { return g.nombres; })
      : paso.conjuntos
        ? paso.conjuntos.map(function(c) { return c.nombre; })
        : paso.nombres;
    lista.forEach(function(nombre) {
      const m = getMeshPrensa(nombre);
      if (m) {
        // Partir de posición original del GLB
        const posOrigVec = materialesOriginales.get(m.uuid + '_posX');
        if (posOrigVec) {
          m.position.copy(posOrigVec);
          // Aplicar desplazamiento mundial (-1.3 X, +2.3 Z)
          const posMundo = new THREE.Vector3();
          m.getWorldPosition(posMundo);
          posMundo.x += -1.3;
          posMundo.z +=  2.3;
          if (m.parent) m.position.copy(m.parent.worldToLocal(posMundo));
        }
        m.visible = true;
      }
    });
  });

  if (!_camPosAnterior) { controls.enabled = true; _rutinaCorriendo = false; return; }
  const posInicio    = camera.position.clone();
  const targetInicio = controls.target.clone();
  const posFin       = _camPosAnterior.clone();
  const targetFin    = _camTargetAnterior.clone();
  const duracion     = 3000;
  let inicio       = null;
  suspenderDamping();

  function paso(ahora) {
    if (inicio === null) inicio = ahora;
    const t    = Math.min((ahora - inicio) / duracion, 1);
    const ease = t < 0.5 ? 2*t*t : -1+(4-2*t)*t;
    camera.position.lerpVectors(posInicio, posFin, ease);
    controls.target.lerpVectors(targetInicio, targetFin, ease);
    controls.update();
    if (t < 1) { _camAnimId = requestAnimationFrame(paso); }
    else {
      _camAnimId         = null;
      restaurarDamping();
      controls.enabled   = true;
      _rutinaCorriendo   = false;
      _camPosAnterior    = null;
      _camTargetAnterior = null;
    }
  }
  _camAnimId = requestAnimationFrame(paso);
}

// -------------------------------------------------------------
// DETALLE POLEA
// -------------------------------------------------------------
function activarDetallePolea(cuerposIniciales) {
  _raycastBloqueado = true;
  _modoPoleaActivo = true;
  _rutinaCorriendo  = true;

  // Token de esta activación: invalida cualquier animación de polea
  // anterior que todavía tuviera un cuadro pendiente (evita que dos
  // activaciones rápidas dejen las poleas 07_1/07_2 superpuestas).
  _poleaAnimToken++;
  const _miToken = _poleaAnimToken;

  // Determinar qué poleas deben quedar visibles
  const _cuerposObjetivo = (cuerposIniciales && cuerposIniciales.length > 0)
    ? cuerposIniciales
    : ['Polea_rec_07_1','Polea_rec_07_2'];

  // Fijar la visibilidad correcta de las poleas YA (no esperar al final
  // de la animación de cámara). Así nunca quedan poleas de más encendidas
  // y superpuestas durante los 3 s del desplazamiento de cámara.
  activarVistaPolea(_cuerposObjetivo);

  // Guardar posición actual
  _camPosAnterior    = camera.position.clone();
  _camTargetAnterior = controls.target.clone();

  // Abrir panel hotspot 3 sin resalte de cuerpos
  const datosH3 = datosHotspots.find(h => h.id === 3);
  if (datosH3) {
    mostrarPanelDetalle(datosH3);
    restaurarColorCuerpos();
    // Restaurar colores DESPUÉS de abrir panel (que resalta poleas por defecto)
    restaurarColorCuerpos();
    // Marcar el botón Mostrar activo inmediatamente tras recrear el panel
    if (_indiceMostrarPolea >= 0) {
      const botones = document.querySelectorAll('.btn-mostrar-polea');
      if (botones[_indiceMostrarPolea]) {
        botones[_indiceMostrarPolea].classList.add('activo');
      }
    }
  }

  // Mover cámara a posición polea en 5 segundos
  if (_camAnimId) { cancelAnimationFrame(_camAnimId); _camAnimId = null; }
  const posInicio    = camera.position.clone();
  const targetInicio = controls.target.clone();
  const posFin       = new THREE.Vector3(CAM_POLEA.pos.x,    CAM_POLEA.pos.y,    CAM_POLEA.pos.z);
  const targetFin    = new THREE.Vector3(CAM_POLEA.target.x, CAM_POLEA.target.y, CAM_POLEA.target.z);
  const duracion     = 3000;
  let inicio       = null;
  controls.enabled   = false;
  _camPosCorriendo   = true;
  suspenderDamping();

  function paso(ahora) {
    if (inicio === null) inicio = ahora;
    const t    = Math.min((ahora - inicio) / duracion, 1);
    const ease = t < 0.5 ? 2*t*t : -1 + (4 - 2*t) * t;
    camera.position.lerpVectors(posInicio, posFin, ease);
    controls.target.lerpVectors(targetInicio, targetFin, ease);
    controls.update();
    if (t < 1) {
      _camAnimId = requestAnimationFrame(paso);
    } else {
      _camAnimId       = null;
      _camPosCorriendo = false;
      _rutinaCorriendo = false;
      restaurarDamping();
      // Si entretanto se inició otra activación de polea, abortar: el
      // estado lo gobierna la activación más reciente.
      if (_miToken !== _poleaAnimToken) { controls.enabled = false; return; }
      // Ocultar banda al llegar a destino
      if (modeloBanda) modeloBanda.traverse(o => { if (o.isMesh) o.visible = false; });
      // Reafirmar las poleas visibles (ya se fijaron al inicio)
      activarVistaPolea(_cuerposObjetivo);
      // Mantener controles bloqueados
      controls.enabled = false;
    }
  }
  _camAnimId = requestAnimationFrame(paso);
}

function desactivarDetallePolea() {
  _raycastBloqueado = false;
  _modoPoleaActivo = false;
  _rutinaCorriendo  = true;
  if (_camAnimId) { cancelAnimationFrame(_camAnimId); _camAnimId = null; }

  // Restaurar poleas al estado por defecto
  activarVistaPolea(['Polea_rec_07_1','Polea_rec_07_2']);
  // Limpiar botones Mostrar polea visualmente
  document.querySelectorAll('.btn-mostrar-polea.activo').forEach(b => b.classList.remove('activo'));
  // Restaurar banda
  if (modeloBanda) modeloBanda.traverse(o => { if (o.isMesh) o.visible = true; });

  // Retornar cámara
  if (!_camPosAnterior) { controls.enabled = true; _rutinaCorriendo = false; return; }
  const posInicio    = camera.position.clone();
  const targetInicio = controls.target.clone();
  const posFin       = _camPosAnterior.clone();
  const targetFin    = _camTargetAnterior.clone();
  const duracion     = 5000;
  let inicio       = null;
  controls.enabled   = false;
  suspenderDamping();

  function paso(ahora) {
    if (inicio === null) inicio = ahora;
    const t    = Math.min((ahora - inicio) / duracion, 1);
    const ease = t < 0.5 ? 2*t*t : -1 + (4 - 2*t) * t;
    camera.position.lerpVectors(posInicio, posFin, ease);
    controls.target.lerpVectors(targetInicio, targetFin, ease);
    controls.update();
    if (t < 1) {
      _camAnimId = requestAnimationFrame(paso);
    } else {
      _camAnimId         = null;
      restaurarDamping();
      controls.enabled   = true;
      _rutinaCorriendo   = false;
      _camPosAnterior    = null;
      _camTargetAnterior = null;
    }
  }
  _camAnimId = requestAnimationFrame(paso);
}

// -------------------------------------------------------------
// PARTE 17 — ANIMACIÓN DE CÁMARA
// -------------------------------------------------------------
function iniciarMovCamCorte() {
  // Cancelar animación anterior si existe
  if (_camAnimId) { cancelAnimationFrame(_camAnimId); _camAnimId = null; }

  const posInicio    = camera.position.clone();
  const targetInicio = controls.target.clone();
  const posFin       = new THREE.Vector3(CAM_CORTE.pos.x,    CAM_CORTE.pos.y,    CAM_CORTE.pos.z);
  const targetFin    = new THREE.Vector3(CAM_CORTE.target.x, CAM_CORTE.target.y, CAM_CORTE.target.z);

   const duracion = 3500; // 3.5 segundos
  let inicio   = null;

  // Deshabilitar controles durante el movimiento
  controls.enabled = false;
  suspenderDamping();

  function paso(ahora) {
    if (inicio === null) inicio = ahora;
    const t    = Math.min((ahora - inicio) / duracion, 1);
    const ease = t < 0.5 ? 2*t*t : -1 + (4 - 2*t) * t;

    camera.position.lerpVectors(posInicio, posFin, ease);
    controls.target.lerpVectors(targetInicio, targetFin, ease);
    controls.update();

    if (t < 1) {
      _camAnimId = requestAnimationFrame(paso);
    } else {
      _camAnimId = null;
      restaurarDamping();
      controls.enabled = false;
    }
  }

  const datosHotspot1 = datosHotspots.find(h => h.id === 1);
  // Solo abrir panel si no está ya mostrando hotspot 1
  const panelVisible = document.getElementById('panel-detalle').classList.contains('visible');
  if (datosHotspot1 && !panelVisible) mostrarPanelDetalle(datosHotspot1);
  // Marcar Vista en corte correa activo por defecto siempre
  if (!_vistaInicioCorte) {
    requestAnimationFrame(function() {
      document.querySelectorAll('.btn-vista').forEach(function(b) {
        b.classList.toggle('activo', b.dataset.vista === 'textil_corte');
      });
    });
  }

  _camAnimId = requestAnimationFrame(paso);
}

function retornarCamara() {
  if (!_camPosAnterior || !_camTargetAnterior) return;
  if (_camAnimId) { cancelAnimationFrame(_camAnimId); _camAnimId = null; }
  controls.enabled = false;
  animarCamara(
    camera.position.clone(), controls.target.clone(),
    _camPosAnterior.clone(), _camTargetAnterior.clone(),
    3000,
    function() {
      controls.enabled   = true;
      _rutinaCorriendo   = false;
      _camPosAnterior    = null;
      _camTargetAnterior = null;
    }
  );
}

// -------------------------------------------------------------
// PARTE 18 — DETALLE CORTE BANDA
// -------------------------------------------------------------
function activarDetalleCorte(vistaInicial) {
  _modoCorteActivo   = true;
  _rutinaCorriendo   = true;

  // Guardar posición actual de la cámara antes de moverla
  _camPosAnterior    = camera.position.clone();
  _camTargetAnterior = controls.target.clone();

  // Abrir panel hotspot 1 sin resalte de cuerpos.
  // Si el corte se activó desde un botón del propio panel (Vista.../Mostrar),
  // NO reconstruir el panel: ya está construido y con el botón correcto
  // marcado por el usuario; reconstruirlo lo pisaría con la vista por defecto.
  if (!_activandoCorteDesdePanel) {
    const datosH1 = datosHotspots.find(function(h) { return h.id === 1; });
    if (datosH1) { mostrarPanelDetalle(datosH1); restaurarColorCuerpos(); }
  } else {
    restaurarColorCuerpos();
  }

  if (modeloBanda) modeloBanda.traverse(o => { if (o.isMesh) o.visible = false; });

  if (modeloBandaCorte) {
    modeloBandaCorte.visible = true;
    modeloBandaCorte.traverse(o => { if (o.isMesh) o.visible = (o.name === 'Banda_corte_b_1'); });
  }

  if (modeloEnsambleCorte) {
    // Ocultar todos primero para evitar flash
    modeloEnsambleCorte.traverse(o => { if (o.isMesh) o.visible = false; });
    // Usar vista inicial si se especificó
    const _vistaArr = vistaInicial ? (VISTAS_CORTE[vistaInicial] || VISTAS_CORTE.textil_corte) : VISTAS_CORTE.textil_corte;
    const visiblesConVista = ['Banda_corte_1', 'Banda_corte_2', ..._vistaArr];
    modeloEnsambleCorte.traverse(o => {
      if (o.isMesh) o.visible = visiblesConVista.includes(o.name);
    });
    modeloEnsambleCorte.visible = true;

  }
  _posicionesOriginalesCorte.clear();
  CUERPOS_CORTE_TRASLACION.forEach(nombre => {
    let mesh = null;
    if (modeloEnsambleCorte) modeloEnsambleCorte.traverse(o => { if (o.isMesh && o.name === nombre) mesh = o; });
    if (mesh) _posicionesOriginalesCorte.set(nombre, mesh.position.y);
    else console.warn('⚠ Cuerpo corte no encontrado:', nombre);
  });

  const desplazY = 2.0;
  const duracion = 5000;
  let inicioAnim = null;
  if (_animCorteId) cancelAnimationFrame(_animCorteId);
  if (_animBajadaId) { cancelAnimationFrame(_animBajadaId); _animBajadaId = null; }

  function animarSubida(ahora) {
    if (!_modoCorteActivo) return;
    if (inicioAnim === null) inicioAnim = ahora;
    const t    = Math.min((ahora - inicioAnim) / duracion, 1);
    const ease = t < 0.5 ? 2*t*t : -1 + (4 - 2*t) * t;
    CUERPOS_CORTE_TRASLACION.forEach(nombre => {
      let mesh = null;
      if (modeloEnsambleCorte) modeloEnsambleCorte.traverse(o => { if (o.isMesh && o.name === nombre) mesh = o; });
      if (mesh && _posicionesOriginalesCorte.has(nombre)) {
        const escalaY      = mesh.parent ? mesh.parent.scale.y : 1;
        const desplazLocal = escalaY > 0 ? (desplazY / escalaY) : desplazY;
        mesh.position.y    = _posicionesOriginalesCorte.get(nombre) + desplazLocal * ease;
      }
    });
    if (t < 1) {
      _animCorteId = requestAnimationFrame(animarSubida);
    } else {
      _animCorteId     = null;
      _rutinaCorriendo = false; // desbloquear botones al terminar subida
    }
  }
  _animCorteId = requestAnimationFrame(animarSubida);

  // Esperar 2 segundos antes de mover la cámara
  iniciarMovCamCorte();
}

function desactivarDetalleCorte() {
  _modoCorteActivo = false;
  _rutinaCorriendo = true; // bloquear durante la bajada

  // Cancelar cualquier animación de corte pendiente (subida o bajada previa)
  if (_animCorteId)  { cancelAnimationFrame(_animCorteId);  _animCorteId  = null; }
  if (_animBajadaId) { cancelAnimationFrame(_animBajadaId); _animBajadaId = null; }

  // Retornar la cámara a su posición previa
  retornarCamara();

  // Cachear los meshes a trasladar, su posición de partida (arriba) y la
  // de destino (la original, abajo). Se hace UNA sola vez.
  const cuerpos = [];   // { mesh, desde, hasta }
  CUERPOS_CORTE_TRASLACION.forEach(function (nombre) {
    let mesh = null;
    if (modeloEnsambleCorte) modeloEnsambleCorte.traverse(o => { if (o.isMesh && o.name === nombre) mesh = o; });
    if (mesh && _posicionesOriginalesCorte.has(nombre)) {
      cuerpos.push({ mesh: mesh, desde: mesh.position.y, hasta: _posicionesOriginalesCorte.get(nombre) });
    }
  });

  const DURACION_BAJADA = 2500;   // tiempo de retorno de "Ocultar corte"
  // Usar performance.now() como reloj: es inmune a los saltos del timestamp
  // de requestAnimationFrame (que puede llegar agrupado tras otra animación).
  const inicioBajada = performance.now();

  function _animarBajadaCorte() {
    const t    = Math.min((performance.now() - inicioBajada) / DURACION_BAJADA, 1);
    const ease = t < 0.5 ? 2*t*t : -1 + (4 - 2*t) * t;   // mismo easing que la subida

    for (let i = 0; i < cuerpos.length; i++) {
      const c = cuerpos[i];
      c.mesh.position.y = c.desde + (c.hasta - c.desde) * ease;
    }

    if (t < 1) {
      _animBajadaId = requestAnimationFrame(_animarBajadaCorte);
    } else {
      // Fin de la bajada: ocultar el modelo de corte y restaurar el normal
      if (modeloEnsambleCorte) modeloEnsambleCorte.visible = false;
      if (modeloBandaCorte)    modeloBandaCorte.visible    = false;
      if (modeloBanda) modeloBanda.traverse(o => { if (o.isMesh) o.visible = true; });
      _animBajadaId    = null;
      _rutinaCorriendo = false;   // desbloquear botones
    }
  }
  _animBajadaId = requestAnimationFrame(_animarBajadaCorte);
}

// -------------------------------------------------------------
// PARTE 19 — API GLOBAL
// -------------------------------------------------------------
// -------------------------------------------------------------
// VISTAS DE CORTE Y CAPAS
// -------------------------------------------------------------

// Grupos de raycasting para Vista en corte correa
const GRUPOS_RAYCASTING_CORTE = [
  { cuerpos: ['Corte_caucho_tela_1','Corte_caucho_tela_2'], etiqueta: 'Caucho de correa de tela' },
  { cuerpos: ['Corte_union_tela','Corte_textil_tela'],      etiqueta: 'Capas de tela engomada por ambos lados' },
  { cuerpos: ['Corte_caucho_cable'],                        etiqueta: 'Caucho de correa de cables de acero' },
  { cuerpos: ['Corte_piola_cable'],                         etiqueta: 'Cables de acero de correa' },
];

const VISTAS_CORTE = {
  textil_corte: ['Corte_caucho_tela_1','Corte_caucho_tela_2','Corte_union_tela','Corte_textil_tela'],
  textil_capas: ['Capas_caucho_tela_1','Capas_caucho_tela_2','Capas_union_tela_1','Capas_union_tela_2','Capas_union_tela_3','Capas_union_intermedia_tela','Capas_textil_tela_1','Capas_textil_tela_2'],
  cable_corte:  ['Corte_caucho_cable','Corte_piola_cable'],
  cable_capas:  ['Capas_caucho_cable','Capas_bounding_cable','Capas_edge_cable','Capas_inner_cable','Capas_union_intermedia_cable','Capas_piola_cable'],
};

const TODOS_CUERPOS_VISTAS = [
  // Textil corte
  'Corte_caucho_tela_1','Corte_caucho_tela_2','Corte_union_tela','Corte_textil_tela',
  // Textil capas
  'Capas_caucho_tela_1','Capas_caucho_tela_2','Capas_union_tela_1','Capas_union_tela_2',
  'Capas_union_tela_3','Capas_union_intermedia_tela','Capas_textil_tela_1','Capas_textil_tela_2',
  // Cable corte
  'Corte_caucho_cable','Corte_piola_cable',
  // Cable capas
  'Capas_caucho_cable','Capas_bounding_cable','Capas_edge_cable','Capas_inner_cable',
  'Capas_union_intermedia_cable','Capas_piola_cable',
];

let _vistaActual = null; // 'textil_corte' | 'textil_capas' | 'cable_corte' | 'cable_capas' | null

// Poleas recubiertas — lista completa
const POLEAS_RECUBIERTAS = ['Polea_rec_01_1','Polea_rec_01_2','Polea_rec_02_1','Polea_rec_02_2','Polea_rec_03','Polea_rec_04_1','Polea_rec_04_2','Polea_rec_06_1','Polea_rec_06_2','Polea_rec_07_1','Polea_rec_07_2'];

// Mostrar solo las poleas indicadas, ocultar el resto de la lista.
// Recorre TODA la escena (no solo modeloEnsamble) porque la animación
// de banda reparenta algunas poleas (p.ej. Polea_rec_07_2) a pivotes
// que cuelgan de la escena; si solo se recorriera modeloEnsamble esas
// quedarían visibles y superpuestas de forma intermitente.
function activarVistaPolea(cuerposVisibles) {
  scene.traverse(function(o) {
    if (o.isMesh && POLEAS_RECUBIERTAS.includes(o.name)) {
      o.visible = cuerposVisibles.includes(o.name);
    }
  });
  // Nota: el reset visual de botones lo maneja el llamador
}

function activarVista(nombreVista) {
  if (!modeloEnsambleCorte) return;
  _vistaActual = nombreVista;
  const cuerposVista = VISTAS_CORTE[nombreVista] || [];
  modeloEnsambleCorte.traverse(o => {
    if (o.isMesh && TODOS_CUERPOS_VISTAS.includes(o.name)) {
      o.visible = cuerposVista.includes(o.name);
      // Restaurar material original al cambiar vista (resetea resaltes de Mostrar)
      if (materialesOriginales.has(o.uuid))
        o.material = materialesOriginales.get(o.uuid).clone();
    }
  });
}


// Volver la cámara a su posición/orientación inicial (botón de la
// esquina superior izquierda del visualizador). Es solo un movimiento
// de cámara: no toca modos, geometría ni paneles.
const _CAM_HOME_POS    = new THREE.Vector3(2.0355, 0.2114, 2.5045);
const _CAM_HOME_TARGET = new THREE.Vector3(-0.7241, -0.1893, 1.2130);


function volverCamaraInicial(onEnd) {
  animarCamara(
    camera.position.clone(),
    controls.target.clone(),
    _CAM_HOME_POS.clone(),
    _CAM_HOME_TARGET.clone(),
    900,
    (typeof onEnd === 'function') ? onEnd : undefined
  );
}
window.volverCamaraInicial = volverCamaraInicial;

window.beltViewer = {
  getModoCorteActivo:  function() { return _modoCorteActivo; },
  getModoPoleaActivo:  function() { return _modoPoleaActivo; },
  getModoPrensa:       function() { return _modoPrensa; },
  getCamera:             () => camera,
  getControls:           () => controls,
  getModelo:             () => modeloCargado,
  getModeloEnsamble:     () => modeloEnsamble,
  getModeloBanda:        () => modeloBanda,
  getScene:              () => scene,
  resaltarCuerpo,
  restaurarColorCuerpos,
  cerrarPanel,
  reconstruirBarraTitulos,
  refrescarPanelAbierto,
  iniciarRotacion,
  detenerRotacion,
  reanudarRotacion,
  estaRotando:             () => _rotacionActiva,
  iniciarMovimientoParche,
  detenerMovimientoParche,
  reanudarMovimientoParche,
  estaMoviendoParche:      () => _movimientoActivo || _buscandoMultiplo,
  getDistanciaRecorrida:   () => _distanciaRecorrida,
  getMultiploDestino:      () => _multiploDestino,
  getPivotesPoleas:        () => _pivotesPoleas,
  activarDetalleCorte,
  desactivarDetalleCorte,
  activarDetallePrensa,
  desactivarDetallePrensa,
  estaModoPrensaActivo: () => _modoPrensa,
  activarDetallePolea: function(c) { activarDetallePolea(c); },
  _setIndiceMostrar: function(i) { _indiceMostrarPolea = i; },
  _getIndiceMostrar: function()  { return _indiceMostrarPolea; },
  desactivarDetallePolea,
  estaModoPoleaActivo: () => _modoPoleaActivo,
  estaCorteActivo:         () => _modoCorteActivo,
  getModeloEnsambleCorte:  () => modeloEnsambleCorte,
  getModeloBandaCorte:     () => modeloBandaCorte,
  activarVista,
  activarVistaPolea,
  estaRutinaCorriendo: () => _rutinaCorriendo,
  cerrarPanelForzado:  () => cerrarPanel(true),
  resaltarCuerposCorte: function(cuerpos) {
    if (!modeloEnsambleCorte) return;
    // Restaurar materiales originales de todos los cuerpos de vistas
    modeloEnsambleCorte.traverse(o => {
      if (o.isMesh && materialesOriginales.has(o.uuid))
        o.material = materialesOriginales.get(o.uuid).clone();
    });
    // Resaltar los cuerpos indicados en naranja
    modeloEnsambleCorte.traverse(o => {
      if (o.isMesh && cuerpos.includes(o.name)) {
        o.material = o.material.clone();
        o.material.color.copy(COLOR_SELECCIONADO);
        o.material.emissive          = new THREE.Color(0xF5D78E);
        o.material.emissiveIntensity = 0.12;
      }
    });
  },
};

// -------------------------------------------------------------
// PARTE 20 — ROTACIÓN ANIMADA DE CUERPO INDIVIDUAL
// -------------------------------------------------------------
function iniciarRotacion() {
  if (!modeloCargado) { console.warn('iniciarRotacion: modelo no cargado.'); return; }
  if (ROTACION_CONFIG.nombreCuerpo === 'REEMPLAZAR_CON_NOMBRE_DEL_CUERPO') {
    console.warn('iniciarRotacion: configura ROTACION_CONFIG.nombreCuerpo'); return;
  }
  let meshEncontrado = null;
  modeloCargado.traverse(function (obj) {
    if (obj.isMesh && obj.name === ROTACION_CONFIG.nombreCuerpo) meshEncontrado = obj;
  });
  if (!meshEncontrado) { console.error('iniciarRotacion: cuerpo no encontrado:', ROTACION_CONFIG.nombreCuerpo); return; }
  _meshRotando = meshEncontrado;
  _pivote = new THREE.Group();
  _pivote.position.set(ROTACION_CONFIG.ejeRotacion.x, ROTACION_CONFIG.ejeRotacion.y, ROTACION_CONFIG.ejeRotacion.z);
  const padreOriginal   = meshEncontrado.parent;
  const posicionMundial = new THREE.Vector3();
  meshEncontrado.getWorldPosition(posicionMundial);
  scene.add(_pivote);
  padreOriginal.remove(meshEncontrado);
  _pivote.add(meshEncontrado);
  meshEncontrado.position.set(
    posicionMundial.x - ROTACION_CONFIG.ejeRotacion.x,
    posicionMundial.y - ROTACION_CONFIG.ejeRotacion.y,
    posicionMundial.z - ROTACION_CONFIG.ejeRotacion.z
  );
  _rotacionActiva = true;
}

function detenerRotacion()  { _rotacionActiva = false; }
function reanudarRotacion() { _rotacionActiva = true;  }

// ── Secuencia de video: 7 tomas + retorno ────────────────────
const TOMAS_VIDEO = [
  { pos: { x: 2.8165,  y: 0.6679,  z: 2.9962  }, target: { x: -0.6337, y: -0.0039, z: 0.8779  } }, // 1
  { pos: { x: 0.7719,  y: 0.1381,  z: 1.1932  }, target: { x: -0.4906, y: -0.1201, z: 0.8729  } }, // 2
  { pos: { x: 1.5421,  y: 0.215,   z: 0.5444  }, target: { x: -0.3172, y: -0.0767, z: 0.2743  } }, // 3
  { pos: { x: -0.2545, y: -0.1828, z: 3.2482  }, target: { x: -1.2791, y: -0.763,  z: 1.5013  } }, // 4
  { pos: { x: 0.6324,  y: 0.6841,  z: -1.5461 }, target: { x: -0.52,   y: -0.1015, z: -1.454  } }, // 5
  { pos: { x: -0.1137, y: -0.2308, z: -0.9194 }, target: { x: -0.2111, y: -0.2617, z: -1.0407 } }, // 6
  { pos: { x: -0.1994, y: -0.2611, z: 2.4253  }, target: { x: -1.7132, y: -0.5608, z: 0.2539  } }, // 7
];

// Tiempos: [espera_ms, traslado_hacia_siguiente_ms]
const TIEMPOS_VIDEO = [
  [3000, 3000], // toma 1
  [5000, 2000], // toma 2
  [20000, 2000], // toma 3
  [10000, 3000], // toma 4
  [5000, 2000],  // toma 5
  [15000, 2000], // toma 6
  [5000, 2000],  // toma 7 → retorno a toma 1
];

let _videoActivo = false;

function iniciarSecuenciaVideo() {
  if (_videoActivo) return;
  _videoActivo    = true;
  controls.enabled = false;

  function ejecutarToma(idx) {
    if (!_videoActivo) { controls.enabled = true; return; }
    if (idx >= TOMAS_VIDEO.length) {
      // Retorno a toma 1
      const t1 = TOMAS_VIDEO[0];
      animarCamara(
        camera.position.clone(), controls.target.clone(),
        new THREE.Vector3(t1.pos.x, t1.pos.y, t1.pos.z),
        new THREE.Vector3(t1.target.x, t1.target.y, t1.target.z),
        2000,
        function() {
          // Quedarse 3s en toma 1 y terminar
          setTimeout(function() {
            _videoActivo     = false;
            controls.enabled = true;
          }, 3000);
        }
      );
      return;
    }

    const toma      = TOMAS_VIDEO[idx];
    const [espera, traslado] = TIEMPOS_VIDEO[idx];

    // Mover a la toma actual
    animarCamara(
      camera.position.clone(), controls.target.clone(),
      new THREE.Vector3(toma.pos.x, toma.pos.y, toma.pos.z),
      new THREE.Vector3(toma.target.x, toma.target.y, toma.target.z),
      idx === 0 ? 0 : traslado, // toma 1 sin traslado inicial
      function() {
        // Esperar en esta toma
        setTimeout(function() {
          ejecutarToma(idx + 1);
        }, espera);
      }
    );
  }

  ejecutarToma(0);
}

function detenerSecuenciaVideo() {
  _videoActivo     = false;
  controls.enabled = true;
}

window.iniciarSecuenciaVideo = iniciarSecuenciaVideo;
window.detenerSecuenciaVideo = detenerSecuenciaVideo;

