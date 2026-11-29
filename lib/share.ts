import { DIAS, MABR, MESES } from "./constants";
import type { Remate } from "./types";
import { dateOf, shareText } from "./utils";

const MARFIL = "#FAF6ED";
const NAVY = "#14213D";
const ORO = "#A87B18";
const GRIS = "#5B6475";

function fontFamily() {
  return getComputedStyle(document.body).fontFamily || "Inter, sans-serif";
}

function loadLogo(): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = "/logo.png";
  });
}

function logoVariant(src: HTMLImageElement, color: "navy" | "white") {
  const c = document.createElement("canvas");
  c.width = src.naturalWidth || src.width;
  c.height = src.naturalHeight || src.height;
  const x = c.getContext("2d")!;
  x.drawImage(src, 0, 0);
  try {
    const im = x.getImageData(0, 0, c.width, c.height);
    const d = im.data;
    const tint = color === "navy" ? [20, 33, 61] : [255, 255, 255];
    const gold = color === "navy" ? [168, 123, 24] : [232, 184, 74];
    for (let k = 0; k < d.length; k += 4) {
      if (d[k + 3] < 10) continue;
      const r = d[k], g = d[k + 1], b = d[k + 2];
      const esDorado = r > 150 && g < r - 40 && b < 140;
      const t = esDorado ? gold : tint;
      d[k] = t[0]; d[k + 1] = t[1]; d[k + 2] = t[2];
    }
    x.putImageData(im, 0, 0);
  } catch {}
  return c;
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxW: number, lh: number, maxLines?: number) {
  const words = text.split(" ");
  let line = "", yy = y, n = 0;
  for (const w of words) {
    const t = line ? line + " " + w : w;
    if (ctx.measureText(t).width > maxW && line) {
      n++;
      if (maxLines && n >= maxLines) {
        while (ctx.measureText(line + "…").width > maxW && line.length > 1) line = line.slice(0, -1);
        ctx.fillText(line + "…", x, yy);
        return yy + lh;
      }
      ctx.fillText(line, x, yy);
      line = w;
      yy += lh;
    } else line = t;
  }
  if (line) ctx.fillText(line, x, yy);
  return yy + lh;
}

function measureWrap(ctx: CanvasRenderingContext2D, text: string, maxW: number, lh: number, maxLines?: number) {
  const words = text.split(" ");
  let line = "", n = 1;
  for (const w of words) {
    const t = line ? line + " " + w : w;
    if (ctx.measureText(t).width > maxW && line) {
      if (maxLines && n >= maxLines) return n * lh;
      n++;
      line = w;
    } else line = t;
  }
  return n * lh;
}

function buildShareCard(r: Remate, logo: HTMLImageElement, ff: string) {
  const W = 1080, H = 1080;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const x = c.getContext("2d")!;
  x.fillStyle = MARFIL; x.fillRect(0, 0, W, H);
  x.fillStyle = NAVY; x.fillRect(0, 0, W, 14);
  const lg = logoVariant(logo, "navy"), lw = 286, lh = lw * (lg.height / lg.width);
  x.drawImage(lg, (W - lw) / 2, 56, lw, lh);
  const topY = 56 + lh + 46, botY = H - 96 - 48;
  const d = dateOf(r);
  const fecha = DIAS[d.getDay()].toUpperCase() + " " + d.getDate() + " DE " + MESES[d.getMonth()].toUpperCase() + " · " + r.hora;
  const lugar = r.lugar + ", " + r.region;
  x.textAlign = "center";
  x.font = `700 50px ${ff}`; const hT = measureWrap(x, r.titulo, 880, 60, 3);
  x.font = `500 34px ${ff}`; const hL = measureWrap(x, lugar, 880, 44, 2) + measureWrap(x, r.martillero, 880, 44, 1);
  x.font = `500 27px ${ff}`; const hLo = measureWrap(x, r.lotes, 860, 37, 2);
  const total = 40 + 30 + hT + 14 + hL + 16 + 62 + 36 + hLo;
  let y = Math.max(topY, topY + ((botY - topY) - total) / 2) + 36;
  x.fillStyle = ORO; x.font = `700 40px ${ff}`; x.fillText(fecha, W / 2, y); y += 28;
  x.strokeStyle = ORO; x.lineWidth = 3; x.beginPath(); x.moveTo(W / 2 - 70, y); x.lineTo(W / 2 + 70, y); x.stroke(); y += 62;
  x.fillStyle = NAVY; x.font = `700 50px ${ff}`; y = wrapText(x, r.titulo, W / 2, y, 880, 60, 3);
  x.fillStyle = GRIS; x.font = `500 34px ${ff}`;
  y = wrapText(x, lugar, W / 2, y + 14, 880, 44, 2);
  y = wrapText(x, r.martillero, W / 2, y, 880, 44, 1);
  const tag = r.formato.toUpperCase();
  x.font = `700 30px ${ff}`;
  const tw = x.measureText(tag).width + 68, ry = y + 10;
  x.fillStyle = NAVY; x.beginPath(); x.roundRect((W - tw) / 2, ry, tw, 62, 31); x.fill();
  x.fillStyle = MARFIL; x.fillText(tag, W / 2, ry + 42);
  x.fillStyle = GRIS; x.font = `500 27px ${ff}`;
  wrapText(x, r.lotes, W / 2, ry + 106, 860, 37, 2);
  x.fillStyle = NAVY; x.fillRect(0, H - 96, W, 96);
  x.fillStyle = MARFIL; x.font = `600 28px ${ff}`;
  x.fillText("Bajo el Martillo · Calendario de remates de Chile", W / 2, H - 38);
  return c;
}

