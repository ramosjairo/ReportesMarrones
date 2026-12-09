const APP_VERSION = "v22";
const VERSION_STORAGE_KEY = "campo_pwa_version_estado";
const POSTPONED_SESSION_KEY = "campo_pwa_version_pospuesta";
const INSPECCIONADAS_CACHE_KEY = "campo_pwa_inspeccionadas_cache";
const BUILDINGS_CACHE_KEY = "campo_pwa_buildings_cache";

// Variable de estado para restringir/ocultar la gestión manual de parcelas en UI
const PERMITIR_GESTION_PARCELAS = false;

const ENGINEERS = [
  "Agustin_Cangas",
  "Alexander_Rico",
  "Alvaro_Arevalo",
  "Andrea_Calles",
  "Andris_Javier",
  "Angel_González",
  "Anyuri_Porras",
  "Armando_Jimenez",
  "Arnold_Cesarano",
  "Arnold_Araque",
  "Asdrúbal_Guevara",
  "Carlos_Molgado",
  "Carlos_Pacheco",
  "Carlos_Rubio",
  "Christian_Stratthaus",
  "Edixon_Vargas",
  "Eduardo_Branger",
  "Eduardo_Farias",
  "Erika_Herrera",
  "Estephania_Batoni",
  "Evalu_Gottopo",
  "Felix_Lander",
  "Francisco_Paradisi",
  "Genesis_Cova",
  "Guiancarlos_Valazco",
  "Guillermo_Melchor",
  "Gustavo_Lopez",
  "Ingrid_Pico",
  "Isaac_Robles",
  "Jaileny_Salazar",
  "Jairo_Ramos",
  "Jean_Carlos_Cardenas",
  "Jesus_Canache",
  "Jesus_Palacios",
  "Jonathan_Triana",
  "Jorberto_Aular",
  "Jose_Ramon_Diaz",
  "Josedith_Lara",
  "Josue_Simon_Castillo",
  "José_Hernandez",
  "Juan_Carlos_Rivera",
  "Juan_Da_Silva",
  "Julio_Mata",
  "Katerin_Buyon",
  "Katiusca_Reyes",
  "Kelly_Gonzalez",
  "Kerem_Perez",
  "Lorynda_Teixeira",
  "Lucas_Rangel",
  "Luciangelys_Ordozgoite",
  "Manuel_Ali",
  "Manuel_Angulo",
  "Manuel_Reyes",
  "Manuel_Roa",
  "Marielys_Barrera",
  "Markelys_Colina",
  "Odelys_Gonzalez",
  "Omara_Manrique",
  "Pedro_Manaure",
  "Rafael_Fermin",
  "Rafael_Jimenez",
  "Rafael_Parra",
  "Ramiro_Chacon",
  "Ricardo_Narvaez",
  "Rita_del_Pilar_Garrido",
  "Romme_Rojas",
  "Simon_Gil",
  "William_Garrido",
  "William_Davila",
  "Wilmer_Gil",
  "Yamerlyn_Uzcategui",
  "Yorby_Gonzalez",
  "Yujeicis_Martinez"
];

const GRUPO_META = {
  Azul: { emoji: "🔵", label: "EQUIPO AZUL", cls: "grp-azul" },
  Amarillo: { emoji: "🟡", label: "EQUIPO AMARILLO", cls: "grp-amarillo" },
  Verde: { emoji: "🟢", label: "EQUIPO VERDE", cls: "grp-verde" },
  Negro: { emoji: "⚫", label: "EQUIPO NEGRO", cls: "grp-negro" }
};

// Claves operativas persistentes (nunca se eliminan al actualizar la PWA)
const KEYS = {
  PARCELAS: "campo_v13_parcelas",
  GRUPOS: "campo_v13_grupos",
  JORNADA_EQUIPO: "campo_v13_jornada_equipo",
  REGISTROS: "campo_v13_registros",
  FECHA: "campo_v13_fecha_activa"
};

const DEFAULT_GRUPOS = {
  Azul: { coordinador: "", miembros: [] },
  Amarillo: { coordinador: "", miembros: [] },
  Verde: { coordinador: "", miembros: [] },
  Negro: { coordinador: "", miembros: [] }
};

const DEFAULT_PARCELAS = [
  { building_key: "CAR-TAN-0722-13", name: "Edif. Charlotte" },
  { building_key: "CAR-TAN-0722-2", name: "Res. Parque Azul" }
];

let parcelas = [];
let catalogoOriginalKeysSet = new Set();
let gruposBase = structuredClone(DEFAULT_GRUPOS);
let equipoHoy = { configurado: false, grupo: "", integrantes: [] };
let registros = [];
let mostrarTodosRotacion = false;
let modoVistaHistorial = "dia"; // "dia" (default) | "todos"
let registroMenuIdx = -1;
let pendingUpdateInfo = null;
let inspeccionadasExternasSet = new Set();

const $ = (id) => document.getElementById(id);

function toast(msg) {
  const t = $("toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove("show"), 2600);
}

function formatName(raw) {
  return String(raw || "").replaceAll("_", " ");
}

function formatFechaCorta(isoDate) {
  const partes = String(isoDate || "").split("-");
  if (partes.length !== 3) return isoDate || "";
  return `${partes[2]}/${partes[1]}/${partes[0].slice(-2)}`;
}

function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function encodeBase64Utf8(obj) {
  const json = JSON.stringify(obj);
  const bytes = new TextEncoder().encode(json);
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

function generarInspeccionId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return "insp-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
}

/* ===========================
   UTILIDADES CLAVE BUILDING_KEY
   =========================== */
function descomponerBuildingKey(buildingKey) {
  const key = String(buildingKey || "").trim();
  const lastDash = key.lastIndexOf("-");
  if (lastDash <= 0) {
    return { block_id: key, building_id: "" };
  }
  return {
    block_id: key.slice(0, lastDash),
    building_id: key.slice(lastDash + 1)
  };
}

function construirBuildingKey(blockId, buildingId) {
  const b = String(blockId || "").trim().toUpperCase();
  const p = String(buildingId || "").trim().toUpperCase();
  if (!b && !p) return "";
  if (!p) return b;
  if (!b) return p;
  return `${b}-${p}`;
}

function normalizarItemCatalogo(rawItem) {
  if (!rawItem || typeof rawItem !== "object") return null;
  const name = String(rawItem.name ?? rawItem.edificio ?? "").trim();
  let blockId = String(rawItem.block_id ?? "").trim().toUpperCase();
  let buildingId = String(rawItem.building_id ?? "").trim().toUpperCase();
  let key = String(rawItem.building_key ?? "").trim().toUpperCase();

  if (!key && (blockId || buildingId)) {
    key = construirBuildingKey(blockId, buildingId);
  }
  if (key && (!blockId || !buildingId)) {
    const parts = descomponerBuildingKey(key);
    blockId = blockId || parts.block_id;
    buildingId = buildingId || parts.building_id;
  }

  if (!key || !name) return null;
  return {
    building_key: key,
    block_id: blockId,
    building_id: buildingId,
    name
  };
}

function esEdificioFueraDeLista(reg) {
  if (typeof reg.fuera_de_lista === "boolean") return reg.fuera_de_lista;
  if (typeof reg.incluido_en_campo === "boolean") return reg.incluido_en_campo;
  const key = String(reg.building_key || "").trim().toUpperCase();
  if (!key) return false;
  return !catalogoOriginalKeysSet.has(key);
}

/* ===========================
   VERSIONADO Y NOVEDADES.JSON
   =========================== */
function getActiveVersion() {
  try {
    const raw = localStorage.getItem(VERSION_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.baseAppVersion === APP_VERSION && parsed.acceptedVersion) {
        return String(parsed.acceptedVersion);
      }
    }
  } catch {
    // Usar constante APP_VERSION si falla lectura
  }
  return APP_VERSION;
}

