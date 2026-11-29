import { MESES } from "./constants";
import type { Ops, Remate } from "./types";
import { clp, dateOf, liquidar } from "./utils";

function download(href: string, filename: string) {
  const a = document.createElement("a");
  a.href = href;
  a.download = filename;
  a.click();
}

export function downloadICS(r: Remate) {
  const dt = r.fecha.replace(/-/g, "");
  let times: string;
  const m = /^(\d{1,2}):(\d{2})/.exec(r.hora || "");
  if (m) {
    const h = String(m[1]).padStart(2, "0");
    times = `DTSTART;TZID=America/Santiago:${dt}T${h}${m[2]}00\nDTEND;TZID=America/Santiago:${dt}T${String(Math.min(23, +m[1] + 2)).padStart(2, "0")}${m[2]}00`;
  } else {
    times = `DTSTART;VALUE=DATE:${dt}`;
  }
  const esc = (s: string) => s.replace(/,/g, "\\,");
  const desc = r.martillero + " · " + r.lotes + (r.exhPresencial ? " · Exhibición presencial: " + r.exhPresencial : "") + (r.exhVirtual ? " · Exhibición digital: " + r.exhVirtual : "") + (r.garantia ? " · Garantía: " + r.garantia : "") + (r.fuente ? " · " + r.fuente : "");
  const ics = `BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//Bajo el Martillo//MVP//ES\nBEGIN:VEVENT\nUID:${r.id}@bajoelmartillo\nSUMMARY:${esc(r.titulo)}\nLOCATION:${esc(r.lugar + ", " + r.region)}\nDESCRIPTION:${esc(desc)}\n${times}\nBEGIN:VALARM\nTRIGGER:-P1D\nACTION:DISPLAY\nDESCRIPTION:Mañana es el remate\nEND:VALARM\nBEGIN:VALARM\nTRIGGER:-PT2H\nACTION:DISPLAY\nDESCRIPTION:El remate empieza pronto\nEND:VALARM\nEND:VEVENT\nEND:VCALENDAR`;
  download("data:text/calendar;charset=utf-8," + encodeURIComponent(ics), "remate-" + r.id + ".ics");
}

export function exportJSON(data: Remate[]) {
  download("data:application/json;charset=utf-8," + encodeURIComponent(JSON.stringify(data, null, 2)), "bajo-el-martillo-remates.json");
}

export function exportCSV(r: Remate, o: Ops, tipo: "lotes" | "postores" | "liquidacion") {
  let rows: (string | number)[][] = [];
  if (tipo === "lotes") rows = [["Lote", "Descripcion", "Minimo", "Paleta", "Precio"], ...o.lotes.map((l) => [l.n, l.desc, l.min, l.paleta || "", l.precio || ""])];
  if (tipo === "postores") rows = [["Paleta", "Nombre", "RUT", "Garantia"], ...o.postores.map((p) => [p.paleta, p.nombre, p.rut || "", p.garantia])];
  if (tipo === "liquidacion") {
    rows = [["Paleta", "Nombre", "Lotes", "Subtotal", "Comision", "IVA", "Garantia", "Saldo"]];
    o.postores.forEach((x) => {
      const p = liquidar(r, o.lotes, x);
      if (!p.suyos.length) return;
      rows.push([x.paleta, x.nombre, p.suyos.length, p.sub, p.com, p.iva, x.garantia || 0, p.saldo]);
    });
  }
  const csv = "﻿" + rows.map((row) => row.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(";")).join("\n");
  download("data:text/csv;charset=utf-8," + encodeURIComponent(csv), tipo + "-" + r.id + ".csv");
}

const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);

export function imprimirActa(r: Remate, o: Ops) {
  const pct = r.comision ?? 7;
  const vend = o.lotes.filter((l) => l.paleta);
  const total = vend.reduce((a, l) => a + (+l.precio || 0), 0);
  const com = Math.round((total * pct) / 100);
  const d = dateOf(r);
  const w = window.open("", "_blank");
  if (!w) {
    alert("Permite las ventanas emergentes para imprimir el acta.");
    return;
  }
  w.document.write(`<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Acta de remate</title>
  <style>body{font-family:Georgia,serif;max-width:720px;margin:40px auto;color:#14213D;line-height:1.5}
  h1{font-size:20px;margin:0 0 4px}h2{font-size:15px;margin:24px 0 8px}
  table{width:100%;border-collapse:collapse;font-size:13px}th,td{border-bottom:1px solid #ccc;padding:6px 4px;text-align:left}
  td.n,th.n{text-align:right}.tot{font-weight:700}.meta{color:#555;font-size:13px}</style></head><body>
  <h1>Acta de remate</h1>
  <div class="meta">${esc(r.titulo)}<br>${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()} · ${esc(r.hora)} · ${esc(r.lugar)}, ${esc(r.region)}<br>Martillero: ${esc(r.martillero)}</div>
  <h2>Lotes adjudicados</h2>
  <table><tr><th>Lote</th><th>Descripción</th><th>Paleta</th><th class="n">Precio</th></tr>
  ${vend.map((l) => `<tr><td>${esc(l.n)}</td><td>${esc(l.desc)}</td><td>${esc(l.paleta)}</td><td class="n">${clp(l.precio)}</td></tr>`).join("")}
  <tr class="tot"><td colspan="3">Total adjudicado</td><td class="n">${clp(total)}</td></tr>
  <tr><td colspan="3">Comisión del martillero (${pct}%)</td><td class="n">${clp(com)}</td></tr></table>
  <h2>Postores inscritos</h2>
  <table><tr><th>Paleta</th><th>Nombre</th><th>RUT</th><th class="n">Garantía</th></tr>
  ${o.postores.map((x) => `<tr><td>${esc(x.paleta)}</td><td>${esc(x.nombre)}</td><td>${esc(x.rut || "")}</td><td class="n">${clp(x.garantia)}</td></tr>`).join("")}</table>
  <p class="meta" style="margin-top:28px">Lotes sin adjudicar: ${o.lotes.length - vend.length}. Documento generado con Bajo el Martillo. Revisa que cumpla las exigencias legales antes de usarlo como acta oficial.</p>
  <p style="margin-top:40px">_______________________________<br><span class="meta">Firma del martillero</span></p>
  </body></html>`);
  w.document.close();
  setTimeout(() => w.print(), 400);
}
