/* Mockup funcional (HTML/CSS/JS) — Persistencia localStorage */

const KEYS = {
  DB: "sgd.db.v1",
  SESSION: "sgd.session.v1",
};

const ROLES = {
  ADMIN: "Administrador",
  ARCHIVISTA: "Archivista",
  TECNICO: "Técnico de digitalización",
  USUARIO: "Usuario institucional",
};

const PERMS = {
  USERS_MANAGE: "users:manage",
  ROLES_MANAGE: "roles:manage",
  DOC_CREATE: "docs:create",
  DOC_READ: "docs:read",
  DOC_UPDATE: "docs:update",
  DOC_DELETE: "docs:delete",
  LOAN_MANAGE: "loans:manage",
  LOAN_REQUEST: "loans:request",
  DIGI_MANAGE: "digi:manage",
  FILE_UPLOAD: "files:upload",
  FILE_VIEW: "files:view",
  FILE_DOWNLOAD: "files:download",
  REPORTS: "reports:run",
  ACTIVITY_VIEW: "activity:view",
  SERVER_VIEW: "server:view",
};

function rolePerms(role) {
  switch (role) {
    case ROLES.ADMIN:
      return Object.values(PERMS);
    case ROLES.ARCHIVISTA:
      return [
        PERMS.DOC_CREATE,
        PERMS.DOC_READ,
        PERMS.DOC_UPDATE,
        PERMS.DOC_DELETE,
        PERMS.LOAN_REQUEST,
        PERMS.LOAN_MANAGE,
        PERMS.REPORTS,
      ];
    case ROLES.TECNICO:
      return [PERMS.DOC_READ, PERMS.DIGI_MANAGE, PERMS.FILE_UPLOAD, PERMS.FILE_VIEW, PERMS.REPORTS, PERMS.SERVER_VIEW];
    case ROLES.USUARIO:
      return [PERMS.DOC_READ, PERMS.LOAN_REQUEST, PERMS.FILE_VIEW, PERMS.FILE_DOWNLOAD];
    default:
      return [];
  }
}

function uid(prefix = "id") {
  return `${prefix}_${Math.random().toString(16).slice(2)}_${Date.now().toString(16)}`;
}

function nowISO() {
  return new Date().toISOString();
}