function setAcceptedVersion(version) {
  try {
    localStorage.setItem(
      VERSION_STORAGE_KEY,
      JSON.stringify({
        baseAppVersion: APP_VERSION,
        acceptedVersion: String(version),
        updatedAt: new Date().toISOString()
      })
    );
  } catch {
    // Ignorar error de almacenamiento
  }
}

function renderAppVersion() {
  const activeVersion = getActiveVersion();
  const footerEl = $("footerSign");
  if (footerEl) {
    footerEl.textContent = `by Jairo Ramos | Campo PWA ${activeVersion}`;
  }
  document.title = `Inspecciones de Campo — PWA ${activeVersion}`;
}

function parseVersionSegments(versionStr) {
  const clean = String(versionStr || "").trim().replace(/^v/i, "");
  const [core, pre = ""] = clean.split("-", 2);
  const nums = core.split(".").map((part) => {
    const n = Number.parseInt(part, 10);
    return Number.isNaN(n) ? 0 : n;
  });
  return { nums, pre: pre.toLowerCase() };
}

function isNewerVersion(remoteVersion, currentVersion) {
  const rStr = String(remoteVersion || "").trim();
  const cStr = String(currentVersion || "").trim();
  if (!rStr || rStr === cStr) return false;

  const r = parseVersionSegments(rStr);
  const c = parseVersionSegments(cStr);
  const len = Math.max(r.nums.length, c.nums.length);

  for (let i = 0; i < len; i++) {
    const rv = r.nums[i] ?? 0;
    const cv = c.nums[i] ?? 0;
    if (rv > cv) return true;
    if (rv < cv) return false;
  }

  if (r.pre !== c.pre) {
    if (!c.pre && r.pre) return true;
    if (c.pre && !r.pre) return true;
    return r.pre > c.pre;
  }
  return false;
}

function mostrarModalNovedades(info) {
  const fechaTxt = info.fecha ? ` · ${formatFechaCorta(info.fecha)}` : "";
  $("novedadesBadgeVersion").textContent = `Versión ${info.version}${fechaTxt}`;
  $("novedadesMensaje").textContent = info.obligatoria
    ? "Esta actualización es obligatoria para continuar usando el aplicativo. Tus inspecciones y equipos guardados se conservarán intactos."
    : "Hay mejoras disponibles listas para instalar. Tus inspecciones y equipos guardados se conservarán intactos.";

  const cambios = info.cambios.length
    ? info.cambios
    : ["Mejoras generales de estabilidad y rendimiento."];
  $("listaCambiosNovedades").innerHTML = cambios
    .map((item) => `<li>${escapeHtml(item)}</li>`)
    .join("");

  const btnPosponer = $("btnPosponerNovedades");
  const btnCerrar = $("btnCerrarModalNovedades");
  const footer = $("modalFooterNovedades");

  btnPosponer.style.display = info.obligatoria ? "none" : "inline-flex";
  btnCerrar.style.display = info.obligatoria ? "none" : "inline-flex";
  footer.style.gridTemplateColumns = info.obligatoria ? "1fr" : "1fr 1fr";

  $("modalNovedades").classList.add("open");
}

function posponerActualizacion() {
  if (!pendingUpdateInfo || pendingUpdateInfo.obligatoria) return;
  try {
    sessionStorage.setItem(POSTPONED_SESSION_KEY, pendingUpdateInfo.version);
  } catch {
    // Ignorar
  }
  $("modalNovedades").classList.remove("open");
}

async function aplicarActualizacion() {
  if (!pendingUpdateInfo) return;
  const btnActualizar = $("btnActualizarApp");
  const btnPosponer = $("btnPosponerNovedades");

  btnActualizar.disabled = true;
  btnActualizar.textContent = "Actualizando...";
  btnPosponer.disabled = true;

  try {
    if ("serviceWorker" in navigator) {
      const reg =
        (await (window.__swReady || Promise.resolve(null))) ||
        (await navigator.serviceWorker.getRegistration("./"));

      if (reg) {
        try {
          await reg.update();
        } catch {
          // Continuar con refresco de caché activo
        }

        if (reg.waiting) {
          reg.waiting.postMessage({ type: "SKIP_WAITING" });
        }

        const targetWorker =
          reg.active || reg.waiting || reg.installing || navigator.serviceWorker.controller;

        if (targetWorker) {
          await new Promise((resolve) => {
            const channel = new MessageChannel();
            const timer = setTimeout(resolve, 3500);
            channel.port1.onmessage = () => {
              clearTimeout(timer);
              resolve();
            };
            try {
              targetWorker.postMessage({ type: "REFRESH_CACHE" }, [channel.port2]);
            } catch {
              clearTimeout(timer);
              resolve();
            }
          });
        }
      }
    }

    setAcceptedVersion(pendingUpdateInfo.version);
    try {
      sessionStorage.removeItem(POSTPONED_SESSION_KEY);
    } catch {
      // Ignorar
    }

    window.location.reload();
  } catch {
    btnActualizar.disabled = false;
    btnActualizar.textContent = "Actualizar ahora";
    btnPosponer.disabled = false;
    toast("No se pudo actualizar. Verifica tu conexión.");
  }
}

async function checkForUpdates() {
  if (!navigator.onLine) return;
  try {
    const res = await fetch("./novedades.json", { cache: "no-store" });
    if (!res.ok) return;
    const data = await res.json();
    if (!data || !data.version || data.offline) return;

    const currentActive = getActiveVersion();
    if (!isNewerVersion(data.version, currentActive)) return;

    const isMandatory = Boolean(data.obligatoria);
    if (!isMandatory) {
      try {
        if (sessionStorage.getItem(POSTPONED_SESSION_KEY) === String(data.version)) {
          return;
        }
      } catch {
        // Ignorar
      }
    }

    pendingUpdateInfo = {
      version: String(data.version),
      fecha: String(data.fecha || ""),
      obligatoria: isMandatory,
      cambios: Array.isArray(data.cambios) ? data.cambios : []
    };
    mostrarModalNovedades(pendingUpdateInfo);
  } catch {
    // Manejo silencioso si no hay conexión o la red falla
  }
}

function updateOnlineStatus() {
  const banner = $("offlineBanner");
  if (!banner) return;
  banner.hidden = navigator.onLine;
}

/* ===========================
   CATÁLOGO BUILDINGS.JSON
   =========================== */
function parseBuildingsPayload(data) {
  let rawList = [];
  let actualizado = "";

  if (Array.isArray(data)) {
    rawList = data;
  } else if (data && typeof data === "object") {
    if (Array.isArray(data.buildings)) rawList = data.buildings;
    else if (Array.isArray(data.parcelas)) rawList = data.parcelas;
    else return null;
    if (data.actualizado) actualizado = String(data.actualizado);
  } else {
    return null;
  }

  const mapByKey = new Map();
  rawList.forEach((raw) => {
    const norm = normalizarItemCatalogo(raw);
    if (norm) mapByKey.set(norm.building_key, norm);
  });

  if (mapByKey.size === 0) return null;
  return {
    actualizado,
    buildings: Array.from(mapByKey.values())
  };
}

function aplicarCatalogoParcelas(listaItems, esFuenteExterna = false) {
  const mapByKey = new Map();
  listaItems.forEach((raw) => {
    const norm = normalizarItemCatalogo(raw);
    if (norm) mapByKey.set(norm.building_key, norm);
  });

  parcelas = Array.from(mapByKey.values());
  catalogoOriginalKeysSet = new Set(parcelas.map((p) => p.building_key));

  if (esFuenteExterna) {
    try {
      localStorage.setItem(KEYS.PARCELAS, JSON.stringify(parcelas));
    } catch {
      // Ignorar error de almacenamiento
    }
  }
}

