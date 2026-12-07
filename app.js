const APP_VERSION = "v18";
const VERSION_STORAGE_KEY = "campo_pwa_version_estado";
const POSTPONED_SESSION_KEY = "campo_pwa_version_pospuesta";
const INSPECCIONADAS_CACHE_KEY = "campo_pwa_inspeccionadas_cache";

const ENGINEERS = [
  "Agustin_Cangas", "Alexander_Rico", "Andrea_Calles", "Armando_Jimenez",
  "Carlos_Rubio", "Eduardo_Branger", "Eduardo_Farias", "Estephania_Batoni",
  "Francisco_Paradisi", "Guiancarlos_Valazco", "Guillermo_Melchor", "Gustavo_Lopez",
  "Jorge_Chiarelli", "Joseph_Yanez", "Manuel_Ali", "Manuel_Roa",
  "Maria_Gonzalez", "Mariana_Rojas", "Miguel_Silva", "Nelson_Perez",
  "Oscar_Mendoza", "Pedro_Alvarez", "Rafael_Torres", "Ricardo_Diaz",
  "Roberto_Castro", "Rodrigo_Morales", "Samuel_Vargas", "Sergio_Gomez",
  "Silvia_Herrera", "Victor_Salazar", "William_Garrido", "Jairo_Ramos",
  "Evalu_Gottopo"
];