function formatDate(iso) {
  if (!iso) return "—";
  try {
    const d = new Date(iso);
    return d.toLocaleString("es-CO", { year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" });
  } catch {
    return iso;
  }
}

function downloadText(filename, text, mime = "text/plain;charset=utf-8") {
  const blob = new Blob([text], { type: mime });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

function toCSV(rows, headers) {
  const esc = (v) => {
    const s = String(v ?? "");
    if (/[",\n]/.test(s)) return `"${s.replaceAll('"', '""')}"`;
    return s;
  };
  const head = headers.map((h) => esc(h.label)).join(",");
  const body = rows.map((r) => headers.map((h) => esc(r[h.key])).join(",")).join("\n");
  return `${head}\n${body}\n`;
}

function loadDB() {
  const raw = localStorage.getItem(KEYS.DB);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function saveDB(db) {
  localStorage.setItem(KEYS.DB, JSON.stringify(db));
}

function loadSession() {
  const raw = localStorage.getItem(KEYS.SESSION);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function saveSession(session) {
  localStorage.setItem(KEYS.SESSION, JSON.stringify(session));
}

function clearSession() {
  localStorage.removeItem(KEYS.SESSION);
}

function seedIfEmpty() {
  const existing = loadDB();
  if (existing && existing.meta?.seeded) return;

  const adminId = uid("usr");
  const archivistaId = uid("usr");
  const tecnicoId = uid("usr");
  const usuarioId = uid("usr");

  const db = {
    meta: { seeded: true, createdAt: nowISO() },
    users: [
      { id: adminId, name: "Admin Demo", email: "admin@demo.com", password: "admin1234", role: ROLES.ADMIN, active: true, createdAt: nowISO() },
      { id: archivistaId, name: "Archivista Demo", email: "archivista@demo.com", password: "arch12345", role: ROLES.ARCHIVISTA, active: true, createdAt: nowISO() },
      { id: tecnicoId, name: "Técnico Demo", email: "tecnico@demo.com", password: "tecnico123", role: ROLES.TECNICO, active: true, createdAt: nowISO() },
      { id: usuarioId, name: "Usuario Demo", email: "usuario@demo.com", password: "usuario123", role: ROLES.USUARIO, active: true, createdAt: nowISO() },
    ],
    docs: [
      {
        id: uid("doc"),
        code: "DOC-001",
        title: "Acta de Consejo — Enero",
        category: "Administrativo",
        serie: "Actas",
        subserie: "Consejo",
        author: "Secretaría General",
        keywords: "acta, consejo, enero",
        description: "Acta de reunión del consejo institucional.",
        physicalState: "Bueno",
        physicalObs: "",
        location: { archivo: "Central", estante: "E-2", caja: "C-5", carpeta: "F-1" },
        isDigitalized: true,
        files: [
          { id: uid("fil"), name: "acta-enero.pdf", type: "application/pdf", size: 245_000, addedAt: nowISO(), content: "PDF DEMO (simulado)" },
        ],
        status: "Disponible",
        createdAt: nowISO(),
        updatedAt: nowISO(),
        updatedBy: adminId,
      },
      {
        id: uid("doc"),
        code: "DOC-002",
        title: "Contrato de mantenimiento 2025",
        category: "Jurídico",
        serie: "Contratos",
        subserie: "Servicios",
        author: "Oficina Jurídica",
        keywords: "contrato, mantenimiento",
        description: "Contrato marco para mantenimiento de infraestructura.",
        physicalState: "Deteriorado",
        physicalObs: "Hojas amarillentas, requiere conservación.",
        location: { archivo: "Central", estante: "E-1", caja: "C-2", carpeta: "F-7" },
        isDigitalized: false,
        files: [],
        status: "Disponible",
        createdAt: nowISO(),
        updatedAt: nowISO(),
        updatedBy: archivistaId,
      },
    ],
    loans: [],
    activity: [],
  };

  saveDB(db);
}

function getDB() {
  const db = loadDB();
  if (!db) {
    seedIfEmpty();
    return loadDB();
  }
  return db;
}

function setDB(mutator) {
  const db = getDB();
  mutator(db);
  saveDB(db);
}

function logActivity(action, detail = {}) {
  const session = loadSession();
  setDB((db) => {
    db.activity.unshift({
      id: uid("act"),
      at: nowISO(),
      userId: session?.userId ?? null,
      action,
      detail,
    });
    db.activity = db.activity.slice(0, 400);
  });
}

function currentUser() {
  const session = loadSession();
  if (!session?.userId) return null;
  const db = getDB();
  const u = db.users.find((x) => x.id === session.userId);
  if (!u || !u.active) return null;
  return u;
}

function hasPerm(perm) {
  const u = currentUser();
  if (!u) return false;
  return rolePerms(u.role).includes(perm);
}

function requireAuth() {
  const u = currentUser();
  if (!u) {
    location.hash = "#/auth";
    return null;
  }
  return u;
}

function $(sel) {
  return document.querySelector(sel);
}

function el(html) {
  const t = document.createElement("template");
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

function setTitle(title, subtitle) {
  $("#pageTitle").textContent = title;
  $("#pageSubtitle").textContent = subtitle || "Sistema de Gestión Documental";
}

function toast(title, msg, kind = "info") {
  const host = $("#toastHost");
  const colors = {
    info: "var(--primary)",
    ok: "var(--ok)",
    warn: "var(--warn)",
    bad: "var(--danger)",
  };
  const node = el(`
    <div class="toast" role="status">
      <div class="dot" style="background:${colors[kind] ?? colors.info}"></div>
      <div style="min-width:0">
        <div class="toast__title"></div>
        <div class="toast__msg"></div>
      </div>
    </div>
  `);
  node.querySelector(".toast__title").textContent = title;
  node.querySelector(".toast__msg").textContent = msg;
  host.appendChild(node);
  setTimeout(() => node.remove(), 3600);
}

function confirmDialog({ title = "Confirmar", body = "¿Continuar?", confirmText = "Confirmar", danger = true } = {}) {
  return new Promise((resolve) => {
    const dlg = $("#dialog");
    $("#dialogTitle").textContent = title;
    $("#dialogBody").textContent = body;
    const confirmBtn = $("#dialogConfirm");
    confirmBtn.textContent = confirmText;
    confirmBtn.className = danger ? "btn btn--danger" : "btn btn--primary";

    const onClose = () => {
      dlg.removeEventListener("close", onClose);
      resolve(dlg.returnValue === "confirm");
    };
    dlg.addEventListener("close", onClose);
    dlg.showModal();
  });
}

function renderSidebar() {
  const u = currentUser();
  const userBox = $("#sidebarUser");
  const rolePill = $("#rolePill");

  if (!u) {
    userBox.innerHTML = `
      <div class="user-row">
        <div>
          <div class="user-name">Sin sesión</div>
          <div class="user-email">Inicia sesión para continuar</div>
        </div>
      </div>
    `;
    rolePill.innerHTML = `<span class="dot"></span> Invitado`;
  } else {
    userBox.innerHTML = `
      <div class="user-row">
        <div style="min-width:0">
          <div class="user-name">${escapeHtml(u.name)}</div>
          <div class="user-email">${escapeHtml(u.email)}</div>
        </div>
      </div>
      <div class="help">Rol: <b>${escapeHtml(u.role)}</b></div>
    `;
    rolePill.innerHTML = `<span class="dot"></span> ${escapeHtml(u.role)}`;
  }

  const nav = $("#nav");
  nav.innerHTML = "";

  const items = [
    { label: "Inicio", hash: "#/home", hint: "KPIs y accesos" },
    { label: "Inventario", hash: "#/docs", hint: "Buscar/registrar" , perm: PERMS.DOC_READ },
    { label: "Préstamos", hash: "#/loans", hint: "Solicitar / entregar" , perm: PERMS.LOAN_REQUEST },
    { label: "Digitalización", hash: "#/digi", hint: "Pendientes / archivos" , perm: PERMS.DIGI_MANAGE },
    { label: "Reportes", hash: "#/reports", hint: "Exportar CSV" , perm: PERMS.REPORTS },
    { label: "Usuarios", hash: "#/users", hint: "Roles y cuentas" , perm: PERMS.USERS_MANAGE },
    { label: "Actividad", hash: "#/activity", hint: "Bitácora" , perm: PERMS.ACTIVITY_VIEW },
    { label: "Servidor", hash: "#/server", hint: "Estado" , perm: PERMS.SERVER_VIEW },
  ];

  const visible = items.filter((it) => !it.perm || hasPerm(it.perm));
  nav.appendChild(el(`<div class="nav__label">Módulos</div>`));
  for (const it of visible) {
    const node = el(`
      <a class="nav__item" href="${it.hash}">
        <span>${escapeHtml(it.label)}</span>
        <span class="nav__hint">${escapeHtml(it.hint ?? "")}</span>
      </a>
    `);
    nav.appendChild(node);
  }
}

function setActiveNav() {
  const current = location.hash || "#/home";
  document.querySelectorAll(".nav__item").forEach((a) => {
    a.classList.toggle("is-active", a.getAttribute("href") === current);
  });
}

function escapeHtml(s) {
  return String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function viewAuth() {
  setTitle("Acceso", "Registro e inicio de sesión");
  const view = $("#view");
  view.innerHTML = "";

  const db = getDB();
  const demoUsers = db.users.filter((u) => u.email.endsWith("@demo.com"));

  const wrap = el(`
    <div class="auth-wrap grid">
      <div class="auth-hero">
        <div class="auth-hero__title">Sistema de Gestión Documental</div>
        <div class="auth-hero__copy">
          Mockup funcional basado en tus RF/HU: inventario, préstamos, digitalización, reportes y auditoría.
          Guarda datos en <b>localStorage</b> para simular BD.
        </div>
      </div>

      <div class="split">
        <div class="card">
          <div class="card__title">Iniciar sesión</div>
          <div class="card__subtitle">Usa tus credenciales o una cuenta demo.</div>
          <div style="height:12px"></div>
          <form id="loginForm" class="grid">
            <div class="field">
              <div class="label">Correo</div>
              <input class="input" name="email" placeholder="correo@institucion.edu" autocomplete="username" />
            </div>
            <div class="field">
              <div class="label">Contraseña</div>
              <input class="input" name="password" type="password" placeholder="mínimo 8 caracteres" autocomplete="current-password" />
            </div>
            <div class="toolbar">
              <button class="btn btn--primary" type="submit">Entrar</button>
              <span class="help">RNF02: autenticación obligatoria</span>
            </div>
            <div class="help">
              Cuentas demo:
              ${demoUsers.map((u) => `<div class="tag">${escapeHtml(u.email)} · ${escapeHtml(u.password)}</div>`).join(" ")}
            </div>
          </form>
        </div>

        <div class="card">
          <div class="card__title">Registrarme</div>
          <div class="card__subtitle">RF01: correo único y contraseña mínima.</div>
          <div style="height:12px"></div>
          <form id="registerForm" class="grid">
            <div class="field">
              <div class="label">Nombre completo</div>
              <input class="input" name="name" placeholder="Nombre Apellido" autocomplete="name" />
            </div>
            <div class="field">
              <div class="label">Correo</div>
              <input class="input" name="email" placeholder="correo@institucion.edu" autocomplete="email" />
            </div>
            <div class="field">
              <div class="label">Contraseña</div>
              <input class="input" name="password" type="password" placeholder="mínimo 8 caracteres" autocomplete="new-password" />
              <div class="help">Este mockup NO cifra contraseñas (solo UI).</div>
            </div>
            <div class="field">
              <div class="label">Rol (demo)</div>
              <select class="select" name="role">
                <option>${ROLES.USUARIO}</option>
                <option>${ROLES.ARCHIVISTA}</option>
                <option>${ROLES.TECNICO}</option>
              </select>
              <div class="help">RF03: roles y permisos (admin gestiona en producción).</div>
            </div>
            <div class="toolbar">
              <button class="btn btn--primary" type="submit">Crear cuenta</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `);

  view.appendChild(wrap);

  $("#loginForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const email = String(fd.get("email") || "").trim().toLowerCase();
    const password = String(fd.get("password") || "");
    if (!email || !password) return toast("Faltan datos", "Ingresa correo y contraseña.", "warn");

    const db2 = getDB();
    const u = db2.users.find((x) => x.email.toLowerCase() === email);
    if (!u || !u.active) return toast("Acceso denegado", "Usuario no existe o está desactivado.", "bad");
    if (u.password !== password) return toast("Credenciales inválidas", "La contraseña no coincide.", "bad");

    saveSession({ userId: u.id, at: nowISO() });
    logActivity("auth:login", { email });
    toast("Bienvenido", `Sesión iniciada como ${u.role}.`, "ok");
    location.hash = "#/home";
    renderApp();
  });

  $("#registerForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get("name") || "").trim();
    const email = String(fd.get("email") || "").trim().toLowerCase();
    const password = String(fd.get("password") || "");
    const role = String(fd.get("role") || ROLES.USUARIO);

    if (!name || !email || !password) return toast("Faltan datos", "Completa nombre, correo y contraseña.", "warn");
    if (!/^\S+@\S+\.\S+$/.test(email)) return toast("Correo inválido", "Usa un formato válido de correo.", "warn");
    if (password.length < 8) return toast("Contraseña corta", "Mínimo 8 caracteres (RF01).", "warn");

    setDB((db3) => {
      const exists = db3.users.some((u) => u.email.toLowerCase() === email);
      if (exists) throw new Error("EMAIL_EXISTS");
      const newUser = { id: uid("usr"), name, email, password, role, active: true, createdAt: nowISO() };
      db3.users.push(newUser);
    });

    logActivity("users:register", { email, role });
    toast("Cuenta creada", "Ahora puedes iniciar sesión.", "ok");
    e.currentTarget.reset();
    renderSidebar();
  });
}

function viewHome() {
  const u = requireAuth();
  if (!u) return;
  setTitle("Inicio", "Resumen operativo");

  const db = getDB();
  const docs = db.docs;
  const loans = db.loans;
  const loansActive = loans.filter((l) => l.status === "Prestado" || l.status === "En curso");
  const digitalized = docs.filter((d) => d.isDigitalized);
  const pendingDigi = docs.filter((d) => !d.isDigitalized);

  const view = $("#view");
  view.innerHTML = "";

  const node = el(`
    <div class="grid">
      <div class="grid grid--3">
        <div class="kpi">
          <div class="kpi__label">Documentos en inventario</div>
          <div class="kpi__value">${docs.length}</div>
          <div class="kpi__hint">RF07 · Consulta de inventario</div>
        </div>
        <div class="kpi">
          <div class="kpi__label">Préstamos activos</div>
          <div class="kpi__value">${loansActive.length}</div>
          <div class="kpi__hint">RF13–RF17 · Control de préstamos</div>
        </div>
        <div class="kpi">
          <div class="kpi__label">Digitalizados / Pendientes</div>
          <div class="kpi__value">${digitalized.length} / ${pendingDigi.length}</div>
          <div class="kpi__hint">RF18–RF21 · Gestión digital</div>
        </div>
      </div>

      <div class="card">
        <div class="card__title">Accesos rápidos</div>
        <div class="card__subtitle">Se muestran según tu rol (RNF03).</div>
        <div class="card__actions" id="quickActions"></div>
      </div>

      <div class="card">
        <div class="card__title">Tu sesión</div>
        <div class="card__subtitle">Datos de demo. En un sistema real irían con BD, hashing, auditoría completa.</div>
        <div style="height:10px"></div>
        <div class="grid grid--2">
          <div>
            <div class="label">Usuario</div>
            <div><b>${escapeHtml(u.name)}</b></div>
            <div class="help">${escapeHtml(u.email)}</div>
          </div>
          <div>
            <div class="label">Permisos</div>
            <div class="help">${rolePerms(u.role).map((p) => `<span class="tag">${escapeHtml(p)}</span>`).join(" ")}</div>
          </div>
        </div>
      </div>
    </div>
  `);

  view.appendChild(node);

  const qa = $("#quickActions");
  const actions = [
    { label: "Ir a inventario", hash: "#/docs", perm: PERMS.DOC_READ },
    { label: "Registrar documento", hash: "#/docs?new=1", perm: PERMS.DOC_CREATE },
    { label: "Préstamos", hash: "#/loans", perm: PERMS.LOAN_MANAGE },
    { label: "Pendientes de digitalización", hash: "#/digi", perm: PERMS.DIGI_MANAGE },
    { label: "Reportes", hash: "#/reports", perm: PERMS.REPORTS },
    { label: "Usuarios", hash: "#/users", perm: PERMS.USERS_MANAGE },
  ].filter((a) => hasPerm(a.perm));

  for (const a of actions) {
    const b = el(`<a class="btn btn--primary" href="${a.hash}">${escapeHtml(a.label)}</a>`);
    qa.appendChild(b);
  }
}

function docTagStatus(doc) {
  if (doc.status === "Prestado") return `<span class="tag tag--warn">Prestado</span>`;
  return `<span class="tag tag--ok">Disponible</span>`;
}

function docTagDigital(doc) {
  if (doc.isDigitalized) return `<span class="tag tag--ok">Digitalizado</span>`;
  return `<span class="tag">No digitalizado</span>`;
}

function viewDocs() {
  const u = requireAuth();
  if (!u) return;
  if (!hasPerm(PERMS.DOC_READ)) {
    setTitle("Inventario", "Sin permisos");
    $("#view").innerHTML = `<div class="card"><div class="card__title">Acceso restringido</div><div class="card__subtitle">No tienes permiso para ver el inventario.</div></div>`;
    return;
  }

  setTitle("Inventario", "Registro, búsqueda y actualización de documentos");

  const db = getDB();
  const view = $("#view");
  view.innerHTML = "";

  const params = new URLSearchParams((location.hash.split("?")[1] ?? "").trim());
  const forceNew = params.get("new") === "1";

  const node = el(`
    <div class="grid">
      <div class="card">
        <div class="toolbar">
          <div style="display:grid; gap:4px; min-width:0">
            <div class="card__title">Búsqueda documental</div>
            <div class="card__subtitle">RF08/RF29: por código, título, categoría, palabras clave.</div>
          </div>
          <div class="spacer"></div>
          <button class="btn btn--primary" id="btnNewDoc" type="button" ${hasPerm(PERMS.DOC_CREATE) ? "" : "disabled"}>
            + Nuevo documento
          </button>
        </div>
        <div style="height:12px"></div>
        <div class="grid grid--3">
          <div class="field">
            <div class="label">Búsqueda rápida</div>
            <input class="input" id="q" placeholder="DOC-001, contrato, jurídico..." />
            <div class="help">Busca en código, título, categoría, serie, subserie y keywords.</div>
          </div>
          <div class="field">
            <div class="label">Estado</div>
            <select class="select" id="fStatus">
              <option value="">Todos</option>
              <option value="Disponible">Disponible</option>
              <option value="Prestado">Prestado</option>
            </select>
          </div>
          <div class="field">
            <div class="label">Digitalización</div>
            <select class="select" id="fDigi">
              <option value="">Todos</option>
              <option value="1">Digitalizados</option>
              <option value="0">Pendientes</option>
            </select>
          </div>
        </div>
      </div>

      <div class="card" id="docFormCard" style="display:none"></div>

      <div class="card">
        <div class="toolbar">
          <div>
            <div class="card__title">Inventario</div>
            <div class="card__subtitle">RF07/RF12/RF11: ubicación y estado físico incluidos.</div>
          </div>
          <div class="spacer"></div>
          <button class="btn btn--ghost" id="btnExportDocs" type="button">Exportar CSV</button>
        </div>
        <div style="height:12px"></div>
        <div style="overflow:auto">
          <table class="table">
            <thead>
              <tr>
                <th>Código</th>
                <th>Título</th>
                <th>Categoría / Serie</th>
                <th>Ubicación</th>
                <th>Estado</th>
                <th>Digital</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody id="docsTbody"></tbody>
          </table>
        </div>
        <div class="help" id="docsCount" style="margin-top:10px"></div>
      </div>
    </div>
  `);

  view.appendChild(node);

  function listFiltered() {
    const q = String($("#q").value || "").trim().toLowerCase();
    const fStatus = $("#fStatus").value;
    const fDigi = $("#fDigi").value;
    let rows = [...getDB().docs];

    if (q) {
      rows = rows.filter((d) => {
        const hay = `${d.code} ${d.title} ${d.category} ${d.serie} ${d.subserie} ${d.keywords} ${d.author}`.toLowerCase();
        return hay.includes(q);
      });
    }
    if (fStatus) rows = rows.filter((d) => d.status === fStatus);
    if (fDigi !== "") rows = rows.filter((d) => (fDigi === "1" ? d.isDigitalized : !d.isDigitalized));

    rows.sort((a, b) => (a.code || "").localeCompare(b.code || ""));
    return rows;
  }

  function renderTable() {
    const tbody = $("#docsTbody");
    tbody.innerHTML = "";
    const rows = listFiltered();
    for (const d of rows) {
      const tr = el(`
        <tr>
          <td><b>${escapeHtml(d.code)}</b><div class="help">${escapeHtml(d.serie || "—")} / ${escapeHtml(d.subserie || "—")}</div></td>
          <td>${escapeHtml(d.title)}<div class="help">${escapeHtml(d.author || "—")}</div></td>
          <td>${escapeHtml(d.category || "—")}</td>
          <td>
            <div class="help">
              ${escapeHtml(d.location?.archivo || "—")} · ${escapeHtml(d.location?.estante || "—")} · ${escapeHtml(d.location?.caja || "—")} · ${escapeHtml(d.location?.carpeta || "—")}
            </div>
          </td>
          <td>
            ${docTagStatus(d)}
            <div class="help">Físico: ${escapeHtml(d.physicalState || "—")}</div>
          </td>
          <td>
            ${docTagDigital(d)}
            <div class="help">${(d.files?.length ?? 0)} archivo(s)</div>
          </td>
          <td>
            <div class="toolbar">
              <button class="btn btn--ghost" data-act="view">Ver</button>
              <button class="btn btn--ghost" data-act="edit" ${hasPerm(PERMS.DOC_UPDATE) ? "" : "disabled"}>Editar</button>
              <button class="btn btn--danger" data-act="del" ${hasPerm(PERMS.DOC_DELETE) ? "" : "disabled"}>Eliminar</button>
            </div>
          </td>
        </tr>
      `);
      tr.querySelectorAll("button").forEach((b) => {
        b.addEventListener("click", async () => {
          const act = b.getAttribute("data-act");
          if (act === "view") openDocForm(d.id, { mode: "view" });
          if (act === "edit") openDocForm(d.id, { mode: "edit" });
          if (act === "del") {
            const ok = await confirmDialog({
              title: "Eliminar documento",
              body: `Se eliminará ${d.code} — ${d.title}.`,
              confirmText: "Eliminar",
              danger: true,
            });
            if (!ok) return;
            setDB((dbx) => {
              dbx.docs = dbx.docs.filter((x) => x.id !== d.id);
            });
            logActivity("docs:delete", { docId: d.id, code: d.code });
            toast("Eliminado", "Documento eliminado del inventario.", "ok");
            renderTable();
          }
        });
      });
      tbody.appendChild(tr);
    }
    $("#docsCount").textContent = `Mostrando ${rows.length} documento(s).`;
  }

  function openDocForm(docId, { mode }) {
    const card = $("#docFormCard");
    const dbx = getDB();
    const existing = docId ? dbx.docs.find((d) => d.id === docId) : null;
    const canEdit = mode !== "view" && hasPerm(PERMS.DOC_UPDATE);
    const canCreate = !existing && hasPerm(PERMS.DOC_CREATE);
    if (!existing && !canCreate) return toast("Sin permisos", "No puedes crear documentos.", "bad");

    const d = existing
      ? structuredClone(existing)
      : {
          id: uid("doc"),
          code: "",
          title: "",
          category: "",
          serie: "",
          subserie: "",
          author: "",
          keywords: "",
          description: "",
          physicalState: "Bueno",
          physicalObs: "",
          location: { archivo: "Central", estante: "", caja: "", carpeta: "" },
          isDigitalized: false,
          files: [],
          status: "Disponible",
          createdAt: nowISO(),
          updatedAt: nowISO(),
          updatedBy: u.id,
        };

    card.style.display = "block";
    card.innerHTML = `
      <div class="toolbar">
        <div style="min-width:0">
          <div class="card__title">${existing ? "Documento" : "Nuevo documento"}</div>
          <div class="card__subtitle">${mode === "view" ? "Vista" : "Edición"} · RF04/RF06/RF09/RF11/RF12</div>
        </div>
        <div class="spacer"></div>
        <button class="btn btn--ghost" id="btnCloseDocForm" type="button">Cerrar</button>
      </div>
      <div style="height:12px"></div>
      <form id="docForm" class="grid">
        <div class="grid grid--3">
          <div class="field">
            <div class="label">Código (único)</div>
            <input class="input" name="code" value="${escapeHtml(d.code)}" ${existing ? "readonly" : ""} ${mode === "view" ? "readonly" : ""} placeholder="DOC-003" />
            <div class="help">RF04: no permitir códigos duplicados.</div>
          </div>
          <div class="field" style="grid-column: span 2;">
            <div class="label">Título</div>
            <input class="input" name="title" value="${escapeHtml(d.title)}" ${mode === "view" ? "readonly" : ""} placeholder="Título del documento" />
          </div>
        </div>

        <div class="grid grid--3">
          <div class="field">
            <div class="label">Categoría</div>
            <input class="input" name="category" value="${escapeHtml(d.category)}" ${mode === "view" ? "readonly" : ""} placeholder="Administrativo / Jurídico..." />
          </div>
          <div class="field">
            <div class="label">Serie</div>
            <input class="input" name="serie" value="${escapeHtml(d.serie)}" ${mode === "view" ? "readonly" : ""} placeholder="Actas / Contratos..." />
          </div>
          <div class="field">
            <div class="label">Subserie</div>
            <input class="input" name="subserie" value="${escapeHtml(d.subserie)}" ${mode === "view" ? "readonly" : ""} placeholder="Consejo / Servicios..." />
          </div>
        </div>

        <div class="grid grid--2">
          <div class="field">
            <div class="label">Autor / Dependencia</div>
            <input class="input" name="author" value="${escapeHtml(d.author)}" ${mode === "view" ? "readonly" : ""} placeholder="Secretaría General..." />
          </div>
          <div class="field">
            <div class="label">Palabras clave</div>
            <input class="input" name="keywords" value="${escapeHtml(d.keywords)}" ${mode === "view" ? "readonly" : ""} placeholder="acta, contrato, ..." />
          </div>
        </div>

        <div class="field">
          <div class="label">Descripción</div>
          <textarea class="textarea" name="description" ${mode === "view" ? "readonly" : ""} placeholder="Descripción del documento...">${escapeHtml(d.description)}</textarea>
        </div>

        <div class="grid grid--3">
          <div class="field">
            <div class="label">Estado físico</div>
            <select class="select" name="physicalState" ${mode === "view" ? "disabled" : ""}>
              ${["Bueno", "Deteriorado", "Restauración"].map((x) => `<option ${d.physicalState === x ? "selected" : ""}>${x}</option>`).join("")}
            </select>
          </div>
          <div class="field" style="grid-column: span 2;">
            <div class="label">Observaciones (estado físico)</div>
            <input class="input" name="physicalObs" value="${escapeHtml(d.physicalObs || "")}" ${mode === "view" ? "readonly" : ""} placeholder="Observaciones..." />
          </div>
        </div>

        <div class="card" style="padding:12px; background: rgba(255,255,255,0.03); border: 1px dashed rgba(255,255,255,0.12)">
          <div class="card__title">Ubicación física</div>
          <div class="card__subtitle">RF12: archivo / estante / caja / carpeta</div>
          <div style="height:12px"></div>
          <div class="grid grid--4" style="grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px;">
            <div class="field">
              <div class="label">Archivo</div>
              <input class="input" name="loc_archivo" value="${escapeHtml(d.location?.archivo || "")}" ${mode === "view" ? "readonly" : ""} />
            </div>
            <div class="field">
              <div class="label">Estante</div>
              <input class="input" name="loc_estante" value="${escapeHtml(d.location?.estante || "")}" ${mode === "view" ? "readonly" : ""} />
            </div>
            <div class="field">
              <div class="label">Caja</div>
              <input class="input" name="loc_caja" value="${escapeHtml(d.location?.caja || "")}" ${mode === "view" ? "readonly" : ""} />
            </div>
            <div class="field">
              <div class="label">Carpeta</div>
              <input class="input" name="loc_carpeta" value="${escapeHtml(d.location?.carpeta || "")}" ${mode === "view" ? "readonly" : ""} />
            </div>
          </div>
        </div>

        <div class="toolbar">
          <div class="help">
            Creado: ${formatDate(d.createdAt)} · Modificado: ${formatDate(d.updatedAt)}
          </div>
          <div class="spacer"></div>
          ${mode === "view" ? "" : `<button class="btn btn--primary" type="submit">${existing ? "Guardar cambios" : "Registrar documento"}</button>`}
        </div>
      </form>
    `;

    $("#btnCloseDocForm").addEventListener("click", () => {
      card.style.display = "none";
      card.innerHTML = "";
    });

    if (mode === "view") return;
    if (existing && !canEdit) return;

    $("#docForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(e.currentTarget);
      const code = String(fd.get("code") || "").trim();
      const title = String(fd.get("title") || "").trim();
      if (!code || !title) return toast("Validación", "Código y título son obligatorios.", "warn");

      const newDoc = {
        ...d,
        code,
        title,
        category: String(fd.get("category") || "").trim(),
        serie: String(fd.get("serie") || "").trim(),
        subserie: String(fd.get("subserie") || "").trim(),
        author: String(fd.get("author") || "").trim(),
        keywords: String(fd.get("keywords") || "").trim(),
        description: String(fd.get("description") || "").trim(),
        physicalState: String(fd.get("physicalState") || "Bueno"),
        physicalObs: String(fd.get("physicalObs") || "").trim(),
        location: {
          archivo: String(fd.get("loc_archivo") || "").trim(),
          estante: String(fd.get("loc_estante") || "").trim(),
          caja: String(fd.get("loc_caja") || "").trim(),
          carpeta: String(fd.get("loc_carpeta") || "").trim(),
        },
        updatedAt: nowISO(),
        updatedBy: u.id,
      };

      try {
        setDB((dbz) => {
          if (!existing) {
            const dup = dbz.docs.some((x) => x.code.toLowerCase() === code.toLowerCase());
            if (dup) throw new Error("DUP_CODE");
            dbz.docs.push(newDoc);
          } else {
            const idx = dbz.docs.findIndex((x) => x.id === existing.id);
            if (idx >= 0) dbz.docs[idx] = newDoc;
          }
        });
      } catch (err) {
        if (String(err?.message) === "DUP_CODE") return toast("Código duplicado", "Ya existe un documento con ese código.", "bad");
        throw err;
      }

      logActivity(existing ? "docs:update" : "docs:create", { docId: newDoc.id, code: newDoc.code });
      toast("Guardado", existing ? "Documento actualizado." : "Documento registrado.", "ok");
      renderTable();
      card.style.display = "none";
      card.innerHTML = "";
    });
  }

  $("#btnNewDoc").addEventListener("click", () => openDocForm(null, { mode: "edit" }));
  $("#q").addEventListener("input", renderTable);
  $("#fStatus").addEventListener("change", renderTable);
  $("#fDigi").addEventListener("change", renderTable);

  $("#btnExportDocs").addEventListener("click", () => {
    const rows = listFiltered().map((d) => ({
      code: d.code,
      title: d.title,
      category: d.category,
      serie: d.serie,
      subserie: d.subserie,
      status: d.status,
      digitalized: d.isDigitalized ? "Sí" : "No",
      archivo: d.location?.archivo ?? "",
      estante: d.location?.estante ?? "",
      caja: d.location?.caja ?? "",
      carpeta: d.location?.carpeta ?? "",
      physicalState: d.physicalState ?? "",
      createdAt: d.createdAt,
      updatedAt: d.updatedAt,
    }));
    const csv = toCSV(rows, [
      { key: "code", label: "Código" },
      { key: "title", label: "Título" },
      { key: "category", label: "Categoría" },
      { key: "serie", label: "Serie" },
      { key: "subserie", label: "Subserie" },
      { key: "status", label: "Estado" },
      { key: "digitalized", label: "Digitalizado" },
      { key: "archivo", label: "Archivo" },
      { key: "estante", label: "Estante" },
      { key: "caja", label: "Caja" },
      { key: "carpeta", label: "Carpeta" },
      { key: "physicalState", label: "Estado físico" },
      { key: "createdAt", label: "Creado" },
      { key: "updatedAt", label: "Modificado" },
    ]);
    downloadText(`inventario_${new Date().toISOString().slice(0,10)}.csv`, csv, "text/csv;charset=utf-8");
    logActivity("reports:export_csv", { type: "inventario", rows: rows.length });
    toast("Exportación", "Inventario exportado a CSV (demo).", "ok");
  });

  renderTable();
  if (forceNew && hasPerm(PERMS.DOC_CREATE)) openDocForm(null, { mode: "edit" });
}

function viewLoans() {
  const u = requireAuth();
  if (!u) return;
  const canManage = hasPerm(PERMS.LOAN_MANAGE);
  const canRequest = hasPerm(PERMS.LOAN_REQUEST) || canManage;
  if (!canRequest) {
    setTitle("Préstamos", "Sin permisos");
    $("#view").innerHTML = `<div class="card"><div class="card__title">Acceso restringido</div><div class="card__subtitle">Tu rol no gestiona préstamos.</div></div>`;
    return;
  }

  setTitle("Préstamos", "Solicitud, entrega, devolución e historial");
  const view = $("#view");
  view.innerHTML = "";

  const db = getDB();
  const docs = db.docs;
  const loans = db.loans;

  const node = el(`
    <div class="grid">
      <div class="card">
        <div class="card__title">Registrar solicitud de préstamo</div>
        <div class="card__subtitle">RF13/RF14/RF15/RF16: flujo completo.</div>
        <div style="height:12px"></div>
        <form id="loanForm" class="grid grid--3">
          <div class="field" style="grid-column: span 2;">
            <div class="label">Documento</div>
            <select class="select" name="docId" id="loanDoc"></select>
            <div class="help">Solo documentos disponibles.</div>
          </div>
          <div class="field">
            <div class="label">Solicitante</div>
            <input class="input" name="requester" placeholder="Nombre del solicitante" value="${escapeHtml(u.name)}" />
          </div>
          <div class="field">
            <div class="label">Fecha préstamo</div>
            <input class="input" name="loanDate" type="date" />
          </div>
          <div class="field">
            <div class="label">Fecha devolución (estimada)</div>
            <input class="input" name="dueDate" type="date" />
          </div>
          <div class="field" style="grid-column: span 3;">
            <div class="toolbar">
              <button class="btn btn--primary" type="submit">Registrar solicitud</button>
              <span class="help">${canManage ? "Luego podrás marcar entrega y devolución." : "Quedará como solicitud; un archivista gestiona la entrega/devolución."}</span>
            </div>
          </div>
        </form>
      </div>

      <div class="card">
        <div class="toolbar">
          <div>
            <div class="card__title">Préstamos</div>
            <div class="card__subtitle">${canManage ? "Activos y cerrados (historial)." : "Tus solicitudes (historial)."}</div>
          </div>
          <div class="spacer"></div>
          <button class="btn btn--ghost" id="btnExportLoans" type="button">Exportar CSV</button>
        </div>
        <div style="height:12px"></div>
        <div style="overflow:auto">
          <table class="table">
            <thead>
              <tr>
                <th>Documento</th>
                <th>Solicitante</th>
                <th>Fechas</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody id="loansTbody"></tbody>
          </table>
        </div>
      </div>
    </div>
  `);
  view.appendChild(node);

  function availableDocs() {
    const dbx = getDB();
    return dbx.docs.filter((d) => d.status !== "Prestado");
  }

  function refreshDocOptions() {
    const sel = $("#loanDoc");
    sel.innerHTML = "";
    for (const d of availableDocs()) {
      sel.appendChild(el(`<option value="${d.id}">${escapeHtml(d.code)} — ${escapeHtml(d.title)}</option>`));
    }
    if (sel.options.length === 0) {
      sel.appendChild(el(`<option value="">(No hay documentos disponibles)</option>`));
    }
  }

  function loanRowTag(l) {
    if (l.status === "Prestado") return `<span class="tag tag--warn">Prestado</span>`;
    if (l.status === "Devuelto") return `<span class="tag tag--ok">Devuelto</span>`;
    return `<span class="tag">En curso</span>`;
  }

  function renderLoans() {
    const dbx = getDB();
    const tbody = $("#loansTbody");
    tbody.innerHTML = "";
    let rows = [...dbx.loans];
    if (!canManage) rows = rows.filter((l) => l.createdBy === u.id);
    rows.sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));

    for (const l of rows) {
      const d = dbx.docs.find((x) => x.id === l.docId);
      const tr = el(`
        <tr>
          <td><b>${escapeHtml(d?.code || "—")}</b><div class="help">${escapeHtml(d?.title || "Documento eliminado")}</div></td>
          <td>${escapeHtml(l.requester)}<div class="help">Registró: ${escapeHtml(dbx.users.find((u) => u.id === l.createdBy)?.name || "—")}</div></td>
          <td>
            <div class="help">
              Solicitud: ${formatDate(l.requestedAt)}<br/>
              Préstamo: ${l.loanDate || "—"} · Est.: ${l.dueDate || "—"}<br/>
              Devolución: ${l.returnDate || "—"}
            </div>
          </td>
          <td>${loanRowTag(l)}</td>
          <td>
            <div class="toolbar">
              <button class="btn btn--ghost" data-act="deliver" ${canManage ? (l.status === "Prestado" ? "disabled" : "") : "disabled"}>Marcar entrega</button>
              <button class="btn btn--ghost" data-act="return" ${canManage ? (l.status !== "Prestado" ? "disabled" : "") : "disabled"}>Registrar devolución</button>
            </div>
          </td>
        </tr>
      `);

      tr.querySelectorAll("button").forEach((b) => {
        b.addEventListener("click", async () => {
          const act = b.getAttribute("data-act");
          if (act === "deliver") {
            if (!canManage) return;
            const ok = await confirmDialog({ title: "Registrar entrega", body: "El documento quedará marcado como PRESTADO.", confirmText: "Marcar como prestado", danger: false });
            if (!ok) return;
            setDB((dbz) => {
              const loan = dbz.loans.find((x) => x.id === l.id);
              if (!loan) return;
              loan.status = "Prestado";
              loan.deliveredAt = nowISO();
              const doc = dbz.docs.find((x) => x.id === loan.docId);
              if (doc) doc.status = "Prestado";
            });
            logActivity("loans:deliver", { loanId: l.id, docId: l.docId });
            toast("Entrega registrada", "Documento marcado como prestado.", "ok");
            refreshDocOptions();
            renderLoans();
          }
          if (act === "return") {
            if (!canManage) return;
            const ok = await confirmDialog({ title: "Registrar devolución", body: "El documento volverá a estar DISPONIBLE.", confirmText: "Registrar devolución", danger: false });
            if (!ok) return;
            setDB((dbz) => {
              const loan = dbz.loans.find((x) => x.id === l.id);
              if (!loan) return;
              loan.status = "Devuelto";
              loan.returnedAt = nowISO();
              const doc = dbz.docs.find((x) => x.id === loan.docId);
              if (doc) doc.status = "Disponible";
            });
            logActivity("loans:return", { loanId: l.id, docId: l.docId });
            toast("Devolución registrada", "Documento disponible nuevamente.", "ok");
            refreshDocOptions();
            renderLoans();
          }
        });
      });
      tbody.appendChild(tr);
    }
  }

  $("#loanForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const docId = String(fd.get("docId") || "");
    const requester = String(fd.get("requester") || "").trim();
    const loanDate = String(fd.get("loanDate") || "");
    const dueDate = String(fd.get("dueDate") || "");
    if (!docId) return toast("Sin documento", "No hay documento disponible para préstamo.", "warn");
    if (!requester) return toast("Validación", "Ingresa el solicitante.", "warn");

    setDB((dbz) => {
      const doc = dbz.docs.find((d) => d.id === docId);
      if (!doc) throw new Error("DOC_MISSING");
      if (doc.status === "Prestado") throw new Error("DOC_NOT_AVAILABLE");
      dbz.loans.unshift({
        id: uid("loan"),
        docId,
        requester,
        requestedAt: nowISO(),
        loanDate,
        dueDate,
        status: "En curso",
        createdAt: nowISO(),
        createdBy: u.id,
      });
    });
    logActivity("loans:request", { docId, requester, loanDate, dueDate });
    toast(
      "Solicitud registrada",
      canManage ? "Ahora puedes marcar la entrega del préstamo." : "Un archivista podrá marcar la entrega y la devolución.",
      "ok"
    );
    e.currentTarget.reset();
    refreshDocOptions();
    renderLoans();
  });

  $("#btnExportLoans").addEventListener("click", () => {
    const dbx = getDB();
    let src = dbx.loans;
    if (!canManage) src = src.filter((l) => l.createdBy === u.id);
    const rows = src.map((l) => {
      const d = dbx.docs.find((x) => x.id === l.docId);
      return {
        docCode: d?.code ?? "",
        docTitle: d?.title ?? "",
        requester: l.requester,
        status: l.status,
        requestedAt: l.requestedAt,
        deliveredAt: l.deliveredAt ?? "",
        returnedAt: l.returnedAt ?? "",
        loanDate: l.loanDate ?? "",
        dueDate: l.dueDate ?? "",
      };
    });
    const csv = toCSV(rows, [
      { key: "docCode", label: "Código documento" },
      { key: "docTitle", label: "Título" },
      { key: "requester", label: "Solicitante" },
      { key: "status", label: "Estado" },
      { key: "requestedAt", label: "Solicitud" },
      { key: "deliveredAt", label: "Entrega" },
      { key: "returnedAt", label: "Devolución" },
      { key: "loanDate", label: "Fecha préstamo" },
      { key: "dueDate", label: "Fecha devolución est." },
    ]);
    downloadText(`prestamos_${new Date().toISOString().slice(0,10)}.csv`, csv, "text/csv;charset=utf-8");
    logActivity("reports:export_csv", { type: "prestamos", rows: rows.length });
    toast("Exportación", "Reporte de préstamos exportado a CSV (demo).", "ok");
  });

  refreshDocOptions();
  renderLoans();
}

function viewDigi() {
  const u = requireAuth();
  if (!u) return;
  if (!hasPerm(PERMS.DIGI_MANAGE) && !hasPerm(PERMS.FILE_VIEW)) {
    setTitle("Digitalización", "Sin permisos");
    $("#view").innerHTML = `<div class="card"><div class="card__title">Acceso restringido</div><div class="card__subtitle">No puedes ver ni gestionar digitalización.</div></div>`;
    return;
  }
  setTitle("Digitalización", "Pendientes, carga y consulta de archivos");

  const view = $("#view");
  view.innerHTML = "";
  const db = getDB();

  const node = el(`
    <div class="grid">
      <div class="card">
        <div class="toolbar">
          <div>
            <div class="card__title">Pendientes de digitalización</div>
            <div class="card__subtitle">HU17/RF18: marcar como digitalizado y registrar responsable.</div>
          </div>
          <div class="spacer"></div>
          <button class="btn btn--ghost" id="btnExportDigi" type="button">Exportar CSV</button>
        </div>
        <div style="height:12px"></div>
        <div style="overflow:auto">
          <table class="table">
            <thead>
              <tr>
                <th>Documento</th>
                <th>Estado</th>
                <th>Archivos</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody id="digiTbody"></tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card__title">Consulta de documentos digitalizados</div>
        <div class="card__subtitle">RF20/RF21: ver y descargar con permisos.</div>
        <div style="height:12px"></div>
        <div class="field">
          <div class="label">Buscar documento (código o título)</div>
          <input class="input" id="dq" placeholder="DOC-001..." />
        </div>
        <div style="height:12px"></div>
        <div id="digitalList" class="grid"></div>
      </div>
    </div>
  `);
  view.appendChild(node);

  function renderPending() {
    const tbody = $("#digiTbody");
    tbody.innerHTML = "";
    const dbx = getDB();
    const rows = [...dbx.docs].sort((a, b) => (a.code || "").localeCompare(b.code || ""));
    for (const d of rows) {
      const tr = el(`
        <tr>
          <td><b>${escapeHtml(d.code)}</b><div class="help">${escapeHtml(d.title)}</div></td>
          <td>${docTagDigital(d)} <div class="help">Inventario: ${escapeHtml(d.status)}</div></td>
          <td><span class="tag">${(d.files?.length ?? 0)} archivo(s)</span></td>
          <td>
            <div class="toolbar">
              <button class="btn btn--ghost" data-act="toggle" ${hasPerm(PERMS.DIGI_MANAGE) ? "" : "disabled"}>${d.isDigitalized ? "Marcar NO digitalizado" : "Marcar digitalizado"}</button>
              <button class="btn btn--primary" data-act="upload" ${hasPerm(PERMS.FILE_UPLOAD) ? "" : "disabled"}>Cargar archivo</button>
            </div>
          </td>
        </tr>
      `);
      tr.querySelectorAll("button").forEach((b) => {
        b.addEventListener("click", async () => {
          const act = b.getAttribute("data-act");
          if (act === "toggle") {
            setDB((dbz) => {
              const doc = dbz.docs.find((x) => x.id === d.id);
              if (!doc) return;
              doc.isDigitalized = !doc.isDigitalized;
              doc.updatedAt = nowISO();
              doc.updatedBy = u.id;
            });
            logActivity("digi:toggle", { docId: d.id, code: d.code, isDigitalized: !d.isDigitalized });
            toast("Actualizado", "Estado de digitalización actualizado.", "ok");
            renderPending();
            renderDigital();
          }
          if (act === "upload") {
            if (!hasPerm(PERMS.FILE_UPLOAD)) return;
            const input = document.createElement("input");
            input.type = "file";
            input.accept = ".pdf,image/*";
            input.onchange = () => {
              const f = input.files?.[0];
              if (!f) return;
              if (f.size > 20 * 1024 * 1024) return toast("Archivo muy grande", "Máximo 20MB (RF19).", "bad");

              const reader = new FileReader();
              reader.onload = () => {
                const content = String(reader.result || "");
                setDB((dbz) => {
                  const doc = dbz.docs.find((x) => x.id === d.id);
                  if (!doc) return;
                  doc.files = doc.files || [];
                  const exists = doc.files.some((x) => x.name === f.name && x.size === f.size);
                  if (!exists) {
                    doc.files.push({ id: uid("fil"), name: f.name, type: f.type || "application/octet-stream", size: f.size, addedAt: nowISO(), content });
                  }
                  doc.isDigitalized = true;
                  doc.updatedAt = nowISO();
                  doc.updatedBy = u.id;
                });
                logActivity("files:upload", { docId: d.id, code: d.code, name: f.name, size: f.size });
                toast("Archivo cargado", "Archivo asociado al documento (demo).", "ok");
                renderPending();
                renderDigital();
              };
              reader.readAsDataURL(f);
            };
            input.click();
          }
        });
      });
      tbody.appendChild(tr);
    }
  }

  function renderDigital() {
    const q = String($("#dq").value || "").trim().toLowerCase();
    const host = $("#digitalList");
    host.innerHTML = "";
    const dbx = getDB();
    const rows = dbx.docs.filter((d) => d.isDigitalized);
    const filtered = q
      ? rows.filter((d) => `${d.code} ${d.title} ${d.category} ${d.keywords}`.toLowerCase().includes(q))
      : rows;

    for (const d of filtered) {
      const card = el(`
        <div class="card">
          <div class="toolbar">
            <div style="min-width:0">
              <div class="card__title">${escapeHtml(d.code)} — ${escapeHtml(d.title)}</div>
              <div class="card__subtitle">${escapeHtml(d.category || "—")} · ${(d.files?.length ?? 0)} archivo(s)</div>
            </div>
            <div class="spacer"></div>
            <span class="tag tag--ok">Acceso autorizado (demo)</span>
          </div>
          <div style="height:10px"></div>
          <div class="grid">
            <div class="help">Archivos:</div>
            <div class="toolbar" style="flex-wrap:wrap" data-files></div>
          </div>
        </div>
      `);

      const filesHost = card.querySelector("[data-files]");
      const files = d.files || [];
      if (files.length === 0) {
        filesHost.appendChild(el(`<span class="help">No hay archivos asociados.</span>`));
      } else {
        for (const f of files) {
          const btnView = el(`<button class="btn btn--ghost" type="button">Ver: ${escapeHtml(f.name)}</button>`);
          btnView.addEventListener("click", () => {
            if (!hasPerm(PERMS.FILE_VIEW)) return toast("Sin permisos", "No puedes visualizar archivos.", "bad");
            logActivity("files:view", { docId: d.id, fileId: f.id, name: f.name });
            const w = window.open();
            if (w) w.location.href = f.content;
          });
          filesHost.appendChild(btnView);

          const btnDl = el(`<button class="btn btn--primary" type="button">Descargar</button>`);
          btnDl.disabled = !hasPerm(PERMS.FILE_DOWNLOAD);
          btnDl.addEventListener("click", () => {
            if (!hasPerm(PERMS.FILE_DOWNLOAD)) return toast("Sin permisos", "No puedes descargar (RF21/RNF03).", "bad");
            logActivity("files:download", { docId: d.id, fileId: f.id, name: f.name });
            const a = document.createElement("a");
            a.href = f.content;
            a.download = f.name;
            document.body.appendChild(a);
            a.click();
            a.remove();
            toast("Descarga", "Descarga iniciada (demo).", "ok");
          });
          filesHost.appendChild(btnDl);
        }
      }

      host.appendChild(card);
    }
    if (filtered.length === 0) {
      host.appendChild(el(`<div class="help">No hay documentos digitalizados que coincidan con tu búsqueda.</div>`));
    }
  }

  $("#dq").addEventListener("input", renderDigital);
  $("#btnExportDigi").addEventListener("click", () => {
    const dbx = getDB();
    const rows = dbx.docs.map((d) => ({
      code: d.code,
      title: d.title,
      digitalized: d.isDigitalized ? "Sí" : "No",
      files: (d.files?.length ?? 0),
      updatedAt: d.updatedAt,
    }));
    const csv = toCSV(rows, [
      { key: "code", label: "Código" },
      { key: "title", label: "Título" },
      { key: "digitalized", label: "Digitalizado" },
      { key: "files", label: "Archivos" },
      { key: "updatedAt", label: "Última modificación" },
    ]);
    downloadText(`digitalizacion_${new Date().toISOString().slice(0,10)}.csv`, csv, "text/csv;charset=utf-8");
    logActivity("reports:export_csv", { type: "digitalizacion", rows: rows.length });
    toast("Exportación", "Reporte de digitalización exportado a CSV (demo).", "ok");
  });

  renderPending();
  renderDigital();
}

function viewReports() {
  const u = requireAuth();
  if (!u) return;
  if (!hasPerm(PERMS.REPORTS)) {
    setTitle("Reportes", "Sin permisos");
    $("#view").innerHTML = `<div class="card"><div class="card__title">Acceso restringido</div><div class="card__subtitle">Tu rol no genera reportes.</div></div>`;
    return;
  }
  setTitle("Reportes", "Inventario, préstamos y digitalización");
  const view = $("#view");
  const db = getDB();
  view.innerHTML = "";

  const node = el(`
    <div class="grid">
      <div class="card">
        <div class="card__title">Generador de reportes</div>
        <div class="card__subtitle">RF22/RF23/RF24/RF30: exportación (mock a CSV).</div>
        <div style="height:12px"></div>
        <form id="repForm" class="grid grid--3">
          <div class="field">
            <div class="label">Tipo</div>
            <select class="select" name="type">
              <option value="inventario">Inventario documental</option>
              <option value="prestamos">Préstamos</option>
              <option value="digitalizacion">Digitalización</option>
            </select>
          </div>
          <div class="field">
            <div class="label">Fecha inicio (opcional)</div>
            <input class="input" name="from" type="date" />
          </div>
          <div class="field">
            <div class="label">Fecha fin (opcional)</div>
            <input class="input" name="to" type="date" />
          </div>
          <div class="field" style="grid-column: span 3;">
            <div class="toolbar">
              <button class="btn btn--primary" type="submit">Generar y exportar CSV</button>
              <span class="help">En producción: PDF/Excel (RF30).</span>
            </div>
          </div>
        </form>
      </div>

      <div class="card">
        <div class="card__title">Vista previa</div>
        <div class="card__subtitle">Muestra las primeras filas del reporte.</div>
        <div style="height:12px"></div>
        <div style="overflow:auto">
          <table class="table">
            <thead><tr id="repHead"></tr></thead>
            <tbody id="repBody"></tbody>
          </table>
        </div>
        <div class="help" id="repHint" style="margin-top:10px"></div>
      </div>
    </div>
  `);
  view.appendChild(node);

  function inRange(iso, from, to) {
    if (!iso) return true;
    const d = new Date(iso);
    const f = from ? new Date(from + "T00:00:00") : null;
    const t = to ? new Date(to + "T23:59:59") : null;
    if (f && d < f) return false;
    if (t && d > t) return false;
    return true;
  }

  function preview(headers, rows) {
    const head = $("#repHead");
    const body = $("#repBody");
    head.innerHTML = "";
    body.innerHTML = "";
    for (const h of headers) head.appendChild(el(`<th>${escapeHtml(h.label)}</th>`));
    const sample = rows.slice(0, 8);
    for (const r of sample) {
      const tr = el(`<tr></tr>`);
      for (const h of headers) tr.appendChild(el(`<td>${escapeHtml(r[h.key])}</td>`));
      body.appendChild(tr);
    }
    $("#repHint").textContent = `Filas: ${rows.length}. Mostrando ${Math.min(8, rows.length)} en vista previa.`;
  }

  $("#repForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const type = String(fd.get("type") || "inventario");
    const from = String(fd.get("from") || "");
    const to = String(fd.get("to") || "");

    let headers = [];
    let rows = [];
    let filename = `reporte_${type}_${new Date().toISOString().slice(0,10)}.csv`;

    const dbx = getDB();
    if (type === "inventario") {
      headers = [
        { key: "code", label: "Código" },
        { key: "title", label: "Título" },
        { key: "category", label: "Categoría" },
        { key: "status", label: "Estado" },
        { key: "digitalized", label: "Digitalizado" },
        { key: "updatedAt", label: "Última modificación" },
      ];
      rows = dbx.docs
        .filter((d) => inRange(d.updatedAt, from, to))
        .map((d) => ({
          code: d.code,
          title: d.title,
          category: d.category,
          status: d.status,
          digitalized: d.isDigitalized ? "Sí" : "No",
          updatedAt: d.updatedAt,
        }));
    }
    if (type === "prestamos") {
      headers = [
        { key: "docCode", label: "Código doc" },
        { key: "requester", label: "Solicitante" },
        { key: "status", label: "Estado" },
        { key: "requestedAt", label: "Solicitud" },
        { key: "returnedAt", label: "Devolución" },
      ];
      rows = dbx.loans
        .filter((l) => inRange(l.requestedAt, from, to))
        .map((l) => {
          const d = dbx.docs.find((x) => x.id === l.docId);
          return { docCode: d?.code ?? "", requester: l.requester, status: l.status, requestedAt: l.requestedAt, returnedAt: l.returnedAt ?? "" };
        });
    }
    if (type === "digitalizacion") {
      headers = [
        { key: "code", label: "Código" },
        { key: "title", label: "Título" },
        { key: "digitalized", label: "Digitalizado" },
        { key: "files", label: "Archivos" },
        { key: "updatedAt", label: "Actualizado" },
      ];
      rows = dbx.docs
        .filter((d) => inRange(d.updatedAt, from, to))
        .map((d) => ({ code: d.code, title: d.title, digitalized: d.isDigitalized ? "Sí" : "No", files: (d.files?.length ?? 0), updatedAt: d.updatedAt }));
    }

    preview(headers, rows);
    const csv = toCSV(rows, headers);
    downloadText(filename, csv, "text/csv;charset=utf-8");
    logActivity("reports:run_export", { type, from, to, rows: rows.length });
    toast("Reporte", "Reporte generado y exportado (CSV).", "ok");
  });

  preview(
    [{ key: "hint", label: "Genera un reporte" }],
    [{ hint: "Selecciona tipo, (opcional) rango de fechas y exporta." }]
  );
}

function viewUsers() {
  const u = requireAuth();
  if (!u) return;
  if (!hasPerm(PERMS.USERS_MANAGE)) {
    setTitle("Usuarios", "Sin permisos");
    $("#view").innerHTML = `<div class="card"><div class="card__title">Acceso restringido</div><div class="card__subtitle">Solo el administrador gestiona usuarios/roles (RF03).</div></div>`;
    return;
  }

  setTitle("Usuarios", "Cuentas, roles y activación");
  const view = $("#view");
  view.innerHTML = "";

  const node = el(`
    <div class="grid">
      <div class="card">
        <div class="card__title">Crear usuario</div>
        <div class="card__subtitle">HU13/RF01/RF03: crear y asignar roles.</div>
        <div style="height:12px"></div>
        <form id="userForm" class="grid grid--3">
          <div class="field">
            <div class="label">Nombre</div>
            <input class="input" name="name" placeholder="Nombre Apellido" />
          </div>
          <div class="field">
            <div class="label">Correo</div>
            <input class="input" name="email" placeholder="correo@institucion.edu" />
          </div>
          <div class="field">
            <div class="label">Contraseña</div>
            <input class="input" name="password" type="password" placeholder="mín. 8 caracteres" />
          </div>
          <div class="field">
            <div class="label">Rol</div>
            <select class="select" name="role">
              <option>${ROLES.ADMIN}</option>
              <option>${ROLES.ARCHIVISTA}</option>
              <option>${ROLES.TECNICO}</option>
              <option>${ROLES.USUARIO}</option>
            </select>
          </div>
          <div class="field" style="grid-column: span 2;">
            <div class="toolbar">
              <button class="btn btn--primary" type="submit">Crear</button>
              <span class="help">En producción: validación, hashing, correo único.</span>
            </div>
          </div>
        </form>
      </div>

      <div class="card">
        <div class="card__title">Listado de usuarios</div>
        <div class="card__subtitle">Activar/desactivar y cambiar roles.</div>
        <div style="height:12px"></div>
        <div style="overflow:auto">
          <table class="table">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Correo</th>
                <th>Rol</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody id="usersTbody"></tbody>
          </table>
        </div>
      </div>
    </div>
  `);
  view.appendChild(node);

  function renderUsers() {
    const dbx = getDB();
    const tbody = $("#usersTbody");
    tbody.innerHTML = "";
    for (const user of [...dbx.users].sort((a,b)=> (a.email||"").localeCompare(b.email||""))) {
      const tr = el(`
        <tr>
          <td><b>${escapeHtml(user.name)}</b><div class="help">Creado: ${formatDate(user.createdAt)}</div></td>
          <td>${escapeHtml(user.email)}</td>
          <td>
            <select class="select" data-role style="min-width: 220px">
              ${Object.values(ROLES).map((r) => `<option ${user.role===r?"selected":""}>${escapeHtml(r)}</option>`).join("")}
            </select>
          </td>
          <td>${user.active ? `<span class="tag tag--ok">Activo</span>` : `<span class="tag tag--bad">Inactivo</span>`}</td>
          <td>
            <div class="toolbar">
              <button class="btn btn--ghost" data-act="toggle">${user.active ? "Desactivar" : "Activar"}</button>
            </div>
          </td>
        </tr>
      `);

      tr.querySelector("[data-role]").addEventListener("change", (e) => {
        const newRole = String(e.target.value);
        setDB((dbz) => {
          const uu = dbz.users.find((x) => x.id === user.id);
          if (!uu) return;
          uu.role = newRole;
        });
        logActivity("users:set_role", { userId: user.id, role: newRole });
        toast("Rol actualizado", `${user.email} → ${newRole}`, "ok");
        renderSidebar();
      });

      tr.querySelector("[data-act='toggle']").addEventListener("click", async () => {
        if (user.id === u.id) return toast("Acción bloqueada", "No puedes desactivar tu propia cuenta en la demo.", "warn");
        const ok = await confirmDialog({
          title: user.active ? "Desactivar usuario" : "Activar usuario",
          body: `${user.active ? "Se desactivará" : "Se activará"} ${user.email}.`,
          confirmText: user.active ? "Desactivar" : "Activar",
          danger: user.active,
        });
        if (!ok) return;
        setDB((dbz) => {
          const uu = dbz.users.find((x) => x.id === user.id);
          if (!uu) return;
          uu.active = !uu.active;
        });
        logActivity("users:toggle_active", { userId: user.id, active: !user.active });
        toast("Actualizado", "Estado del usuario actualizado.", "ok");
        renderUsers();
      });

      tbody.appendChild(tr);
    }
  }

  $("#userForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = String(fd.get("name") || "").trim();
    const email = String(fd.get("email") || "").trim().toLowerCase();
    const password = String(fd.get("password") || "");
    const role = String(fd.get("role") || ROLES.USUARIO);
    if (!name || !email || !password) return toast("Validación", "Completa nombre, correo y contraseña.", "warn");
    if (!/^\S+@\S+\.\S+$/.test(email)) return toast("Correo inválido", "Formato inválido.", "warn");
    if (password.length < 8) return toast("Contraseña corta", "Mínimo 8 caracteres.", "warn");

    try {
      setDB((dbz) => {
        if (dbz.users.some((u2) => u2.email.toLowerCase() === email)) throw new Error("EMAIL_EXISTS");
        dbz.users.push({ id: uid("usr"), name, email, password, role, active: true, createdAt: nowISO() });
      });
    } catch (err) {
      if (String(err?.message) === "EMAIL_EXISTS") return toast("Duplicado", "Ya existe un usuario con ese correo.", "bad");
      throw err;
    }

    logActivity("users:create", { email, role });
    toast("Usuario creado", "Cuenta creada exitosamente.", "ok");
    e.currentTarget.reset();
    renderUsers();
  });

  renderUsers();
}

function viewActivity() {
  const u = requireAuth();
  if (!u) return;
  if (!hasPerm(PERMS.ACTIVITY_VIEW)) {
    setTitle("Actividad", "Sin permisos");
    $("#view").innerHTML = `<div class="card"><div class="card__title">Acceso restringido</div><div class="card__subtitle">Solo admin revisa actividad (HU19/RF27).</div></div>`;
    return;
  }
  setTitle("Actividad", "Bitácora de acciones (auditoría demo)");

  const view = $("#view");
  view.innerHTML = "";

  const node = el(`
    <div class="grid">
      <div class="card">
        <div class="toolbar">
          <div>
            <div class="card__title">Registro de actividades</div>
            <div class="card__subtitle">RF27/RNF05: acciones por usuario y fecha.</div>
          </div>
          <div class="spacer"></div>
          <div class="field" style="width:min(320px, 100%)">
            <div class="label">Filtrar (usuario/acción)</div>
            <input class="input" id="aq" placeholder="auth, docs, loans, files..." />
          </div>
        </div>
        <div style="height:12px"></div>
        <div style="overflow:auto">
          <table class="table">
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Usuario</th>
                <th>Acción</th>
                <th>Detalle</th>
              </tr>
            </thead>
            <tbody id="actTbody"></tbody>
          </table>
        </div>
      </div>
    </div>
  `);
  view.appendChild(node);

  function render() {
    const q = String($("#aq").value || "").trim().toLowerCase();
    const dbx = getDB();
    const tbody = $("#actTbody");
    tbody.innerHTML = "";
    let rows = dbx.activity;
    if (q) {
      rows = rows.filter((a) => {
        const u2 = dbx.users.find((x) => x.id === a.userId);
        const hay = `${a.action} ${u2?.email ?? ""} ${u2?.name ?? ""} ${JSON.stringify(a.detail ?? {})}`.toLowerCase();
        return hay.includes(q);
      });
    }
    for (const a of rows.slice(0, 250)) {
      const u2 = dbx.users.find((x) => x.id === a.userId);
      const tr = el(`
        <tr>
          <td><div class="help">${formatDate(a.at)}</div></td>
          <td>${escapeHtml(u2?.email || "—")}<div class="help">${escapeHtml(u2?.role || "")}</div></td>
          <td><span class="tag">${escapeHtml(a.action)}</span></td>
          <td><div class="help">${escapeHtml(JSON.stringify(a.detail ?? {}))}</div></td>
        </tr>
      `);
      tbody.appendChild(tr);
    }
  }

  $("#aq").addEventListener("input", render);
  render();
}

function viewServer() {
  const u = requireAuth();
  if (!u) return;
  if (!hasPerm(PERMS.SERVER_VIEW)) {
    setTitle("Servidor", "Sin permisos");
    $("#view").innerHTML = `<div class="card"><div class="card__title">Acceso restringido</div><div class="card__subtitle">Tu rol no puede ver el estado del servidor.</div></div>`;
    return;
  }

  setTitle("Servidor", "Estado (simulado) e indicadores del cliente");

  const db = getDB();
  const view = $("#view");
  view.innerHTML = "";

  const navOnline = typeof navigator !== "undefined" ? navigator.onLine : true;
  const pageLoadAt = performance?.timeOrigin ? new Date(performance.timeOrigin).toISOString() : nowISO();
  const mem = performance?.memory
    ? {
        usedMB: Math.round(performance.memory.usedJSHeapSize / 1024 / 1024),
        totalMB: Math.round(performance.memory.totalJSHeapSize / 1024 / 1024),
        limitMB: Math.round(performance.memory.jsHeapSizeLimit / 1024 / 1024),
      }
    : null;

  const docs = db.docs.length;
  const loans = db.loans.length;
  const digi = db.docs.filter((d) => d.isDigitalized).length;

  const approxDbBytes = new Blob([localStorage.getItem(KEYS.DB) ?? ""]).size;
  const approxDbKB = Math.round(approxDbBytes / 1024);

  const node = el(`
    <div class="grid">
      <div class="grid grid--3">
        <div class="kpi">
          <div class="kpi__label">Conectividad</div>
          <div class="kpi__value">${navOnline ? "Online" : "Offline"}</div>
          <div class="kpi__hint">Indicador del navegador (demo).</div>
        </div>
        <div class="kpi">
          <div class="kpi__label">“BD” local (localStorage)</div>
          <div class="kpi__value">${approxDbKB} KB</div>
          <div class="kpi__hint">Tamaño aproximado del JSON guardado.</div>
        </div>
        <div class="kpi">
          <div class="kpi__label">Último arranque de la página</div>
          <div class="kpi__value">${formatDate(pageLoadAt)}</div>
          <div class="kpi__hint">Simula “uptime” del cliente.</div>
        </div>
      </div>

      <div class="card">
        <div class="card__title">Estado del servicio (simulado)</div>
        <div class="card__subtitle">En un sistema real vendría de un endpoint /health del backend.</div>
        <div style="height:12px"></div>
        <div class="grid grid--2">
          <div>
            <div class="label">API</div>
            <div>${navOnline ? `<span class="tag tag--ok">OK</span>` : `<span class="tag tag--bad">Sin red</span>`}</div>
            <div class="help">Mock: depende de navigator.onLine.</div>
          </div>
          <div>
            <div class="label">Base de datos</div>
            <div><span class="tag tag--ok">OK</span></div>
            <div class="help">Mock: localStorage disponible.</div>
          </div>
          <div>
            <div class="label">Documentos</div>
            <div class="help">${docs} en inventario · ${digi} digitalizados · ${loans} préstamos</div>
          </div>
          <div>
            <div class="label">Memoria JS (si el navegador lo expone)</div>
            <div class="help">${mem ? `${mem.usedMB}MB / ${mem.totalMB}MB (límite ${mem.limitMB}MB)` : "No disponible en este navegador."}</div>
          </div>
        </div>
        <div class="card__actions">
          <button class="btn btn--ghost" id="btnRefreshServer" type="button">Actualizar</button>
          <button class="btn btn--primary" id="btnExportHealth" type="button">Exportar estado (TXT)</button>
        </div>
      </div>

      <div class="card">
        <div class="card__title">Notas</div>
        <div class="card__subtitle">Esta pestaña cumple la intención de “estado del servidor” para el mockup.</div>
        <div style="height:12px"></div>
        <div class="help" style="line-height:1.55">
          - En GitHub Pages no hay backend, por eso el “servidor” se simula.<br/>
          - Puedes integrarlo luego con un endpoint real y reemplazar estos indicadores.
        </div>
      </div>
    </div>
  `);

  view.appendChild(node);

  $("#btnRefreshServer").addEventListener("click", () => {
    toast("Actualizado", "Estado refrescado (demo).", "ok");
    renderApp();
  });

  $("#btnExportHealth").addEventListener("click", () => {
    const text =
      `SGD Mockup — Estado (demo)\n` +
      `Fecha: ${new Date().toISOString()}\n` +
      `Online: ${navOnline}\n` +
      `localStorage DB KB aprox: ${approxDbKB}\n` +
      `Docs: ${docs}\n` +
      `Digitalizados: ${digi}\n` +
      `Prestamos: ${loans}\n`;
    downloadText(`estado_servidor_${new Date().toISOString().slice(0, 10)}.txt`, text, "text/plain;charset=utf-8");
    logActivity("server:export_status", { online: navOnline, dbKB: approxDbKB });
    toast("Exportado", "Se descargó un TXT con el estado (demo).", "ok");
  });
}

function notFound() {
  const u = currentUser();
  setTitle("No encontrado", "Ruta inválida");
  $("#view").innerHTML = `
    <div class="card">
      <div class="card__title">Ruta no encontrada</div>
      <div class="card__subtitle">Vuelve al inicio.</div>
      <div class="card__actions">
        <a class="btn btn--primary" href="${u ? "#/home" : "#/auth"}">Ir al inicio</a>
      </div>
    </div>
  `;
}

function parseRoute() {
  const hash = location.hash || "#/home";
  const [path] = hash.split("?");
  return path;
}

function renderView() {
  const route = parseRoute();
  const u = currentUser();

  // botones sesión
  $("#btnLogout").disabled = !u;
  $("#btnLogout").classList.toggle("hide", !u);

  if (!u && route !== "#/auth") {
    location.hash = "#/auth";
    return;
  }

  if (route === "#/auth") return viewAuth();
  if (route === "#/home" || route === "#/") return viewHome();
  if (route === "#/docs") return viewDocs();
  if (route === "#/loans") return viewLoans();
  if (route === "#/digi") return viewDigi();
  if (route === "#/reports") return viewReports();
  if (route === "#/users") return viewUsers();
  if (route === "#/activity") return viewActivity();
  if (route === "#/server") return viewServer();
  return notFound();
}

function renderApp() {
  seedIfEmpty();
  renderSidebar();
  setActiveNav();
  renderView();
  setActiveNav();
}

// UI wiring
document.addEventListener("click", (e) => {
  const sidebar = document.querySelector(".sidebar");
  const isMobile = window.matchMedia("(max-width: 1020px)").matches;
  if (!isMobile) return;
  if (!sidebar?.classList.contains("is-open")) return;
  const within = e.target.closest(".sidebar") || e.target.closest("#btnToggleSidebar");
  if (!within) sidebar.classList.remove("is-open");
});

$("#btnToggleSidebar").addEventListener("click", () => {
  const sidebar = document.querySelector(".sidebar");
  sidebar.classList.toggle("is-open");
});

$("#btnLogout").addEventListener("click", async () => {
  const ok = await confirmDialog({ title: "Cerrar sesión", body: "Se cerrará tu sesión actual.", confirmText: "Cerrar sesión", danger: false });
  if (!ok) return;
  logActivity("auth:logout", {});
  clearSession();
  toast("Sesión cerrada", "Has salido del sistema.", "ok");
  location.hash = "#/auth";
  renderApp();
});

$("#btnResetDemo").addEventListener("click", async () => {
  const ok = await confirmDialog({
    title: "Reiniciar demo",
    body: "Se borrarán los datos del mockup (usuarios/documentos/préstamos/actividad).",
    confirmText: "Reiniciar",
    danger: true,
  });
  if (!ok) return;
  localStorage.removeItem(KEYS.DB);
  localStorage.removeItem(KEYS.SESSION);
  seedIfEmpty();
  toast("Demo reiniciada", "Datos restaurados a estado inicial.", "ok");
  location.hash = "#/auth";
  renderApp();
});

window.addEventListener("hashchange", () => {
  renderApp();
});

// init
seedIfEmpty();
if (!location.hash) location.hash = currentUser() ? "#/home" : "#/auth";
renderApp();