function loadBuildingsCacheados() {
  // 1. Intentar desde caché dedicada de buildings.json
  try {
    const rawCache = localStorage.getItem(BUILDINGS_CACHE_KEY);
    if (rawCache) {
      const parsed = parseBuildingsPayload(JSON.parse(rawCache));
      if (parsed) {
        aplicarCatalogoParcelas(parsed.buildings, false);
        return;
      }
    }
  } catch {
    // Continuar con respaldo local
  }

  // 2. Respaldo desde KEYS.PARCELAS o DEFAULT_PARCELAS
  try {
    const p = localStorage.getItem(KEYS.PARCELAS);
    const parsed = p ? JSON.parse(p) : [];
    if (Array.isArray(parsed) && parsed.length > 0) {
      aplicarCatalogoParcelas(parsed, false);
      return;
    }
  } catch {
    // Continuar con DEFAULT_PARCELAS
  }

  aplicarCatalogoParcelas(DEFAULT_PARCELAS, false);
}

async function fetchBuildingsExternos() {
  try {
    const res = await fetch("./buildings.json", { cache: "no-store" });
    if (!res.ok) return;
    const data = await res.json();
    const parsed = parseBuildingsPayload(data);
    if (!parsed) return;

    aplicarCatalogoParcelas(parsed.buildings, true);
    try {
      localStorage.setItem(
        BUILDINGS_CACHE_KEY,
        JSON.stringify({
          actualizado: parsed.actualizado,
          buildings: parsed.buildings
        })
      );
    } catch {
      // Ignorar error de almacenamiento
    }

    poblarListboxEdificios($("selectedBuildingKey").value);
    const q = $("buscarEdificio").value;
    if (q.trim()) {
      filtrarEdificios(q);
    }
    renderHistorial();
  } catch {
    // Operar offline con último catálogo cacheado
  }
}

function aplicarVisibilidadGestionParcelas() {
  const tabBtn = $("tabBtnParcelas");
  const tabPanel = $("tabParcelas");
  if (!tabBtn || !tabPanel) return;

  if (!PERMITIR_GESTION_PARCELAS) {
    tabBtn.style.display = "none";
    tabPanel.style.display = "none";
  } else {
    tabBtn.style.display = "inline-flex";
  }
}

/* ===========================
   LÓGICA DE INSPECCIONES
   =========================== */
function esVisibleEnFecha(reg, fechaActiva) {
  if (!fechaActiva) return true;
  if (reg.fecha === fechaActiva) return true;
  // Si quedó "Iniciada" en un día anterior al día activo, continúa pendiente en bandeja
  if (reg.estatus === "Iniciada" && reg.fecha < fechaActiva) return true;
  return false;
}

function normalizarRegistro(reg) {
  const fechaBase = reg.fecha || new Date().toISOString().slice(0, 10);
  const fechaInicio = reg.fecha_inicio || fechaBase;
  const fechaCulminacion = reg.estatus === "Iniciada"
    ? null
    : (reg.fecha_culminacion || reg.fecha || fechaBase);

  const key = String(reg.building_key || "").trim().toUpperCase();
  const parts = descomponerBuildingKey(key);
  const blockId = String(reg.block_id || parts.block_id || "").trim().toUpperCase();
  const buildingId = String(reg.building_id || parts.building_id || "").trim().toUpperCase();

  const normalized = {
    ...reg,
    building_key: key,
    block_id: blockId,
    building_id: buildingId,
    inspeccion_id: reg.inspeccion_id || generarInspeccionId(),
    fecha_inicio: fechaInicio,
    fecha_culminacion: fechaCulminacion,
    updated_at: reg.updated_at || new Date().toISOString()
  };

  // Solo fijar bandera booleana si ya venía explícita; si es registro legado se evalúa dinámicamente con catalogoOriginalKeysSet
  if (typeof reg.fuera_de_lista === "boolean") {
    normalized.fuera_de_lista = reg.fuera_de_lista;
    normalized.incluido_en_campo = reg.fuera_de_lista;
  } else if (typeof reg.incluido_en_campo === "boolean") {
    normalized.fuera_de_lista = reg.incluido_en_campo;
    normalized.incluido_en_campo = reg.incluido_en_campo;
  }

  return normalized;
}

function loadAll() {
  loadBuildingsCacheados();

  try {
    const g = localStorage.getItem(KEYS.GRUPOS);
    gruposBase = g ? { ...structuredClone(DEFAULT_GRUPOS), ...JSON.parse(g) } : structuredClone(DEFAULT_GRUPOS);
  } catch {
    gruposBase = structuredClone(DEFAULT_GRUPOS);
  }

  try {
    const je = localStorage.getItem(KEYS.JORNADA_EQUIPO);
    equipoHoy = je ? { ...equipoHoy, ...JSON.parse(je) } : equipoHoy;
  } catch {
    // Mantener estado por defecto
  }

  try {
    const r = localStorage.getItem(KEYS.REGISTROS);
    const parsed = r ? JSON.parse(r) : [];
    registros = Array.isArray(parsed) ? parsed.map(normalizarRegistro) : [];
  } catch {
    registros = [];
  }

  $("diaTrabajo").value = localStorage.getItem(KEYS.FECHA) || new Date().toISOString().slice(0, 10);
  poblarListboxEdificios();
}

function parseInspeccionadasPayload(data) {
  let rawKeys = [];
  let actualizado = "";

  if (Array.isArray(data)) {
    rawKeys = data;
  } else if (data && typeof data === "object" && Array.isArray(data.building_keys)) {
    rawKeys = data.building_keys;
    if (data.actualizado) actualizado = String(data.actualizado);
  } else {
    return null;
  }

  const keys = rawKeys
    .map((k) => String(k ?? "").trim().toUpperCase())
    .filter(Boolean);

  return { keys, actualizado };
}

function loadInspeccionadasCacheadas() {
  try {
    const raw = localStorage.getItem(INSPECCIONADAS_CACHE_KEY);
    if (!raw) return;
    const parsed = parseInspeccionadasPayload(JSON.parse(raw));
    if (parsed) {
      inspeccionadasExternasSet = new Set(parsed.keys);
    }
  } catch {
    inspeccionadasExternasSet = new Set();
  }
}

async function fetchInspeccionadasExternas() {
  try {
    const res = await fetch("./inspeccionadas.json", { cache: "no-store" });
    if (!res.ok) return;
    const data = await res.json();
    const parsed = parseInspeccionadasPayload(data);
    if (!parsed) return;

    inspeccionadasExternasSet = new Set(parsed.keys);
    try {
      localStorage.setItem(INSPECCIONADAS_CACHE_KEY, JSON.stringify({
        actualizado: parsed.actualizado,
        building_keys: parsed.keys
      }));
    } catch {
      // Ignorar error de almacenamiento
    }

    poblarListboxEdificios($("selectedBuildingKey").value);
    const q = $("buscarEdificio").value;
    if (q.trim()) {
      filtrarEdificios(q);
    }
  } catch {
    // Si no hay red o falla el archivo, operar con el último dato cacheado o conjunto vacío
  }
}

function getEditingBuildingKey() {
  const editIdx = Number($("editIndex")?.value ?? -1);
  if (editIdx >= 0 && registros[editIdx]) {
    return String(registros[editIdx].building_key || "").toUpperCase();
  }
  return "";
}

function hasLocalIniciada(buildingKey) {
  return registros.some(
    (r) => r.building_key === buildingKey && r.estatus === "Iniciada"
  );
}

function getParcelasDisponibles() {
  const chk = $("chkOcultarInspeccionadas");
  const ocultar = chk ? chk.checked : true;
  if (!ocultar || inspeccionadasExternasSet.size === 0) {
    return parcelas;
  }

  const editingKey = getEditingBuildingKey();
  return parcelas.filter((p) => {
    const key = p.building_key;
    if (editingKey && key === editingKey) return true;
    if (!inspeccionadasExternasSet.has(key)) return true;
    if (hasLocalIniciada(key)) return true;
    return false;
  });
}