const GRUPO_META = {
  Azul: { emoji: "🔵", label: "EQUIPO AZUL", cls: "grp-azul" },
  Amarillo: { emoji: "🟡", label: "EQUIPO AMARILLO", cls: "grp-amarillo" },
  Verde: { emoji: "🎾", label: "EQUIPO VERDE", cls: "grp-verde" },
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
  { building_key: "CAR-TAN-0722-2", name: "Res. Parque Azul" },
  { building_key: "CAR-TAN-0728-11", name: "Res. Ibiza" },
  { building_key: "CAR-TAN-0727-22", name: "Res. El Triton" },
  { building_key: "CAR-TAN-0727-13", name: "Res. Carballino" },
  { building_key: "CAR-TAN-0726-3", name: "Res. Tanaguarenas" },
  { building_key: "CAR-TAN-0724-19", name: "Res. Ilemar" },
  { building_key: "CAR-TAN-0717-10", name: "Res. Refugio del Caribe" },
  { building_key: "CAR-TAN-0717-12", name: "Res. Venliv" },
  { building_key: "CAR-TAN-0711-12", name: "Res. Caraballeda Beach" },
  { building_key: "CAR-TAN-0705-13", name: "Res. Franco Mar" },
  { building_key: "CAR-TAN-0700-5", name: "Res. Golf Park Suites" },
  { building_key: "CAR-TAN-0700-6", name: "Res. Plaza Golf" },
  { building_key: "CAR-TAN-0700-1A", name: "Res. Mansion Club Caraballeda" },
  { building_key: "CAR-TAN-0703-2", name: "Res. El Parque" },
  { building_key: "CAR-RES-0697-4", name: "Res. Cantarrana" },
  { building_key: "CAR-ACH-0695-15", name: "Res. Altamira" },
  { building_key: "CAR-ACH-0695-13", name: "Res. Tamarindo I" },
  { building_key: "CAR-ACH-0695-2", name: "Res. La Gaviota" },
  { building_key: "CAR-TAN-0709-5", name: "Res. Caraballeda Humboltd Torre A" },
  { building_key: "CAR-UBC-0686-33", name: "Res. Patricia Mar" },
  { building_key: "CAR-UBC-0686-22", name: "Res. Alhambra" },
  { building_key: "CAR-UBC-0686-13", name: "Res. Gaby" },
  { building_key: "CAR-UBC-0690-20", name: "Res. Carolina Mar" },
  { building_key: "CAR-UBC-0686-1", name: "Res. Doral Caraballeda" },
  { building_key: "CAR-ALP-0699-1", name: "Res. OPPE" },
  { building_key: "CAR-ALP-0693-27", name: "Res. OPPE" },
  { building_key: "CAR-ALP-0699-28", name: "Res. OPPE" },
  { building_key: "CAR-ALP-0693-10", name: "Res. Flamingo Suites" },
  { building_key: "CAR-ALP-0693-8", name: "Res. Anabella Mar" },
  { building_key: "CAR-ALP-0691-5", name: "Res. OPPE" },
  { building_key: "CAR-ALP-0685-6", name: "Res. OPPE" },
  { building_key: "CAR-ALP-0685-2", name: "Res. OPPE" },
  { building_key: "CAR-ALP-0688-2", name: "Res. Caribe" },
  { building_key: "CAR-ALP-0688-5", name: "Res. Caribe" },
  { building_key: "CAR-MAR-0674-28", name: "Res. Yate Mar" },
  { building_key: "CAR-MAR-0679-21", name: "Res. Vista Hermosa" },
  { building_key: "CAR-MAR-0677-16", name: "Res. Coral Suites" },
  { building_key: "CAR-MAR-0666-21", name: "Res. Las Anclas" },
  { building_key: "CAR-CIR-0670-51", name: "Res. El Tanagua" },
  { building_key: "CAR-MAR-0674-8", name: "Res. Apartahotel" },
  { building_key: "CAR-ACA-0662-5", name: "C.C Costa del Sol" },
  { building_key: "CAR-CIR-0670-6", name: "Res. Brava Mar" },
  { building_key: "CAR-CIR-0670-4", name: "Res. Escala Mar" },
  { building_key: "CAR-ACA-0658-3", name: "Res. Caribean Mar" },
  { building_key: "CAR-ACA-0657-9", name: "Res. Maydellens" },
  { building_key: "CAR-CIR-0670-22", name: "Res. Golf Caribe" },
  { building_key: "CAR-CIR-0670-38", name: "Res. Ping high" },
  { building_key: "CAR-CIR-0668-15", name: "Res. Agua Marina" },
  { building_key: "CAR-CIR-0672-3", name: "Res. Sol del Caribe" },
  { building_key: "CAR-ACA-0665-31", name: "Res. La Colina" },
  { building_key: "CAR-ACA-0656-21", name: "Res. Carimar" },
  { building_key: "CAR-BMO-0619-2", name: "Res. Abejita II" },
  { building_key: "CAR-BMO-0613-1", name: "Res. Costa Bella" },
  { building_key: "CAR-LPY-0538-16", name: "Res. Mar Caribe" },
  { building_key: "CAR-LPY-0538-14", name: "Res. Luna Rita Palace" },
  { building_key: "CAR-COR-0541-3", name: "Res. El Dorado" },
  { building_key: "CAR-GUA-0516-18", name: "Res. OPPE 30" },
  { building_key: "CAR-GUA-0516-8", name: "Res. Capri Club XVI" },
  { building_key: "MAC-BRI-0506-18", name: "Res. Brisamar" },
  { building_key: "MAC-ASA-0502-40", name: "Res. Punta Brisas II" },
  { building_key: "MAC-ASA-0502-32", name: "Res. Mediterraneo" },
  { building_key: "MAC-ASA-0502-17", name: "Res. El Galeon" },
  { building_key: "MAC-ASA-0502-5", name: "Res. Las Trinitarias" },
  { building_key: "MAC-SBA-0486-66", name: "Res. El Paseo" },
  { building_key: "MAC-URA-0473-1", name: "Res. Cantaura" },
  { building_key: "MAC-ASA-0495-2", name: "Res. Agua Marina" },
  { building_key: "MAC-ASA-0495-3", name: "Res. Agua Marina" },
  { building_key: "MAC-URA-0456-2", name: "Hotel Macuto" },
  { building_key: "LAG-SB1C-1292-5", name: "Corpoelec" },
  { building_key: "LAG-SB1C-1185-1", name: "Edif. Centro Soublette" },
  { building_key: "CAR-S31-0360-4", name: "Res. Manuelita Saenz" },
  { building_key: "CAR-S29-0354-26", name: "Urb. Pariata Bloque 13" },
  { building_key: "URI-S17-0266-2", name: "Res. Barko" },
  { building_key: "URI-S6-0258-29", name: "Res. Los Abuelos" },
  { building_key: "URI-S17-0264-1", name: "Res. El Jurel" },
  { building_key: "URI-S15-0242-2", name: "Res. Los Vikingos" },
  { building_key: "URI-S15-0242-3", name: "Res. Monteplaya" },
  { building_key: "URI-S6-0241-9", name: "Res. Palma Grande" },
  { building_key: "URI-S6-0218-3", name: "Res. Veronica" },
  { building_key: "URI-S15-0242-8", name: "Res. Marena" },
  { building_key: "URI-S6-0218-1", name: "Res. Alamar" },
  { building_key: "URI-S6-0203-22", name: "Res. Sol Marino Beach" },
  { building_key: "URI-S6-0219-4", name: "Res. Dorado" },
  { building_key: "URI-S13-0188-29", name: "Res. Sol Marino Suites" },
  { building_key: "URI-S13-0174-2", name: "Res. Dictis" },
  { building_key: "URI-S14-0223-30", name: "Res. Palmilla A" },
  { building_key: "URI-S14-0223-28", name: "Res. Palmilla B" },
  { building_key: "URI-S13-0192-13", name: "Res. El Mastil" },
  { building_key: "URI-S13-0192-15", name: "Res. Carite" },
  { building_key: "URI-S13-0192-11", name: "Res. Torre Marina" },
  { building_key: "URI-S13-0192-2", name: "Res. Costa Dorada" },
  { building_key: "URI-S10-0118-11", name: "Res. Montemar II" },
  { building_key: "URI-S10-0118-14", name: "Res. Monte Mar I y II" },
  { building_key: "URI-S13-0162-20", name: "Res. La llovizna Bloque 3" },
  { building_key: "URI-S13-0162-22", name: "Res. La llovizna Bloque 2" },
  { building_key: "URI-S10-0118-2", name: "Res. Blue Marine Suites" },
  { building_key: "URI-S10-0118-1", name: "Cjto. Res. Los Delfines" },
  { building_key: "CAT-S4-0041-3", name: "Res. Atlantida" },
  { building_key: "CAT-S5-0104-67", name: "Jefatura Municipal" },
  { building_key: "CAT-S23-0108-2A", name: "Urb. Jose Antonio Paéz Bloque 3" },
  { building_key: "CAT-S23-0092-8", name: "Urb. Jose Antonio Paéz Bloque 2" },
  { building_key: "CAR-TAN-0719-32", name: "Res. Palmeira" },
  { building_key: "CAT-S23-0092-3", name: "Urb. Jose Atonio Paéz Bloque 1" },
  { building_key: "CAT-S3-0003-2", name: "Res. Salimar" },
  { building_key: "CAT-S3-0030-2", name: "Res. Excelsior" },
  { building_key: "CAT-S3-0022-48", name: "Edif. Momo" },
  { building_key: "CAT-S3-0022-46", name: "Res. Los 3 hermanos" },
  { building_key: "CAT-S3-0022-27", name: "Edif. San Antonio" },
  { building_key: "URI-S13-0175-5", name: "Res. Doña Hilda" },
  { building_key: "CAR-MAR-0664-12", name: "Res. Laguna Beach" },
  { building_key: "URI-S13-0162-15", name: "Res. La Llovizna Bloque 4" },
  { building_key: "URI-S13-0162-16", name: "Res. La llovizna Bloque 6" },
  { building_key: "URI-S13-0162-13", name: "Res. La Llovizna Bloque 5" },
  { building_key: "CAR-TAN-0719-22", name: "Res. Castromar" }
];

