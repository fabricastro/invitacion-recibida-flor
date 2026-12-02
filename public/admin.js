(() => {
  "use strict";

  const CHOICE_LABEL = { both: "Acto y festejo", act: "Solo acto", party: "Solo festejo", none: "No va" };
  const dateFmt = new Intl.DateTimeFormat("es-AR", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "America/Argentina/San_Juan",
  });

  const $ = (id) => document.getElementById(id);
  const login = $("login");
  const panel = $("panel");
  const logout = $("logout");
  const search = $("search");

  const state = { rsvps: [], messages: [], filter: "all", query: "" };

  async function api(path, options = {}) {
    const res = await fetch(path, { credentials: "same-origin", headers: { "Content-Type": "application/json" }, ...options });
    const data = await res.json().catch(() => ({}));
    return { res, data };
  }

  function show(isAuthed) {
    login.hidden = isAuthed;
    panel.hidden = !isAuthed;
    logout.hidden = !isAuthed;
    if (!isAuthed) $("pw").focus();
  }

  const fold = (text) => text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

  function deleteButton(onConfirm) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "admin-delete";
    btn.textContent = "Borrar";
    btn.addEventListener("click", async () => {
      if (btn.dataset.armed !== "1") {
        btn.dataset.armed = "1";
        btn.textContent = "¿Seguro? Tocá de nuevo";
        setTimeout(() => {
          if (btn.isConnected && !btn.disabled) {
            btn.dataset.armed = "0";
            btn.textContent = "Borrar";
          }
        }, 4000);
        return;
      }
      btn.disabled = true;
      const ok = await onConfirm();
      if (!ok) {
        btn.disabled = false;
        btn.dataset.armed = "0";
        btn.textContent = "No se pudo borrar";
      }
    });
    return btn;
  }

  function renderTally() {
    let act = 0;
    let party = 0;
    let none = 0;
    for (const r of state.rsvps) {
      if (r.choice === "both" || r.choice === "act") act += r.guests;
      if (r.choice === "both" || r.choice === "party") party += r.guests;
      if (r.choice === "none") none += 1;
    }
    $("tally-act").textContent = String(act);
    $("tally-party").textContent = String(party);
    $("tally-none").textContent = String(none);
    $("count-rsvps").textContent = String(state.rsvps.length);
  }

  function renderRsvps() {
    const q = fold(state.query.trim());
    const rows = state.rsvps.filter(
      (r) => (state.filter === "all" || r.choice === state.filter) && (!q || fold(r.name).includes(q)),
    );
    $("rsvp-list").replaceChildren(
      ...rows.map((r) => {
        const li = document.createElement("li");
        li.className = "admin-row";
        const name = document.createElement("span");
        name.className = "admin-row__name";
        name.textContent = r.name;
        const meta = document.createElement("span");
        meta.className = "admin-row__meta";
        const badge = document.createElement("span");
        badge.className = `badge badge--${r.choice}`;
        badge.textContent = CHOICE_LABEL[r.choice] ?? r.choice;
        meta.append(badge);
        if (r.guests > 0) {
          const guests = document.createElement("span");
          guests.className = "admin-row__guests";
          guests.textContent = r.guests === 1 ? "1 persona" : `${r.guests} personas`;
          meta.append(guests);
        }
        const when = document.createElement("span");
        when.textContent = dateFmt.format(new Date(r.updatedAt));
        meta.append(when);
        const actions = document.createElement("span");
        actions.className = "admin-row__actions";
        actions.append(
          deleteButton(async () => {
            const { res } = await api(`/api/admin/rsvps/${r.id}`, { method: "DELETE" });
            if (res.ok) await loadAll();
            return res.ok;
          }),
        );
        li.append(name, actions, meta);
        return li;
      }),
    );
    const empty = $("rsvp-empty");
    empty.hidden = rows.length > 0;
    if (state.rsvps.length > 0 && rows.length === 0) empty.textContent = "Nadie coincide con ese filtro.";
    else empty.textContent = "Todavía nadie confirmó. Las respuestas aparecen acá apenas alguien toca un botón de asistencia.";
  }

  function renderMessages() {
    $("message-list").replaceChildren(
      ...state.messages.map((m) => {
        const li = document.createElement("li");
        li.className = "admin-row";
        const name = document.createElement("span");
        name.className = "admin-row__name";
        name.textContent = m.name;
        const meta = document.createElement("span");
        meta.className = "admin-row__meta";
        meta.textContent = dateFmt.format(new Date(m.createdAt));
        const text = document.createElement("p");
        text.className = "admin-row__text";
        text.textContent = m.message;
        const actions = document.createElement("span");
        actions.className = "admin-row__actions";
        actions.append(
          deleteButton(async () => {
            const { res } = await api(`/api/admin/messages/${m.id}`, { method: "DELETE" });
            if (res.ok) await loadAll();
            return res.ok;
          }),
        );
        li.append(name, actions, meta, text);
        return li;
      }),
    );
    $("message-empty").hidden = state.messages.length > 0;
    $("count-messages").textContent = String(state.messages.length);
  }

  async function loadAll() {
    const [rsvps, messages] = await Promise.all([api("/api/admin/rsvps"), api("/api/admin/messages")]);
    if (rsvps.res.status === 401 || messages.res.status === 401) return show(false);
    show(true);
    state.rsvps = rsvps.data.rsvps ?? [];
    state.messages = messages.data.messages ?? [];
    renderTally();
    renderRsvps();
    renderMessages();
  }

  // Tabs (arrow keys move between them, per the ARIA tabs pattern).
  const tabs = [$("tab-rsvps"), $("tab-messages")];
  function selectTab(tab) {
    for (const t of tabs) {
      const on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      $(t.getAttribute("aria-controls")).hidden = !on;
    }
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => selectTab(tab));
    tab.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const next = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
      selectTab(next);
      next.focus();
    });
  });

  document.querySelectorAll("[data-filter]").forEach((chip) =>
    chip.addEventListener("click", () => {
      state.filter = chip.dataset.filter;
      document.querySelectorAll("[data-filter]").forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
      renderRsvps();
    }),
  );
  search.addEventListener("input", () => {
    state.query = search.value;
    renderRsvps();
  });

  // ExcelJS is ~1 MB, so it loads only when Flor asks for the file.
  const loadScript = (src) =>
    new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = src;
      s.onload = resolve;
      s.onerror = () => reject(new Error(`could not load ${src}`));
      document.head.append(s);
    });
  let excelReady;
  const loadExcel = () =>
    (excelReady ??= Promise.all([loadScript("/vendor/exceljs.min.js"), loadScript("/admin-export.js")]).catch((err) => {
      excelReady = undefined;
      throw err;
    }));

  const excelBtn = $("excel");
  const excelLabel = excelBtn.textContent;
  excelBtn.addEventListener("click", async () => {
    excelBtn.disabled = true;
    excelBtn.textContent = "Armando el Excel…";
    try {
      await loadExcel();
      const wb = window.buildRecibidaWorkbook(window.ExcelJS, { rsvps: state.rsvps, messages: state.messages });
      const buffer = await wb.xlsx.writeBuffer();
      const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "asistencia-recibida-flor.xlsx";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      excelBtn.textContent = excelLabel;
    } catch (err) {
      console.error(err);
      excelBtn.textContent = "No se pudo armar. Probá de nuevo";
    } finally {
      excelBtn.disabled = false;
    }
  });

  login.addEventListener("submit", async (e) => {
    e.preventDefault();
    $("login-err").textContent = "";
    const { res, data } = await api("/api/admin/login", { method: "POST", body: JSON.stringify({ password: $("pw").value }) });
    if (res.ok) loadAll();
    else $("login-err").textContent = data.message || "No se pudo iniciar sesión.";
  });

  logout.addEventListener("click", async () => {
    await api("/api/admin/logout", { method: "POST" });
    show(false);
  });

  loadAll();
})();