function actualizarInfoFiltroEdificios(disponiblesCount) {
  const infoEl = $("infoFiltroEdificios");
  if (!infoEl) return;
  const total = parcelas.length;
  const ocultos = Math.max(0, total - disponiblesCount);
  const chk = $("chkOcultarInspeccionadas");
  if (chk && !chk.checked) {
    infoEl.textContent = `Catálogo completo (${total})`;
  } else if (ocultos > 0) {
    infoEl.textContent = `${disponiblesCount} disponibles (${ocultos} excluidos)`;
  } else {
    infoEl.textContent = "";
  }
}

function poblarListboxEdificios(selectedKey = "") {
  const sel = $("listboxEdificio");
  const disponibles = getParcelasDisponibles();
  sel.innerHTML = `<option value="">-- Lista edificaciones --</option>` +
    disponibles.map((p) =>
      `<option value="${escapeHtml(p.building_key)}" ${p.building_key === selectedKey ? "selected" : ""}>${escapeHtml(p.name)}</option>`
    ).join("");
  actualizarInfoFiltroEdificios(disponibles.length);
}

function saveRegistros() {
  localStorage.setItem(KEYS.REGISTROS, JSON.stringify(registros));
}

function tieneEquipoConfigurado() {
  const grp = equipoHoy.grupo;
  const integrantes = Array.isArray(equipoHoy.integrantes) ? equipoHoy.integrantes : [];
  const coord = grp ? (gruposBase[grp]?.coordinador || "") : "";
  return Boolean(equipoHoy.configurado && grp && coord && integrantes.length > 0);
}

function actualizarBadgeEquipo() {
  const pill = $("btnOpenConfig");
  if (!tieneEquipoConfigurado()) {
    pill.textContent = "⚙ Equipo no configurado";
    pill.className = "team-pill grp-unconfigured";
    return;
  }
  const grp = equipoHoy.grupo;
  const meta = GRUPO_META[grp] || GRUPO_META.Negro;
  const n = equipoHoy.integrantes.length;
  pill.textContent = `⚙ Equipo configurado (${n})`;
  pill.className = `team-pill ${meta.cls}`;
}

function statusClass(estatus) {
  if (estatus === "Iniciada") return "st-iniciada";
  if (estatus === "Inspeccionada") return "st-inspeccionada";
  if (estatus === "Demolido") return "st-demolido";
  return "";
}

function setModoVistaHistorial(modo) {
  modoVistaHistorial = modo === "todos" ? "todos" : "dia";
  $("btnVistaDia").classList.toggle("active", modoVistaHistorial === "dia");
  $("btnVistaTodos").classList.toggle("active", modoVistaHistorial === "todos");
  $("diaTrabajo").style.display = modoVistaHistorial === "todos" ? "none" : "inline-block";
  $("lblModoVista").textContent = modoVistaHistorial === "todos"
    ? `Todos los reportes (${registros.length})`
    : "Jornada:";
  renderHistorial();
}

function renderHistorial() {
  const fechaActiva = $("diaTrabajo").value;
  const lista = $("listaHistorial");
  const verTodos = modoVistaHistorial === "todos";

  const visibles = registros
    .map((reg, idx) => ({ reg: normalizarRegistro(reg), idx }))
    .filter(({ reg }) => (verTodos ? true : esVisibleEnFecha(reg, fechaActiva)));

  if (verTodos) {
    visibles.sort((a, b) => String(b.reg.fecha || "").localeCompare(String(a.reg.fecha || "")));
    $("lblModoVista").textContent = `Todos los reportes (${registros.length})`;
  } else {
    $("lblModoVista").textContent = "Jornada:";
  }

  if (!visibles.length) {
    const msgVacio = verTodos
      ? `Aún no hay reportes guardados en el dispositivo.<br>Pulsa <strong>+ Inspección</strong> para agregar uno.`
      : `No hay inspecciones en esta fecha.<br>Pulsa <strong>+ Inspección</strong> para agregar una o cambia a <strong>Todos</strong>.`;
    lista.innerHTML = `<div class="empty-state">${msgVacio}</div>`;
  } else {
    lista.innerHTML = visibles.map(({ reg, idx }) => {
      const esArrastrada = !verTodos && reg.estatus === "Iniciada" && reg.fecha < fechaActiva;
      let detalleSub = `Grupo ${escapeHtml(reg.grupo)}`;
      if (verTodos) {
        const fIni = formatFechaCorta(reg.fecha_inicio || reg.fecha);
        const fFin = reg.fecha_culminacion ? ` → ${formatFechaCorta(reg.fecha_culminacion)}` : "";
        detalleSub = `Grupo ${escapeHtml(reg.grupo)} · ${escapeHtml(fIni)}${escapeHtml(fFin)}`;
      } else if (esArrastrada) {
        detalleSub = `Grupo ${escapeHtml(reg.grupo)} · Pendiente desde ${escapeHtml(formatFechaCorta(reg.fecha_inicio || reg.fecha))}`;
      }
      const badgeIncluido = esEdificioFueraDeLista(reg)
        ? `<span class="badge-incluido">Incluido</span>`
        : "";
      return `
        <div class="history-row ${statusClass(reg.estatus)}">
          <div class="row-building">
            ${escapeHtml(reg.edificio)}${badgeIncluido}
            <span class="row-sub">${detalleSub}</span>
          </div>
          <div><span class="status-chip">${escapeHtml(reg.estatus)}</span></div>
          <div style="text-align:right;">
            <button type="button" class="row-menu-btn" data-action="menu" data-idx="${idx}">⋮</button>
          </div>
        </div>
      `;
    }).join("");
  }

  const cIni = visibles.filter((x) => x.reg.estatus === "Iniciada").length;
  const cIns = visibles.filter((x) => x.reg.estatus === "Inspeccionada").length;
  const cDem = visibles.filter((x) => x.reg.estatus === "Demolido").length;
  const prefijo = verTodos ? "Resumen Total" : "Resumen";
  $("resumenConteos").textContent = `${prefijo}: (${cIni} Iniciada | ${cIns} Inspeccionada | ${cDem} Demolido)`;
}

function aplicarReglasCamposPorEstatus(estatus) {
  const esDemolido = estatus === "Demolido";
  const requiereTecnicos = estatus === "Iniciada" || estatus === "Inspeccionada";

  $("grpAntecedentes").classList.toggle("field-disabled", esDemolido);
  $("grpSistemaEstructural").classList.toggle("field-disabled", esDemolido);
  $("grpHallazgos").classList.toggle("field-disabled", esDemolido);
  $("grpNota").classList.remove("field-disabled");

  $("antecedentes").disabled = esDemolido;
  $("sistemaEstructural").disabled = esDemolido;
  $("hallazgos").disabled = esDemolido;
  $("nota").disabled = false;

  if (esDemolido) {
    $("antecedentes").value = "";
    $("sistemaEstructural").value = "";
    $("hallazgos").value = "";
    $("reqAntecedentes").textContent = "(no aplica en Demolido)";
    $("reqSistema").textContent = "(no aplica en Demolido)";
    $("reqHallazgos").textContent = "(no aplica en Demolido)";
    $("reqNota").textContent = "*";
  } else if (requiereTecnicos) {
    $("reqAntecedentes").textContent = "*";
    $("reqSistema").textContent = "*";
    $("reqHallazgos").textContent = "*";
    $("reqNota").textContent = "(opcional — eventos fuera del estudio)";
  } else {
    $("reqAntecedentes").textContent = "";
    $("reqSistema").textContent = "";
    $("reqHallazgos").textContent = "";
    $("reqNota").textContent = "(opcional)";
  }
}

function setEstatusTag(val) {
  $("estatusValor").value = val;
  document.querySelectorAll(".status-tag-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.status === val);
  });
  aplicarReglasCamposPorEstatus(val);
}

