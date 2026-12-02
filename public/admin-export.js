// Builds the styled attendance workbook for the admin panel.
// Exposed as globalThis.buildRecibidaWorkbook; CommonJS export when loaded as .cjs for tests.
(function (root) {
  "use strict";

  const COLOR = {
    lilac: "FFEDC9F4",
    lilacPale: "FFF8E9FB",
    paper: "FFFFFAFD",
    pink: "FFDF3F86",
    pinkBtn: "FFC3286D",
    pinkLight: "FFF9B9D6",
    plum: "FF3A1846",
    plumSoft: "FF6E4A7A",
    white: "FFFFFFFF",
  };
  const FONT = "Calibri";
  const CHOICE = {
    both: { label: "Acto y festejo", act: true, party: true, fill: COLOR.pinkBtn, color: COLOR.white },
    act: { label: "Solo acto", act: true, party: false, fill: COLOR.white, color: COLOR.pinkBtn },
    party: { label: "Solo festejo", act: false, party: true, fill: COLOR.pinkLight, color: COLOR.plum },
    none: { label: "No va", act: false, party: false, fill: COLOR.lilac, color: COLOR.plum },
  };
  const SAN_JUAN_OFFSET_MS = 3 * 60 * 60 * 1000; // UTC-3, no daylight saving.
  const DATE_FMT = "dd/mm/yyyy hh:mm";

  /** Excel has no time zones: shift the instant so the cell shows San Juan wall-clock time. */
  const localDate = (iso) => new Date(new Date(iso).getTime() - SAN_JUAN_OFFSET_MS);
  const solid = (argb) => ({ type: "pattern", pattern: "solid", fgColor: { argb } });
  const hair = { style: "thin", color: { argb: COLOR.lilac } };
  const box = { top: hair, left: hair, bottom: hair, right: hair };

  function titleBlock(ws, lastCol, title, subtitle) {
    ws.mergeCells(1, 1, 1, lastCol);
    const t = ws.getCell(1, 1);
    t.value = title;
    t.font = { name: FONT, size: 20, bold: true, color: { argb: COLOR.pink } };
    t.fill = solid(COLOR.lilac);
    t.alignment = { vertical: "middle", horizontal: "left", indent: 1 };
    ws.getRow(1).height = 38;

    ws.mergeCells(2, 1, 2, lastCol);
    const s = ws.getCell(2, 1);
    s.value = subtitle;
    s.font = { name: FONT, size: 11, italic: true, color: { argb: COLOR.plumSoft } };
    s.fill = solid(COLOR.lilac);
    s.alignment = { vertical: "middle", horizontal: "left", indent: 1 };
    ws.getRow(2).height = 22;
  }

  function headerRow(ws, rowNumber, labels) {
    const row = ws.getRow(rowNumber);
    labels.forEach((label, i) => {
      const cell = row.getCell(i + 1);
      cell.value = label;
      cell.font = { name: FONT, size: 11, bold: true, color: { argb: COLOR.white } };
      cell.fill = solid(COLOR.plum);
      cell.alignment = { vertical: "middle", horizontal: i === 0 ? "left" : "center", indent: i === 0 ? 1 : 0 };
      cell.border = box;
    });
    row.height = 26;
  }

  function attendanceSheet(wb, rsvps, downloadedAt) {
    const ws = wb.addWorksheet("Asistencia", {
      properties: { tabColor: { argb: COLOR.pink } },
      views: [{ state: "frozen", ySplit: 7, showGridLines: false }],
      pageSetup: { orientation: "landscape", fitToPage: true, fitToWidth: 1, fitToHeight: 0, paperSize: 9 },
    });
    ws.columns = [
      { key: "name", width: 34 },
      { key: "choice", width: 18 },
      { key: "guests", width: 11 },
      { key: "act", width: 10 },
      { key: "party", width: 11 },
      { key: "updated", width: 22 },
    ];
    titleBlock(ws, 6, "Mi recibida · Lic. Florencia Olivares", `Lista de asistencia · descargada el ${downloadedAt}`);

    // Summary: three tiles that mirror the panel tally.
    let act = 0;
    let party = 0;
    let none = 0;
    for (const r of rsvps) {
      const c = CHOICE[r.choice];
      if (c?.act) act += r.guests;
      if (c?.party) party += r.guests;
      if (r.choice === "none") none += 1;
    }
    const tiles = [
      { cols: [1, 1], label: "Al acto (personas)", value: act, fill: COLOR.paper, color: COLOR.pinkBtn },
      { cols: [2, 3], label: "Al festejo (personas)", value: party, fill: COLOR.pinkLight, color: COLOR.plum },
      { cols: [4, 6], label: "No pueden", value: none, fill: COLOR.lilacPale, color: COLOR.plumSoft },
    ];
    ws.getRow(3).height = 8;
    ws.getRow(4).height = 20;
    ws.getRow(5).height = 34;
    ws.getRow(6).height = 10;
    for (const tile of tiles) {
      const [from, to] = tile.cols;
      if (to > from) {
        ws.mergeCells(4, from, 4, to);
        ws.mergeCells(5, from, 5, to);
      }
      const label = ws.getCell(4, from);
      label.value = tile.label;
      label.font = { name: FONT, size: 10, bold: true, color: { argb: COLOR.plum } };
      label.fill = solid(tile.fill);
      label.alignment = { vertical: "bottom", horizontal: "left", indent: 1 };
      const value = ws.getCell(5, from);
      value.value = tile.value;
      value.font = { name: FONT, size: 22, bold: true, color: { argb: tile.color } };
      value.fill = solid(tile.fill);
      value.alignment = { vertical: "middle", horizontal: "left", indent: 1 };
    }

    headerRow(ws, 7, ["Nombre", "Respuesta", "Personas", "Acto", "Festejo", "Última actualización"]);

    const sorted = [...rsvps].sort((a, b) => a.name.localeCompare(b.name, "es", { sensitivity: "base" }));
    const first = 8;
    sorted.forEach((r, i) => {
      const c = CHOICE[r.choice] ?? { label: r.choice, act: false, party: false, fill: COLOR.white, color: COLOR.plum };
      const row = ws.getRow(first + i);
      row.values = [r.name, c.label, r.guests, c.act ? r.guests : 0, c.party ? r.guests : 0, localDate(r.updatedAt)];
      row.height = 22;
      const zebra = i % 2 === 0 ? COLOR.paper : COLOR.lilacPale;
      row.eachCell({ includeEmpty: true }, (cell, col) => {
        cell.font = { name: FONT, size: 11, color: { argb: COLOR.plum } };
        cell.fill = solid(zebra);
        cell.border = box;
        cell.alignment = { vertical: "middle", horizontal: col === 1 ? "left" : "center", indent: col === 1 ? 1 : 0 };
      });
      row.getCell(1).font = { name: FONT, size: 11, bold: true, color: { argb: COLOR.plum } };
      const choice = row.getCell(2);
      choice.fill = solid(c.fill);
      choice.font = { name: FONT, size: 11, bold: true, color: { argb: c.color } };
      for (const col of [3, 4, 5]) {
        const cell = row.getCell(col);
        cell.numFmt = "0;-0;\"–\"";
      }
      row.getCell(6).numFmt = DATE_FMT;
    });

    const last = first + sorted.length - 1;
    const totalRow = ws.getRow(last + 1);
    const guests = sorted.reduce((n, r) => n + r.guests, 0);
    // Live formulas so totals follow manual edits; cached results show before Excel recalculates.
    const sum = (col, result) => (sorted.length ? { formula: `SUM(${col}${first}:${col}${last})`, result } : 0);
    totalRow.values = [
      "Total",
      `${sorted.length} ${sorted.length === 1 ? "respuesta" : "respuestas"}`,
      sum("C", guests),
      sum("D", act),
      sum("E", party),
      "",
    ];
    totalRow.height = 26;
    totalRow.eachCell({ includeEmpty: true }, (cell, col) => {
      cell.font = { name: FONT, size: 12, bold: true, color: { argb: COLOR.white } };
      cell.fill = solid(COLOR.pinkBtn);
      cell.border = box;
      cell.alignment = { vertical: "middle", horizontal: col === 1 ? "left" : "center", indent: col === 1 ? 1 : 0 };
    });

    if (sorted.length) ws.autoFilter = { from: { row: 7, column: 1 }, to: { row: last, column: 6 } };
    else {
      ws.mergeCells(8, 1, 8, 6);
      const empty = ws.getCell(8, 1);
      empty.value = "Todavía nadie confirmó.";
      empty.font = { name: FONT, size: 11, italic: true, color: { argb: COLOR.plumSoft } };
      empty.alignment = { horizontal: "center", vertical: "middle" };
      ws.getRow(8).height = 28;
    }
  }

  function messagesSheet(wb, messages, downloadedAt) {
    const ws = wb.addWorksheet("Mensajes", {
      properties: { tabColor: { argb: COLOR.plum } },
      views: [{ state: "frozen", ySplit: 3, showGridLines: false }],
      pageSetup: { orientation: "portrait", fitToPage: true, fitToWidth: 1, fitToHeight: 0, paperSize: 9 },
    });
    ws.columns = [{ width: 26 }, { width: 70 }, { width: 20 }];
    titleBlock(ws, 3, "Libro de mensajes", `Lo que te escribieron · descargado el ${downloadedAt}`);
    headerRow(ws, 3, ["Nombre", "Mensaje", "Fecha"]);
    const sorted = [...messages].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    sorted.forEach((m, i) => {
      const row = ws.getRow(4 + i);
      row.values = [m.name, m.message, localDate(m.createdAt)];
      // Rough height estimate: Excel does not auto-fit rows with wrapped text on open.
      const lines = m.message.split("\n").reduce((n, line) => n + Math.max(1, Math.ceil(line.length / 75)), 0);
      row.height = Math.max(22, lines * 15 + 8);
      const zebra = i % 2 === 0 ? COLOR.paper : COLOR.lilacPale;
      row.eachCell({ includeEmpty: true }, (cell, col) => {
        cell.font = { name: FONT, size: 11, bold: col === 1, color: { argb: COLOR.plum } };
        cell.fill = solid(zebra);
        cell.border = box;
        cell.alignment = { vertical: "top", horizontal: col === 3 ? "center" : "left", wrapText: col === 2, indent: col === 1 ? 1 : 0 };
      });
      row.getCell(3).numFmt = DATE_FMT;
    });
    if (!sorted.length) {
      ws.mergeCells(4, 1, 4, 3);
      const empty = ws.getCell(4, 1);
      empty.value = "Todavía no hay mensajes en el libro.";
      empty.font = { name: FONT, size: 11, italic: true, color: { argb: COLOR.plumSoft } };
      empty.alignment = { horizontal: "center", vertical: "middle" };
    }
  }

  function buildRecibidaWorkbook(ExcelJS, { rsvps, messages }, now = new Date()) {
    const wb = new ExcelJS.Workbook();
    wb.creator = "Mi recibida";
    wb.created = now;
    const downloadedAt = new Intl.DateTimeFormat("es-AR", {
      day: "numeric",
      month: "long",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
      timeZone: "America/Argentina/San_Juan",
    }).format(now);
    attendanceSheet(wb, rsvps, downloadedAt);
    messagesSheet(wb, messages, downloadedAt);
    return wb;
  }

  if (typeof module !== "undefined" && module.exports) module.exports = buildRecibidaWorkbook;
  else root.buildRecibidaWorkbook = buildRecibidaWorkbook;
})(globalThis);