let parcelas = [];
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
  t._timer = setTimeout(() => t.classList.remove("show"), 2500);
}

function formatName(raw) {
  return raw.replaceAll("_", " ");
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
  return {
    ...reg,
    inspeccion_id: reg.inspeccion_id || generarInspeccionId(),
    fecha_inicio: fechaInicio,
    fecha_culminacion: fechaCulminacion,
    updated_at: reg.updated_at || new Date().toISOString()
  };
}

function loadAll() {
  try {
    const p = localStorage.getItem(KEYS.PARCELAS);
    const parsed = p ? JSON.parse(p) : [];
    const mapByKey = new Map();
    DEFAULT_PARCELAS.forEach((item) => {
      mapByKey.set(item.building_key, { building_key: item.building_key, name: item.name });
    });
    if (Array.isArray(parsed)) {
      parsed.forEach((item) => {
        if (item && item.building_key && item.name) {
          mapByKey.set(String(item.building_key).trim(), {
            building_key: String(item.building_key).trim(),
            name: String(item.name).trim()
          });
        }
      });
    }
    parcelas = Array.from(mapByKey.values());
    localStorage.setItem(KEYS.PARCELAS, JSON.stringify(parcelas));
  } catch {
    parcelas = structuredClone(DEFAULT_PARCELAS);
  }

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
    .map((k) => String(k ?? "").trim())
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
    return String(registros[editIdx].building_key || "");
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
    .map((reg, idx) => ({ reg, idx }))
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
      return `
        <div class="history-row ${statusClass(reg.estatus)}">
          <div class="row-building">
            ${escapeHtml(reg.edificio)}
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

function seleccionarEdificio(key, name) {
  $("selectedBuildingKey").value = key;
  $("selectedBuildingName").value = name;
  $("buscarEdificio").value = "";
  $("resultadosEdificio").classList.remove("open");
  $("listboxEdificio").value = key;
  $("textoEdificioSel").textContent = `🏢 ${name}`;
  $("pillEdificio").style.display = "flex";
}

function limpiarEdificioSeleccionado() {
  $("selectedBuildingKey").value = "";
  $("selectedBuildingName").value = "";
  $("listboxEdificio").value = "";
  $("pillEdificio").style.display = "none";
  $("buscarEdificio").focus();
}

function abrirModalInspeccion(idx = -1) {
  $("editIndex").value = idx;
  $("chkOcultarInspeccionadas").checked = true;
  if (idx >= 0 && registros[idx]) {
    const r = registros[idx];
    $("tituloModalInsp").textContent = "Editar Inspección";
    poblarListboxEdificios(r.building_key);
    seleccionarEdificio(r.building_key, r.edificio);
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
  const grp = equipoHoy.grupo || "Negro";
  $("jornadaGrupo").value = grp;
  const baseMiembros = gruposBase[grp]?.miembros || [];
  const inicial = baseMiembros.length ? baseMiembros : (equipoHoy.integrantes || []);
  renderJornadaIntegrantes(grp, inicial);
  renderCfgGrupoBase();
  $("rawParcelas").value = parcelas.map((p) => `${p.building_key};${p.name}`).join("\n");
  $("modalConfig").classList.add("open");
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
    "==============="
  ];
  if (coord) lineas.push(`*Coordinador:* ${formatName(coord)}`);
  lineas.push("");

  delDia.forEach((r, idx) => {
    const norm = normalizarRegistro(r);
    lineas.push(`*ESTATUS: ${String(norm.estatus || "").toUpperCase()}*`);
    lineas.push("");
    lineas.push(norm.edificio);
    lineas.push("");
    lineas.push(norm.building_key);
    lineas.push(`ID: ${idx + 1}`);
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

  lineas.push("*INTEGRANTES*");
  if (integrantesLista.length) {
    integrantesLista.forEach((person) => lineas.push(`-${formatName(person)}`));
  } else {
    lineas.push("-No especificados");
  }

  const payloadObj = delDia.map((r, i) => {
    const norm = normalizarRegistro(r);
    return {
      ...norm,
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

  const bloques = [
    `<div class="resumen-row"><span class="resumen-label">Edificación</span>${escapeHtml(norm.edificio)}</div>`,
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

  $("buscarEdificio").addEventListener("input", (e) => filtrarEdificios(e.target.value));
  $("resultadosEdificio").addEventListener("click", (e) => {
    const item = e.target.closest(".search-item");
    if (item && item.dataset.key) seleccionarEdificio(item.dataset.key, item.dataset.name);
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
    if (item) seleccionarEdificio(item.building_key, item.name);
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
    const key = $("selectedBuildingKey").value;
    const name = $("selectedBuildingName").value;
    const estatus = $("estatusValor").value;

    if (!key || !name) {
      toast("Busca o selecciona una edificación de la lista.");
      $("buscarEdificio").focus();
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
    const mapa = new Map();
    $("rawParcelas").value.split(/\r?\n/).forEach((l) => {
      const s = l.trim();
      if (!s || s.toLowerCase().startsWith("building_key;")) return;
      const sep = s.includes(";") ? ";" : ",";
      const idx = s.indexOf(sep);
      if (idx === -1) return;
      const k = s.slice(0, idx).trim();
      const n = s.slice(idx + 1).trim();
      if (k && n) mapa.set(k, { building_key: k, name: n });
    });
    parcelas = Array.from(mapa.values());
    localStorage.setItem(KEYS.PARCELAS, JSON.stringify(parcelas));
    poblarListboxEdificios($("selectedBuildingKey").value);
    toast(`${parcelas.length} parcelas guardadas.`);
  });

  $("btnCargarEjemploParcelas").addEventListener("click", () => {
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
    fetchInspeccionadasExternas();
  });
  window.addEventListener("offline", updateOnlineStatus);
}

function init() {
  renderAppVersion();
  loadInspeccionadasCacheadas();
  loadAll();
  actualizarBadgeEquipo();
  renderHistorial();
  updateOnlineStatus();
  bindEvents();
  checkForUpdates();
  fetchInspeccionadasExternas();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