function filtrarEdificios(query) {
  const q = query.trim().toLowerCase();
  const box = $("resultadosEdificio");
  if (!q) {
    box.classList.remove("open");
    box.innerHTML = "";
    return;
  }

  const matches = getParcelasDisponibles()
    .filter((p) => p.name.toLowerCase().includes(q) || p.building_key.toLowerCase().includes(q))
    .slice(0, 25);

  box.innerHTML = matches.length
    ? matches.map((p) => `<div class="search-item" data-key="${escapeHtml(p.building_key)}" data-name="${escapeHtml(p.name)}">${escapeHtml(p.name)}</div>`).join("")
    : `<div class="search-item" style="color:#64748b;">Sin coincidencias</div>`;
  box.classList.add("open");
}

function togglePanelEdificioNuevo(mostrar) {
  $("panelEdificioNuevo").style.display = mostrar ? "block" : "none";
  $("bloqueSelectorCatalogo").style.display = mostrar ? "none" : "block";
  $("btnToggleEdificioNuevo").style.display = mostrar ? "none" : "inline-flex";
  if (mostrar) {
    actualizarPreviewNuevoBuildingKey();
    $("nuevoEdificioName").focus();
  }
}

function actualizarPreviewNuevoBuildingKey() {
  const preview = construirBuildingKey(
    $("nuevoEdificioBlockId").value,
    $("nuevoEdificioBuildingId").value
  );
  $("previewNuevoBuildingKey").textContent = preview
    ? `Clave generada: ${preview}`
    : "Clave generada: —";
}

function seleccionarEdificio(key, name, opciones = {}) {
  const keyNorm = String(key || "").trim().toUpperCase();
  const parts = descomponerBuildingKey(keyNorm);
  const blockId = String(opciones.blockId || parts.block_id || "").trim().toUpperCase();
  const buildingId = String(opciones.buildingId || parts.building_id || "").trim().toUpperCase();
  const fueraDeLista = typeof opciones.fueraDeLista === "boolean"
    ? opciones.fueraDeLista
    : !catalogoOriginalKeysSet.has(keyNorm);

  $("selectedBuildingKey").value = keyNorm;
  $("selectedBuildingName").value = name;
  $("selectedBlockId").value = blockId;
  $("selectedBuildingId").value = buildingId;
  $("selectedFueraDeLista").value = fueraDeLista ? "1" : "0";

  $("buscarEdificio").value = "";
  $("resultadosEdificio").classList.remove("open");
  $("listboxEdificio").value = fueraDeLista ? "" : keyNorm;

  togglePanelEdificioNuevo(false);

  const etiquetaExtra = fueraDeLista ? " [Incluido]" : "";
  $("textoEdificioSel").textContent = `🏢 ${name}${etiquetaExtra}`;
  $("subtextoEdificioSel").textContent = `Manzana: ${blockId || "—"} · Parcela: ${buildingId || "—"} (${keyNorm})`;
  $("pillEdificio").style.display = "flex";
}

function limpiarEdificioSeleccionado() {
  $("selectedBuildingKey").value = "";
  $("selectedBuildingName").value = "";
  $("selectedBlockId").value = "";
  $("selectedBuildingId").value = "";
  $("selectedFueraDeLista").value = "0";
  $("listboxEdificio").value = "";
  $("pillEdificio").style.display = "none";
  togglePanelEdificioNuevo(false);
  $("buscarEdificio").focus();
}

function confirmarEdificioFueraDeLista() {
  const name = $("nuevoEdificioName").value.trim();
  const blockId = $("nuevoEdificioBlockId").value.trim().toUpperCase();
  const buildingId = $("nuevoEdificioBuildingId").value.trim().toUpperCase();

  if (!name) {
    toast("Indica el Nombre de la edificación.");
    $("nuevoEdificioName").focus();
    return;
  }
  if (!blockId) {
    toast("Indica la Manzana (block_id).");
    $("nuevoEdificioBlockId").focus();
    return;
  }
  if (!buildingId) {
    toast("Indica la Parcela (building_id).");
    $("nuevoEdificioBuildingId").focus();
    return;
  }

  const buildingKey = construirBuildingKey(blockId, buildingId);
  const existente = parcelas.find((p) => p.building_key === buildingKey);

  if (existente) {
    seleccionarEdificio(existente.building_key, existente.name, {
      blockId: existente.block_id,
      buildingId: existente.building_id,
      fueraDeLista: false
    });
    toast(`La clave ${buildingKey} ya existe en el catálogo (${existente.name}).`);
    return;
  }

  seleccionarEdificio(buildingKey, name, {
    blockId,
    buildingId,
    fueraDeLista: true
  });
  toast(`Edificación "${name}" incorporada fuera de lista.`);
}

function abrirModalInspeccion(idx = -1) {
  $("editIndex").value = idx;
  $("chkOcultarInspeccionadas").checked = true;
  $("nuevoEdificioName").value = "";
  $("nuevoEdificioBlockId").value = "";
  $("nuevoEdificioBuildingId").value = "";
  togglePanelEdificioNuevo(false);

  if (idx >= 0 && registros[idx]) {
    const r = normalizarRegistro(registros[idx]);
    const fueraDeLista = esEdificioFueraDeLista(r);
    $("tituloModalInsp").textContent = "Editar Inspección";
    poblarListboxEdificios(fueraDeLista ? "" : r.building_key);
    seleccionarEdificio(r.building_key, r.edificio, {
      blockId: r.block_id,
      buildingId: r.building_id,
      fueraDeLista
    });
    setEstatusTag(r.estatus);
    $("antecedentes").value = r.estatus === "Demolido" ? "" : (r.antecedentes || "");
    $("sistemaEstructural").value = r.estatus === "Demolido" ? "" : (r.sistema_estructural || "");
    $("hallazgos").value = r.estatus === "Demolido" ? "" : (r.hallazgos || "");
    $("nota").value = r.nota || "";
  } else {
    $("tituloModalInsp").textContent = "Nueva Inspección";
    $("formInspeccion").reset();
    $("chkOcultarInspeccionadas").checked = true;
    $("selectedBuildingKey").value = "";
    $("selectedBuildingName").value = "";
    $("selectedBlockId").value = "";
    $("selectedBuildingId").value = "";
    $("selectedFueraDeLista").value = "0";
    poblarListboxEdificios("");
    $("pillEdificio").style.display = "none";
    setEstatusTag("");
  }
  $("modalInspeccion").classList.add("open");
}

function renderJornadaIntegrantes(grupoNombre, seleccionados = []) {
  const baseMiembros = gruposBase[grupoNombre]?.miembros || [];
  const coord = gruposBase[grupoNombre]?.coordinador || "";
  const poolSet = new Set([...baseMiembros, ...(coord ? [coord] : []), ...seleccionados]);

  const listaMostrar = mostrarTodosRotacion
    ? ENGINEERS
    : ENGINEERS.filter((eng) => poolSet.has(eng));

  const setSel = new Set(seleccionados);
  const cont = $("listaIngenierosJornada");

  if (!listaMostrar.length) {
    cont.innerHTML = `<div class="hint" style="grid-column:1/-1; padding:8px;">Este grupo base aún no tiene integrantes asignados. Ve a <strong>Grupos Base</strong> o pulsa <strong>+ Rotar otro</strong>.</div>`;
  } else {
    cont.innerHTML = listaMostrar.map((eng) => `
      <label class="eng-item">
        <input type="checkbox" value="${eng}" ${setSel.has(eng) ? "checked" : ""} />
        <span>${formatName(eng)}${eng === coord ? " ★" : ""}</span>
      </label>
    `).join("");
  }

  $("btnToggleRotacionExtra").textContent = mostrarTodosRotacion ? "Solo grupo base" : "+ Rotar otro";
  $("hintRotacionJornada").textContent = mostrarTodosRotacion
    ? "Mostrando todos los ingenieros para rotación."
    : "Mostrando integrantes asignados al grupo base (★ = coordinador).";
}

