(() => {
  "use strict";

  const RSVP_DONE = {
    both: (n) => (n > 1 ? `Los espero a los  en el acto y en el festejo.` : "Te espero en el acto y en el festejo."),
    act: (n) => (n > 1 ? `Los espero a los  en el acto del jueves 10.` : "Te espero en el acto del jueves 10."),
    party: (n) => (n > 1 ? `Los espero a los  en el festejo del viernes 11.` : "Te espero en el festejo del viernes 11."),
    none: () => "Gracias por avisarme. ¡Te voy a extrañar!",
  };
  const RSVP_STORAGE = "recibida-flor:rsvp";


  const root = document.documentElement;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  root.classList.add("js");

  /* ---------- Beads ---------- */

  function buildBeads(el) {
    const label = el.querySelector(".sr-only");
    const chars = [...el.dataset.beads];
    const n = chars.length;
    const mid = (n - 1) / 2;
    el.style.setProperty("--n", String(n));

    const SVG_NS = "http://www.w3.org/2000/svg";
    const thread = document.createElementNS(SVG_NS, "svg");
    thread.setAttribute("class", "beads__thread");
    thread.setAttribute("aria-hidden", "true");
    thread.append(document.createElementNS(SVG_NS, "path"));
    el.append(thread);

    const make = (k, i, className) => {
      const bead = document.createElement("span");
      bead.className = className;
      bead.setAttribute("aria-hidden", "true");
      bead.style.setProperty("--k", String(k));
      bead.style.setProperty("--kstart", String(-mid - 3.5));
      bead.style.setProperty("--delay", `${(n - 1 - i) * 70}ms`);
      el.append(bead);
      return bead;
    };

    if ("clasp" in el.dataset) {
      const clasp = make(-mid - 1.35, n, "bead bead--clasp");
      clasp.innerHTML = '<svg viewBox="0 0 100 100"><use href="#daisy"/></svg>';
    }

    chars.forEach((ch, i) => {
      const isSpace = ch === " ";
      const bead = make(i - mid, i, isSpace ? "bead bead--spacer" : "bead");
      const face = document.createElement("span");
      face.className = "bead__face";
      if (!isSpace) face.textContent = ch;
      bead.append(face);
    });

    if (label) el.append(label);
  }

  /**
   * Draws a strand's cord as the exact circle the beads are rotated around (see .bead in
   * styles.css): origin sits R bead-sizes below (or above, when R < 0) the centre bead,
   * and bead k lies at angle k * pitch / R.
   */
  function drawStrandThread(el) {
    const bead = el.querySelector(".bead:not(.bead--clasp)");
    const path = el.querySelector(".beads__thread path");
    if (!bead || !path) return;
    const style = getComputedStyle(el);
    const R = parseFloat(style.getPropertyValue("--R"));
    const pitch = parseFloat(style.getPropertyValue("--pitch")) || 1.05;
    const n = [...el.dataset.beads].length;
    const mid = (n - 1) / 2;
    const s = bead.offsetWidth;
    const ox = el.clientWidth / 2;
    const oy = bead.offsetTop + s / 2 + R * s;
    const step = pitch / R;
    const at = (k) => [ox + R * s * Math.sin(k * step), oy - R * s * Math.cos(k * step)];
    const [x0, y0] = at(-mid - ("clasp" in el.dataset ? 1.35 : 0.95));
    const [x1, y1] = at(mid + 0.95);
    const r = Math.abs(R * s);
    path.setAttribute("d", `M${x0.toFixed(2)} ${y0.toFixed(2)} A${r.toFixed(2)} ${r.toFixed(2)} 0 0 ${R > 0 ? 1 : 0} ${x1.toFixed(2)} ${y1.toFixed(2)}`);
  }

  const strands = [...document.querySelectorAll("[data-beads]")];
  strands.forEach(buildBeads);
  strands.forEach(drawStrandThread);

  if ("IntersectionObserver" in window && !reduceMotion.matches) {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-strung");
          io.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    strands.forEach((el) => io.observe(el));
  } else {
    strands.forEach((el) => el.classList.add("is-strung"));
  }

  document.addEventListener("click", (event) => {
    const face = event.target.closest?.(".bead__face");
    if (!face || reduceMotion.matches) return;
    face.classList.remove("is-boing");
    void face.offsetWidth;
    face.classList.add("is-boing");
  });

  /* ---------- Page-long thread ---------- */

  const threadSvg = document.querySelector(".thread");
  const threadPath = document.querySelector(".thread__line");
  let threadLength = 0;
  let threadStart = 0;
  let threadEnd = 1;

  /**
   * Reads where a strand's own cord ends, in page coordinates, straight from its SVG arc
   * (so the strand's tilt and curve are included), plus the outward direction at each end.
   */
  function strandEnds(el) {
    const path = el.querySelector(".beads__thread path");
    const ctm = path.getScreenCTM();
    const length = path.getTotalLength();
    const page = (len) => {
      const p = path.getPointAtLength(len).matrixTransform(ctm);
      return { x: p.x + window.scrollX, y: p.y + window.scrollY };
    };
    const outward = (end, inner) => {
      const dx = end.x - inner.x;
      const dy = end.y - inner.y;
      const n = Math.hypot(dx, dy) || 1;
      return { x: dx / n, y: dy / n };
    };
    const start = page(0);
    const end = page(length);
    const ends = [
      { ...start, t: outward(start, page(Math.min(4, length))) },
      { ...end, t: outward(end, page(Math.max(0, length - 4))) },
    ];
    // The arc may run either way; name the ends by which side of the page they sit on.
    return ends[0].x <= ends[1].x ? { left: ends[0], right: ends[1] } : { left: ends[1], right: ends[0] };
  }

  function drawThread() {
    const width = document.documentElement.clientWidth;
    const height = document.documentElement.scrollHeight;
    threadSvg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    threadSvg.style.height = `${height}px`;
    strands.forEach(drawStrandThread);

    const ends = strands.map(strandEnds);

    // The cord snakes down the page: it leaves one strand's end along that strand's own curve,
    // runs down the side of the content column, and enters the next strand's end the same way.
    // Strands sharing a row are linked directly with a sagging span.
    const minEdge = 8;
    const boxes = strands.map((s) => (s.closest(".hero__words, .section") ?? s).getBoundingClientRect());
    const f = (n) => n.toFixed(1);
    const out = (p, k) => `${f(p.x + p.t.x * k)} ${f(p.y + p.t.y * k)}`;
    let exit = "right";
    let d = "";
    for (let i = 0; i < ends.length - 1; i++) {
      const sameRow = Math.abs(ends[i + 1].left.y - ends[i].left.y) < 80;
      if (sameRow) {
        const a = ends[i].right;
        const b = ends[i + 1].left;
        const k = Math.min(60, Math.abs(b.x - a.x) * 0.4);
        d += `M${f(a.x)} ${f(a.y)} C${out(a, k)} ${out(b, k)} ${f(b.x)} ${f(b.y)} `;
        exit = "right";
        continue;
      }
      const goRight = exit === "right";
      const a = goRight ? ends[i].right : ends[i].left;
      const b = goRight ? ends[i + 1].right : ends[i + 1].left;
      const column = goRight
        ? Math.max(boxes[i].right, boxes[i + 1].right, a.x + 24, b.x + 24)
        : Math.min(boxes[i].left, boxes[i + 1].left, a.x - 24, b.x - 24);
      const edge = goRight ? Math.min(width - minEdge, column) : Math.max(minEdge, column);
      const reach = Math.max(24, Math.abs(edge - a.x));
      const pull = Math.min(120, (b.y - a.y) * 0.2);
      d += `M${f(a.x)} ${f(a.y)} C${out(a, reach * 0.6)} ${f(edge)} ${f(a.y + pull * 0.5)} ${f(edge)} ${f(a.y + pull * 1.5)} `;
      d += `L${f(edge)} ${f(b.y - pull * 1.5)} C${f(edge)} ${f(b.y - pull * 0.5)} ${out(b, Math.max(24, Math.abs(edge - b.x)) * 0.6)} ${f(b.x)} ${f(b.y)} `;
      exit = goRight ? "left" : "right";
    }
    threadPath.setAttribute("d", d.trim());
    threadLength = threadPath.getTotalLength();
    threadStart = ends.length ? ends[0].right.y : 0;
    threadEnd = ends.length ? ends[ends.length - 1].left.y : 1;
    threadPath.style.strokeDasharray = `${threadLength} ${threadLength}`;
    paintThread();
  }

  function paintThread() {
    if (reduceMotion.matches) {
      threadPath.style.strokeDashoffset = "0";
      return;
    }
    const reach = window.scrollY + window.innerHeight * 0.75;
    const progress = Math.min(1, Math.max(0, (reach - threadStart) / (threadEnd - threadStart)));
    threadPath.style.strokeDashoffset = String(threadLength * (1 - progress));
  }

  let resizeTimer = 0;
  const scheduleThread = () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(drawThread, 150);
  };
  window.addEventListener("resize", scheduleThread);
  window.addEventListener("scroll", () => requestAnimationFrame(paintThread), { passive: true });
  document.fonts?.ready.then(drawThread);
  window.addEventListener("load", drawThread);
  if ("ResizeObserver" in window) new ResizeObserver(scheduleThread).observe(document.querySelector("main"));

  /* ---------- Grad cap + cotillón ---------- */

  const cap = document.querySelector(".cap");
  const stage = document.querySelector(".portrait__stage");
  const photo = document.querySelector(".portrait__photo");

  const land = () => requestAnimationFrame(() => cap.classList.add("is-landed"));
  if (photo.complete) setTimeout(land, 350);
  else photo.addEventListener("load", () => setTimeout(land, 350), { once: true });

  const CONFETTI_COLORS = ["#df3f86", "#f47fb0", "#ffffff", "#b98ee8", "#ffd166", "#7fd8c4"];

  function throwConfetti(originX, originY) {
    const layer = document.createElement("div");
    layer.className = "confetti";
    layer.setAttribute("aria-hidden", "true");
    document.body.append(layer);
    const pieces = 70;
    let done = 0;
    for (let i = 0; i < pieces; i++) {
      const piece = document.createElement("i");
      const streamer = Math.random() < 0.35;
      const w = streamer ? 4 : 6 + Math.random() * 6;
      const h = streamer ? 18 + Math.random() * 16 : 6 + Math.random() * 8;
      piece.style.width = `${w}px`;
      piece.style.height = `${h}px`;
      piece.style.background = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
      if (!streamer && Math.random() < 0.4) piece.style.borderRadius = "50%";
      layer.append(piece);

      const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.1;
      const power = 220 + Math.random() * 320;
      const dx = Math.cos(angle) * power;
      const dy = Math.sin(angle) * power;
      const fall = window.innerHeight * (0.55 + Math.random() * 0.4);
      const spin = (Math.random() - 0.5) * 1440;
      const x0 = originX - w / 2;
      const y0 = originY - h / 2;
      const anim = piece.animate(
        [
          { transform: `translate(${x0}px, ${y0}px) rotate(0deg)`, opacity: 1 },
          { transform: `translate(${x0 + dx}px, ${y0 + dy}px) rotate(${spin * 0.4}deg)`, opacity: 1, offset: 0.3 },
          { transform: `translate(${x0 + dx * 1.3}px, ${y0 + dy + fall}px) rotate(${spin}deg)`, opacity: 0 },
        ],
        { duration: 1900 + Math.random() * 1100, easing: "cubic-bezier(.2,.7,.4,1)", fill: "forwards" },
      );
      anim.onfinish = () => {
        done += 1;
        if (done === pieces) layer.remove();
      };
    }
  }

  let tossing = false;
  stage.addEventListener("click", () => {
    if (reduceMotion.matches) {
      const r = stage.getBoundingClientRect();
      throwConfetti(r.left + r.width / 2, r.top + r.height * 0.2);
      return;
    }
    if (tossing) return;
    tossing = true;
    const r = cap.getBoundingClientRect();
    throwConfetti(r.left + r.width / 2, r.top + r.height / 2);
    cap.classList.remove("is-landed");
    cap.style.opacity = "1";
    const rot = getComputedStyle(cap).getPropertyValue("--cap-rot").trim() || "-7deg";
    const toss = cap.animate(
      [
        { transform: `translateY(0) rotate(${rot})` },
        { transform: "translateY(-38svh) rotate(200deg)", offset: 0.45, easing: "cubic-bezier(.3,0,.6,1)" },
        { transform: "translateY(6%) rotate(356deg)", offset: 0.85 },
        { transform: `translateY(0) rotate(calc(360deg + ${rot}))` },
      ],
      { duration: 1400, easing: "cubic-bezier(.2,.8,.3,1)" },
    );
    toss.onfinish = () => {
      // Back on her head: skip the entrance drop, replay only the tassel swing.
      cap.style.opacity = "";
      cap.style.animation = "none";
      cap.classList.add("is-landed");
      const tassel = cap.querySelector(".cap__tassel");
      tassel.style.animation = "none";
      void tassel.getBoundingClientRect();
      tassel.style.animation = "tassel 2s ease-out both";
      tossing = false;
    };
  });

  /* ---------- RSVP ---------- */

  const rsvpName = document.getElementById("r-name");
  const rsvpGuests = document.getElementById("r-guests");

  const guestCount = () => Math.min(10, Math.max(1, Math.round(Number(rsvpGuests.value) || 1)));
  document.querySelectorAll(".stepper__btn").forEach((btn) =>
    btn.addEventListener("click", () => {
      rsvpGuests.value = String(Math.min(10, Math.max(1, guestCount() + Number(btn.dataset.step))));
    }),
  );
  rsvpName.addEventListener("input", () => setFieldError(rsvpName, ""));
  rsvpGuests.addEventListener("input", () => setFieldError(rsvpGuests, ""));

  const rsvpOptions = document.getElementById("rsvp-options");
  const rsvpDone = document.getElementById("rsvp-done");
  const rsvpStatus = document.getElementById("rsvp-status");
  const rsvpWho = document.querySelector(".rsvp__who");
  const rsvpButtons = [...document.querySelectorAll("[data-rsvp]")];

  function showDone(answer, isNew) {
    const first = answer.name.split(" ")[0];
    document.getElementById("rsvp-done-title").textContent = answer.choice === "none" ? `Uf, ${first}` : `¡Listo, ${first}!`;
    document.getElementById("rsvp-done-text").textContent = RSVP_DONE[answer.choice](answer.guests);
    rsvpWho.hidden = true;
    rsvpOptions.hidden = true;
    rsvpDone.hidden = false;
    rsvpDone.classList.toggle("is-new", isNew);
    if (isNew) rsvpDone.focus();
  }

  document.getElementById("rsvp-change").addEventListener("click", () => {
    rsvpDone.hidden = true;
    rsvpWho.hidden = false;
    rsvpOptions.hidden = false;
    rsvpName.focus();
  });

  // Each option records the answer in the guest list Flor sees in the admin panel.
  rsvpButtons.forEach((button) => {
    button.addEventListener("click", async () => {
      rsvpStatus.textContent = "";
      const name = rsvpName.value.trim().replace(/\s+/g, " ");
      if (!name) {
        setFieldError(rsvpName, "Escribí tu nombre para confirmar.");
        rsvpName.focus();
        return;
      }
      const choice = button.dataset.rsvp;
      const guests = choice === "none" ? 0 : guestCount();
      rsvpButtons.forEach((b) => (b.disabled = true));
      try {
        const res = await fetch("/api/rsvps", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ name, choice, guests }),
        });
        const data = await res.json().catch(() => ({}));
        if (res.status === 422 && data.errors) {
          setFieldError(rsvpName, data.errors.name);
          setFieldError(rsvpGuests, data.errors.guests);
          return;
        }
        if (!res.ok) throw new Error(data.message || "No pudimos guardar tu respuesta. Probá de nuevo.");
        const answer = { name, choice, guests };
        try {
          localStorage.setItem(RSVP_STORAGE, JSON.stringify(answer));
        } catch {}
        showDone(answer, true);
      } catch (error) {
        rsvpStatus.textContent = error instanceof Error && error.message ? error.message : "No pudimos guardar tu respuesta.";
      } finally {
        rsvpButtons.forEach((b) => (b.disabled = false));
      }
    });
  });

  // A returning guest sees their answer instead of the form (this device only).
  try {
    const saved = JSON.parse(localStorage.getItem(RSVP_STORAGE) || "null");
    if (saved && saved.name && RSVP_DONE[saved.choice]) {
      rsvpName.value = saved.name;
      if (saved.guests > 0) rsvpGuests.value = String(saved.guests);
      showDone(saved, false);
    }
  } catch {}

  const floatCta = document.getElementById("float-cta");
  const heroCta = document.querySelector(".hero__cta");
  const rsvp = document.getElementById("confirmar");
  if ("IntersectionObserver" in window) {
    const seen = new Map();
    const floatIo = new IntersectionObserver((entries) => {
      entries.forEach((e) => seen.set(e.target, e.isIntersecting));
      const heroVisible = seen.get(heroCta) ?? true;
      const rsvpVisible = seen.get(rsvp) ?? false;
      floatCta.classList.toggle("is-visible", !heroVisible && !rsvpVisible);
    });
    floatIo.observe(heroCta);
    floatIo.observe(rsvp);
  }

  /* ---------- Guestbook ---------- */

  const list = document.getElementById("notes");
  const empty = document.getElementById("notes-empty");
  const loadError = document.getElementById("notes-error");
  const form = document.getElementById("note-form");
  const status = document.getElementById("note-status");
  const nameInput = document.getElementById("f-name");
  const messageInput = document.getElementById("f-message");
  const counter = document.getElementById("f-message-count");
  const submit = form.querySelector("button[type=submit]");

  function renderNote(note, isNew = false) {
    const li = document.createElement("li");
    li.className = isNew ? "note is-new" : "note";
    const text = document.createElement("p");
    text.className = "note__text";
    text.textContent = note.message;
    const by = document.createElement("p");
    by.className = "note__by";
    const bead = document.createElement("span");
    bead.className = "note__bead";
    bead.setAttribute("aria-hidden", "true");
    const face = document.createElement("span");
    face.className = "bead__face";
    face.textContent = ([...note.name.trim()][0] || "♥").toLocaleUpperCase("es-AR");
    bead.append(face);
    const name = document.createElement("span");
    name.textContent = note.name;
    by.append(bead, name);
    li.append(text, by);
    return li;
  }

  async function loadNotes() {
    try {
      const res = await fetch("/api/messages", { headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error(String(res.status));
      const data = await res.json();
      list.replaceChildren(...data.messages.map((m) => renderNote(m)));
      empty.hidden = data.messages.length > 0;
      loadError.hidden = true;
    } catch {
      loadError.hidden = false;
    }
    scheduleThread();
  }

  const MAX = 600;
  const updateCount = () => {
    counter.textContent = `${[...messageInput.value].length} / ${MAX}`;
  };
  messageInput.addEventListener("input", updateCount);

  function setFieldError(input, message) {
    const err = document.getElementById(`${input.id}-err`);
    err.textContent = message || "";
    if (message) input.setAttribute("aria-invalid", "true");
    else input.removeAttribute("aria-invalid");
  }

  [nameInput, messageInput].forEach((input) => input.addEventListener("input", () => setFieldError(input, "")));

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    status.textContent = "";
    status.classList.remove("is-error");

    const name = nameInput.value.trim();
    const message = messageInput.value.trim();
    setFieldError(nameInput, name ? "" : "Escribí tu nombre.");
    setFieldError(messageInput, message ? "" : "Escribí un mensaje para Flor.");
    if (!name) return nameInput.focus();
    if (!message) return messageInput.focus();

    submit.disabled = true;
    submit.textContent = "Enviando…";
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ name, message, website: form.website.value }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 422 && data.errors) {
        setFieldError(nameInput, data.errors.name);
        setFieldError(messageInput, data.errors.message);
        return;
      }
      if (!res.ok) throw new Error(data.message || "No pudimos guardar tu mensaje. Probá de nuevo.");

      if (data.message) {
        list.prepend(renderNote(data.message, true));
        empty.hidden = true;
      }
      form.reset();
      updateCount();
      status.textContent = "¡Listo! Tu mensaje ya está en el libro.";
      scheduleThread();
    } catch (error) {
      status.textContent = error instanceof Error && error.message ? error.message : "No pudimos guardar tu mensaje.";
      status.classList.add("is-error");
    } finally {
      submit.disabled = false;
      submit.textContent = "Dejar mi mensaje";
    }
  });

  loadNotes();
})();