function buildWeekCard(list: Remate[], logo: HTMLImageElement, ff: string) {
  const W = 1080, H = 1350;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const x = c.getContext("2d")!;
  x.fillStyle = MARFIL; x.fillRect(0, 0, W, H);
  x.fillStyle = NAVY; x.fillRect(0, 0, W, 14);
  const lg = logoVariant(logo, "navy"), lw = 230, lh = lw * (lg.height / lg.width);
  x.drawImage(lg, (W - lw) / 2, 56, lw, lh);
  x.textAlign = "center"; x.fillStyle = ORO; x.font = `700 42px ${ff}`;
  x.fillText("REMATES DE ESTA SEMANA", W / 2, 56 + lh + 62);
  let y = 56 + lh + 120;
  x.textAlign = "left";
  list.forEach((r) => {
    const d = dateOf(r);
    x.fillStyle = NAVY; x.beginPath(); x.roundRect(80, y, 104, 104, 16); x.fill();
    x.textAlign = "center"; x.fillStyle = MARFIL;
    x.font = `700 40px ${ff}`; x.fillText(String(d.getDate()), 132, y + 56);
    x.font = `600 20px ${ff}`; x.fillText(MABR[d.getMonth()], 132, y + 82);
    x.textAlign = "left";
    x.fillStyle = NAVY; x.font = `700 32px ${ff}`;
    let t = r.titulo;
    while (x.measureText(t).width > 760 && t.length > 8) t = t.slice(0, -1);
    x.fillText(t + (t !== r.titulo ? "…" : ""), 210, y + 42);
    x.fillStyle = GRIS; x.font = `500 26px ${ff}`;
    let sub = r.hora + " · " + r.lugar + ", " + r.region;
    while (x.measureText(sub).width > 760 && sub.length > 8) sub = sub.slice(0, -1);
    x.fillText(sub, 210, y + 80);
    y += 132;
  });
  x.fillStyle = NAVY; x.fillRect(0, H - 96, W, 96);
  x.textAlign = "center"; x.fillStyle = MARFIL; x.font = `600 28px ${ff}`;
  x.fillText("Bajo el Martillo · Calendario de remates de Chile", W / 2, H - 38);
  return c;
}

async function shareCanvas(build: (logo: HTMLImageElement, ff: string) => HTMLCanvasElement, filename: string, txt: string, copiedMsg: string) {
  try {
    const logo = await loadLogo();
    const c = build(logo, fontFamily());
    const blob = await new Promise<Blob | null>((res) => c.toBlob(res, "image/png"));
    if (!blob) throw new Error("no blob");
    const file = new File([blob], filename, { type: "image/png" });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], text: txt });
      return;
    }
    if (navigator.share) {
      await navigator.share({ text: txt });
      return;
    }
    const a = document.createElement("a");
    a.href = c.toDataURL("image/png");
    a.download = filename;
    a.click();
    try {
      await navigator.clipboard.writeText(txt);
      alert(copiedMsg);
    } catch {
      alert("Imagen descargada.");
    }
  } catch (e) {
    if (e instanceof Error && e.name === "AbortError") return;
    try {
      await navigator.clipboard.writeText(txt);
      alert("Texto copiado al portapapeles.");
    } catch {
      alert(txt);
    }
  }
}

export function shareRemate(r: Remate) {
  return shareCanvas((logo, ff) => buildShareCard(r, logo, ff), "remate-bajo-el-martillo.png", shareText(r), "Imagen descargada y texto copiado: pégalo en WhatsApp junto a la imagen.");
}

export function shareSemana(prox: Remate[]) {
  const list = prox.slice(0, 6);
  if (!list.length) return;
  const txt =
    "🔨 Remates de esta semana\n\n" +
    list.map((r) => {
      const d = dateOf(r);
      return `📅 ${d.getDate()}/${d.getMonth() + 1} ${r.hora} · ${r.titulo}\n   ${r.lugar}, ${r.region}`;
    }).join("\n") +
    "\n\nVisto en Bajo el Martillo · Calendario de remates de Chile";
  return shareCanvas((logo, ff) => buildWeekCard(list, logo, ff), "remates-de-la-semana.png", txt, "Imagen descargada y texto copiado.");
}