function getCheckedValues(containerId) {
  return Array.from($(containerId).querySelectorAll("input[type='checkbox']:checked")).map((cb) => cb.value);
}

function renderCfgGrupoBase() {
  const color = $("cfgGrupoColor").value;
  const cfg = gruposBase[color] || { coordinador: "", miembros: [] };

  $("cfgCoordinadorSelect").innerHTML = `<option value="">-- Seleccionar coordinador --</option>` +
    ENGINEERS.map((e) => `<option value="${e}" ${cfg.coordinador === e ? "selected" : ""}>${formatName(e)}</option>`).join("");

  const setMiembros = new Set(cfg.miembros || []);
  $("listaIngenierosCfg").innerHTML = ENGINEERS.map((eng) => `
    <label class="eng-item">
      <input type="checkbox" value="${eng}" ${setMiembros.has(eng) ? "checked" : ""} />
      <span>${formatName(eng)}</span>
    </label>
  `).join("");
}

function abrirModalConfig() {
  mostrarTodosRotacion = false;
  aplicarVisibilidadGestionParcelas();

  // Asegurar pestaña activa válida si Parcelas está oculta
  const activeTabBtn = document.querySelector("#modalConfig .tab-btn.active");
  if (!PERMITIR_GESTION_PARCELAS && activeTabBtn?.dataset.tab === "tabParcelas") {
    document.querySelector('#modalConfig .tab-btn[data-tab="tabJornada"]')?.click();
  }

  const grp = equipoHoy.grupo || "Negro";
  $("jornadaGrupo").value = grp;
  const baseMiembros = gruposBase[grp]?.miembros || [];
  const inicial = baseMiembros.length ? baseMiembros : (equipoHoy.integrantes || []);
  renderJornadaIntegrantes(grp, inicial);
  renderCfgGrupoBase();
  $("rawParcelas").value = parcelas.map((p) => `${p.building_key};${p.name}`).join("\n");
  $("modalConfig").classList.add("open");
}

function formatEstatusTitulo(estatus) {
  const s = String(estatus || "").trim();
  if (!s) return "";
  return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
}

function generarReporteDiario() {
  const fechaIso = $("diaTrabajo").value;
  const delDia = registros.filter((r) => esVisibleEnFecha(r, fechaIso));
  if (!delDia.length) {
    toast("No hay inspecciones en esta fecha.");
    return;
  }

  const grupoNombre = equipoHoy.grupo || delDia[0].grupo || "Negro";
  const meta = GRUPO_META[grupoNombre] || { emoji: "📌", label: `EQUIPO ${grupoNombre.toUpperCase()}` };
  const coord = gruposBase[grupoNombre]?.coordinador || "";
  const integrantesLista = equipoHoy.integrantes?.length
    ? equipoHoy.integrantes
    : (gruposBase[grupoNombre]?.miembros || []);

  const lineas = [
    `📝 *REPORTE DE ACTIVIDADES STRUCTURE ASSESSMENT*`,
    `*Fecha:* ${formatFechaCorta(fechaIso)}`,
    `${meta.emoji} *${meta.label}*`,
    "===============",
    ""
  ];

  delDia.forEach((r, idx) => {
    const norm = normalizarRegistro(r);
    const fueraDeLista = esEdificioFueraDeLista(norm);
    const { block_id, building_id } = descomponerBuildingKey(norm.building_key);
    const manzanaVal = norm.block_id || block_id || "—";
    const parcelaVal = norm.building_id || building_id || "—";

    lineas.push(`*Estatus:* ${formatEstatusTitulo(norm.estatus)}`);
    lineas.push("");
    lineas.push(fueraDeLista ? "*EDIFICACIÓN* _(Incluido)_" : "*EDIFICACIÓN*");
    lineas.push(`*Nombre:* ${norm.edificio}`);
    lineas.push(`*Manzana:* ${manzanaVal}`);
    lineas.push(`*Parcela:* ${parcelaVal}`);
    lineas.push("");
    lineas.push(`*Antecedentes:* ${norm.antecedentes || "—"}`);
    lineas.push("");
    lineas.push("*Sistema estructural:*");
    lineas.push(norm.sistema_estructural || "—");
    lineas.push("");
    if (norm.estatus !== "Demolido") {
      lineas.push("*Hallazgo crítico en inspección:*");
      lineas.push(norm.hallazgos || "—");
      lineas.push("");
    }
    if (norm.nota || norm.estatus === "Demolido") {
      lineas.push("*Nota:*");
      lineas.push(norm.nota || "—");
      lineas.push("");
    }
  });

  if (coord) {
    lineas.push("*Coordinador:*");
    lineas.push(formatName(coord));
  }

  lineas.push("*INTEGRANTES*");
  if (integrantesLista.length) {
    integrantesLista.forEach((person) => lineas.push(`-${formatName(person)}`));
  } else {
    lineas.push("-No especificados");
  }

  const payloadObj = delDia.map((r, i) => {
    const norm = normalizarRegistro(r);
    const fueraDeLista = esEdificioFueraDeLista(norm);
    const { block_id, building_id } = descomponerBuildingKey(norm.building_key);
    return {
      ...norm,
      block_id: norm.block_id || block_id,
      building_id: norm.building_id || building_id,
      fuera_de_lista: fueraDeLista,
      incluido_en_campo: fueraDeLista,
      etiqueta_catalogo: fueraDeLista ? "Incluido" : null,
      id_correlativo: i + 1,
      grupo: grupoNombre,
      coordinador: coord,
      integrantes: integrantesLista
    };
  });

  lineas.push("");
  lineas.push(`DATA_CUADRILLA_${encodeBase64Utf8(payloadObj)}`);

  $("textoReporteFinal").value = lineas.join("\n");
  $("modalReporte").classList.add("open");
}

function abrirMenuRegistro(idx) {
  const item = registros[idx];
  if (!item) return;
  registroMenuIdx = idx;
  $("menuEdificioNombre").textContent = item.edificio || "NOMBRE DEL EDIFICIO";
  $("modalOpcionesRegistro").classList.add("open");
}

function cerrarMenuRegistro() {
  $("modalOpcionesRegistro").classList.remove("open");
}

function abrirResumenRegistro(idx) {
  const r = registros[idx];
  if (!r) return;
  const norm = normalizarRegistro(r);
  const integrantesStr = Array.isArray(norm.integrantes) && norm.integrantes.length
    ? norm.integrantes.map(formatName).join(", ")
    : "—";
  const badgeIncluido = esEdificioFueraDeLista(norm) ? ` <span class="badge-incluido">Incluido</span>` : "";

  const bloques = [
    `<div class="resumen-row"><span class="resumen-label">Edificación</span>${escapeHtml(norm.edificio)}${badgeIncluido}</div>`,
    `<div class="resumen-row"><span class="resumen-label">Clave / Manzana / Parcela</span>${escapeHtml(norm.building_key)} · Manzana: ${escapeHtml(norm.block_id || "—")} · Parcela: ${escapeHtml(norm.building_id || "—")}</div>`,
    `<div class="resumen-row"><span class="resumen-label">Estatus</span><span class="status-chip">${escapeHtml(norm.estatus)}</span></div>`,
    `<div class="resumen-row"><span class="resumen-label">Fecha / Grupo</span>${escapeHtml(formatFechaCorta(norm.fecha))} · Grupo ${escapeHtml(norm.grupo || "—")}</div>`,
    `<div class="resumen-row"><span class="resumen-label">Integrantes</span>${escapeHtml(integrantesStr)}</div>`
  ];

  if (norm.estatus !== "Demolido") {
    bloques.push(`<div class="resumen-row"><span class="resumen-label">Antecedentes</span>${escapeHtml(norm.antecedentes || "—")}</div>`);
    bloques.push(`<div class="resumen-row"><span class="resumen-label">Sistema estructural</span>${escapeHtml(norm.sistema_estructural || "—")}</div>`);
    bloques.push(`<div class="resumen-row"><span class="resumen-label">Hallazgos</span>${escapeHtml(norm.hallazgos || "—")}</div>`);
  }

  if (norm.nota || norm.estatus === "Demolido") {
    bloques.push(`<div class="resumen-row"><span class="resumen-label">Nota</span>${escapeHtml(norm.nota || "—")}</div>`);
  }

  $("contenidoResumenRegistro").innerHTML = bloques.join("");
  $("modalResumenRegistro").classList.add("open");
}

function abrirSegundaVerificacionEliminar(idx) {
  const item = registros[idx];
  if (!item) return;
  registroMenuIdx = idx;
  $("textoConfirmarEliminarEdificio").textContent = `${item.edificio} · ${item.estatus}`;
  $("modalConfirmarEliminar").classList.add("open");
}

function bindEvents() {
  document.querySelectorAll(".status-tag-btn").forEach((btn) => {
    btn.addEventListener("click", () => setEstatusTag(btn.dataset.status));
  });

  $("diaTrabajo").addEventListener("change", () => {
    localStorage.setItem(KEYS.FECHA, $("diaTrabajo").value);
    renderHistorial();
  });

  $("btnVistaDia").addEventListener("click", () => setModoVistaHistorial("dia"));
  $("btnVistaTodos").addEventListener("click", () => setModoVistaHistorial("todos"));

  $("btnNuevaInspeccion").addEventListener("click", () => {
    if (!tieneEquipoConfigurado()) {
      toast("Debes configurar un equipo de trabajo antes de iniciar una inspección.");
      abrirModalConfig();
      return;
    }
    abrirModalInspeccion(-1);
  });
  $("btnCerrarModalInsp").addEventListener("click", () => $("modalInspeccion").classList.remove("open"));
  $("btnCancelarInsp").addEventListener("click", () => $("modalInspeccion").classList.remove("open"));

  // Controles de edificio fuera de lista
  $("btnToggleEdificioNuevo").addEventListener("click", () => togglePanelEdificioNuevo(true));
  $("btnCancelarEdificioNuevo").addEventListener("click", () => togglePanelEdificioNuevo(false));
  $("nuevoEdificioBlockId").addEventListener("input", actualizarPreviewNuevoBuildingKey);
  $("nuevoEdificioBuildingId").addEventListener("input", actualizarPreviewNuevoBuildingKey);
  $("btnConfirmarEdificioNuevo").addEventListener("click", confirmarEdificioFueraDeLista);

  $("buscarEdificio").addEventListener("input", (e) => filtrarEdificios(e.target.value));
  $("resultadosEdificio").addEventListener("click", (e) => {
    const item = e.target.closest(".search-item");
    if (item && item.dataset.key) {
      seleccionarEdificio(item.dataset.key, item.dataset.name, { fueraDeLista: false });
    }
  });
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".search-wrapper")) {
      $("resultadosEdificio").classList.remove("open");
    }
  });
  $("listboxEdificio").addEventListener("change", (e) => {
    const key = e.target.value;
    if (!key) return;
    const item = parcelas.find((p) => p.building_key === key);
    if (item) {
      seleccionarEdificio(item.building_key, item.name, {
        blockId: item.block_id,
        buildingId: item.building_id,
        fueraDeLista: false
      });
    }
  });
  $("btnQuitarEdificio").addEventListener("click", limpiarEdificioSeleccionado);
  $("chkOcultarInspeccionadas").addEventListener("change", () => {
    poblarListboxEdificios($("selectedBuildingKey").value);
    const q = $("buscarEdificio").value;
    if (q.trim()) {
      filtrarEdificios(q);
    }
  });

  $("formInspeccion").addEventListener("submit", (e) => {
    e.preventDefault();
    const key = $("selectedBuildingKey").value.trim().toUpperCase();
    const name = $("selectedBuildingName").value.trim();
    const estatus = $("estatusValor").value;

    if (!key || !name) {
      if ($("panelEdificioNuevo").style.display === "block") {
        toast("Completa los datos y pulsa \"Usar edificación\" para incorporarla.");
        $("nuevoEdificioName").focus();
      } else {
        toast("Busca, selecciona o incorpora una edificación antes de guardar.");
        $("buscarEdificio").focus();
      }
      return;
    }
    if (!tieneEquipoConfigurado()) {
      toast("No se puede guardar: primero configura un equipo de trabajo.");
      return;
    }
    if (!estatus) {
      toast("Selecciona una etiqueta de estatus.");
      return;
    }

    const antecedentesVal = estatus === "Demolido" ? "" : $("antecedentes").value.trim();
    const sistemaVal = estatus === "Demolido" ? "" : $("sistemaEstructural").value.trim();
    const hallazgosVal = estatus === "Demolido" ? "" : $("hallazgos").value.trim();
    const notaVal = $("nota").value.trim();

    if (estatus === "Demolido") {
      if (!notaVal) {
        toast("Para estatus Demolido debes indicar una Nota.");
        $("nota").focus();
        return;
      }
    } else {
      if (!antecedentesVal) {
        toast("Indica los Antecedentes de la inspección.");
        $("antecedentes").focus();
        return;
      }
      if (!sistemaVal) {
        toast("Indica el Sistema estructural.");
        $("sistemaEstructural").focus();
        return;
      }
      if (!hallazgosVal) {
        toast("Indica los Hallazgos de la inspección.");
        $("hallazgos").focus();
        return;
      }
    }

    const grp = equipoHoy.grupo || "Negro";
    const fechaActual = $("diaTrabajo").value;
    const editIdx = Number($("editIndex").value);
    const previo = editIdx >= 0 && registros[editIdx] ? normalizarRegistro(registros[editIdx]) : null;

    const parts = descomponerBuildingKey(key);
    const blockId = $("selectedBlockId").value.trim().toUpperCase() || parts.block_id;
    const buildingId = $("selectedBuildingId").value.trim().toUpperCase() || parts.building_id;
    const fueraDeLista = $("selectedFueraDeLista").value === "1" || !catalogoOriginalKeysSet.has(key);

    const inspeccionId = previo ? previo.inspeccion_id : generarInspeccionId();
    const fechaInicio = previo ? previo.fecha_inicio : fechaActual;
    let fechaCulminacion = null;
    if (estatus !== "Iniciada") {
      fechaCulminacion = (previo && previo.fecha_culminacion) ? previo.fecha_culminacion : fechaActual;
    }

    const registro = {
      inspeccion_id: inspeccionId,
      fecha: fechaActual,
      fecha_inicio: fechaInicio,
      fecha_culminacion: fechaCulminacion,
      updated_at: new Date().toISOString(),
      grupo: grp,
      coordinador: gruposBase[grp]?.coordinador || "",
      integrantes: [...(equipoHoy.integrantes || [])],
      building_key: key,
      block_id: blockId,
      building_id: buildingId,
      fuera_de_lista: fueraDeLista,
      incluido_en_campo: fueraDeLista,
      edificio: name,
      estatus,
      antecedentes: antecedentesVal,
      sistema_estructural: sistemaVal,
      hallazgos: hallazgosVal,
      nota: notaVal
    };

    if (editIdx >= 0) {
      registros[editIdx] = registro;
      toast("Inspección actualizada.");
    } else {
      registros.push(registro);
      toast("Inspección guardada.");
    }

    saveRegistros();
    renderHistorial();
    poblarListboxEdificios();
    $("modalInspeccion").classList.remove("open");
  });

  $("listaHistorial").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-action='menu']");
    if (!btn) return;
    const idx = Number(btn.dataset.idx);
    if (!registros[idx]) return;
    abrirMenuRegistro(idx);
  });

  $("btnCerrarModalOpciones").addEventListener("click", cerrarMenuRegistro);
  $("btnOptCancelarMenu").addEventListener("click", cerrarMenuRegistro);

  $("btnOptVerResumen").addEventListener("click", () => {
    cerrarMenuRegistro();
    abrirResumenRegistro(registroMenuIdx);
  });

  $("btnOptEditarRegistro").addEventListener("click", () => {
    const idx = registroMenuIdx;
    cerrarMenuRegistro();
    abrirModalInspeccion(idx);
  });

  $("btnOptEliminarRegistro").addEventListener("click", () => {
    const idx = registroMenuIdx;
    cerrarMenuRegistro();
    abrirSegundaVerificacionEliminar(idx);
  });

  $("btnCerrarModalResumen").addEventListener("click", () => $("modalResumenRegistro").classList.remove("open"));
  $("btnVolverMenuDesdeResumen").addEventListener("click", () => {
    $("modalResumenRegistro").classList.remove("open");
    abrirMenuRegistro(registroMenuIdx);
  });
  $("btnEditarDesdeResumen").addEventListener("click", () => {
    const idx = registroMenuIdx;
    $("modalResumenRegistro").classList.remove("open");
    abrirModalInspeccion(idx);
  });

  $("btnCerrarModalEliminar").addEventListener("click", () => $("modalConfirmarEliminar").classList.remove("open"));
  $("btnCancelarEliminarFinal").addEventListener("click", () => $("modalConfirmarEliminar").classList.remove("open"));
  $("btnConfirmarEliminarFinal").addEventListener("click", () => {
    if (registroMenuIdx >= 0 && registros[registroMenuIdx]) {
      registros.splice(registroMenuIdx, 1);
      saveRegistros();
      renderHistorial();
      poblarListboxEdificios();
      toast("Registro eliminado.");
    }
    registroMenuIdx = -1;
    $("modalConfirmarEliminar").classList.remove("open");
  });

  $("btnOpenConfig").addEventListener("click", abrirModalConfig);
  $("btnQuickTeam").addEventListener("click", abrirModalConfig);
  $("btnCerrarModalConfig").addEventListener("click", () => $("modalConfig").classList.remove("open"));

  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.dataset.tab === "tabParcelas" && !PERMITIR_GESTION_PARCELAS) return;
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      ["tabJornada", "tabGrupos", "tabParcelas"].forEach((id) => {
        $(id).style.display = btn.dataset.tab === id ? "block" : "none";
      });
    });
  });

  $("jornadaGrupo").addEventListener("change", (e) => {
    const grp = e.target.value;
    equipoHoy.grupo = grp;
    renderJornadaIntegrantes(grp, gruposBase[grp]?.miembros || []);
  });

  $("btnToggleRotacionExtra").addEventListener("click", () => {
    const actuales = getCheckedValues("listaIngenierosJornada");
    mostrarTodosRotacion = !mostrarTodosRotacion;
    renderJornadaIntegrantes($("jornadaGrupo").value, actuales);
  });

  $("btnGuardarJornadaEquipo").addEventListener("click", () => {
    const grp = $("jornadaGrupo").value;
    const coord = gruposBase[grp]?.coordinador || "";
    const seleccionados = getCheckedValues("listaIngenierosJornada");

    if (!coord) {
      toast(`Asigna primero un coordinador para el Equipo ${grp} en "Grupos Base".`);
      document.querySelector('.tab-btn[data-tab="tabGrupos"]')?.click();
      $("cfgGrupoColor").value = grp;
      renderCfgGrupoBase();
      return;
    }

    if (!seleccionados.length) {
      toast("Selecciona al menos un integrante para configurar el equipo.");
      return;
    }

    equipoHoy = {
      configurado: true,
      grupo: grp,
      integrantes: seleccionados
    };

    gruposBase[grp] = {
      coordinador: coord,
      miembros: seleccionados
    };

    localStorage.setItem(KEYS.JORNADA_EQUIPO, JSON.stringify(equipoHoy));
    localStorage.setItem(KEYS.GRUPOS, JSON.stringify(gruposBase));
    actualizarBadgeEquipo();
    toast(`Equipo configurado (${seleccionados.length}) — Grupo ${grp}.`);
  });

  $("cfgGrupoColor").addEventListener("change", renderCfgGrupoBase);

  $("btnGuardarCfgGrupo").addEventListener("click", () => {
    const color = $("cfgGrupoColor").value;
    const coord = $("cfgCoordinadorSelect").value;
    const miembros = getCheckedValues("listaIngenierosCfg");

    if (!coord) {
      toast("Selecciona un coordinador para el grupo base.");
      return;
    }

    gruposBase[color] = {
      coordinador: coord,
      miembros
    };
    localStorage.setItem(KEYS.GRUPOS, JSON.stringify(gruposBase));
    if ($("jornadaGrupo").value === color) {
      equipoHoy.integrantes = [...miembros];
      if (!miembros.length) equipoHoy.configurado = false;
      localStorage.setItem(KEYS.JORNADA_EQUIPO, JSON.stringify(equipoHoy));
      renderJornadaIntegrantes(color, miembros);
      actualizarBadgeEquipo();
    }
    toast(`Grupo base ${color} guardado.`);
  });

  $("btnGuardarParcelas").addEventListener("click", () => {
    if (!PERMITIR_GESTION_PARCELAS) return;
    const mapa = new Map();
    $("rawParcelas").value.split(/\r?\n/).forEach((l) => {
      const s = l.trim();
      if (!s || s.toLowerCase().startsWith("building_key;")) return;
      const sep = s.includes(";") ? ";" : ",";
      const idx = s.indexOf(sep);
      if (idx === -1) return;
      const k = s.slice(0, idx).trim();
      const n = s.slice(idx + 1).trim();
      const norm = normalizarItemCatalogo({ building_key: k, name: n });
      if (norm) mapa.set(norm.building_key, norm);
    });
    aplicarCatalogoParcelas(Array.from(mapa.values()), true);
    poblarListboxEdificios($("selectedBuildingKey").value);
    toast(`${parcelas.length} parcelas guardadas.`);
  });

  $("btnCargarEjemploParcelas").addEventListener("click", () => {
    if (!PERMITIR_GESTION_PARCELAS) return;
    $("rawParcelas").value = [
      "building_key;name",
      ...DEFAULT_PARCELAS.map((p) => `${p.building_key};${p.name}`)
    ].join("\n");
    toast(`Listado base de ${DEFAULT_PARCELAS.length} parcelas cargado en el cuadro. Pulsa "Guardar parcelas" para aplicar.`);
  });

  $("btnCompartirReporte").addEventListener("click", generarReporteDiario);
  $("btnCerrarModalReporte").addEventListener("click", () => $("modalReporte").classList.remove("open"));

  $("btnCopiarReporte").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText($("textoReporteFinal").value);
      toast("Copiado al portapapeles.");
    } catch {
      $("textoReporteFinal").select();
      document.execCommand("copy");
      toast("Copiado.");
    }
  });

  $("btnEnviarWhatsApp").addEventListener("click", () => {
    window.open(`https://wa.me/?text=${encodeURIComponent($("textoReporteFinal").value)}`, "_blank", "noopener,noreferrer");
  });

  $("btnActualizarApp").addEventListener("click", aplicarActualizacion);
  $("btnPosponerNovedades").addEventListener("click", posponerActualizacion);
  $("btnCerrarModalNovedades").addEventListener("click", posponerActualizacion);

  window.addEventListener("online", () => {
    updateOnlineStatus();
    checkForUpdates();
    fetchBuildingsExternos();
    fetchInspeccionadasExternas();
  });
  window.addEventListener("offline", updateOnlineStatus);
}

function init() {
  renderAppVersion();
  aplicarVisibilidadGestionParcelas();
  loadInspeccionadasCacheadas();
  loadAll();
  actualizarBadgeEquipo();
  renderHistorial();
  updateOnlineStatus();
  bindEvents();
  checkForUpdates();
  fetchBuildingsExternos();
  fetchInspeccionadasExternas();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}