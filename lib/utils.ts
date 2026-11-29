import { DIAS, FCOMO, IVA, MESES } from "./constants";
import type { Lote, Ops, Postor, Remate } from "./types";

export const dateOf = (r: Remate) => new Date(r.fecha + "T12:00:00");
export const today0 = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};
export const clp = (n?: number) => "$" + Math.round(n || 0).toLocaleString("es-CL");
export const emptyOps = (): Ops => ({ lotes: [], postores: [], pagos: {} });

export function diasRestantes(r: Remate) {
  const d = Math.round((dateOf(r).getTime() - today0().getTime()) / 864e5);
  return d <= 0 ? "Es hoy" : d === 1 ? "Es mañana" : "Faltan " + d + " días";
}

export function visibles(data: Remate[]) {
  const t = today0();
  return data
    .filter((r) => dateOf(r) >= t)
    .sort((a, b) => a.fecha.localeCompare(b.fecha) || (a.destacado ? -1 : 1));
}
export const pasados = (data: Remate[]) => data.filter((r) => dateOf(r) < today0());

export function proximos7(data: Remate[]) {
  const lim = today0();
  lim.setDate(lim.getDate() + 7);
  return visibles(data).filter((r) => dateOf(r) <= lim);
}

export function liquidar(r: Remate, lotes: Lote[], x: Postor) {
  const pct = r.comision ?? 7;
  const suyos = lotes.filter((l) => String(l.paleta) === String(x.paleta));
  const sub = suyos.reduce((a, l) => a + (+l.precio || 0), 0);
  const com = Math.round((sub * pct) / 100);
  const iva = Math.round(com * IVA);
  const total = sub + com + iva;
  return { x, suyos, sub, com, iva, total, saldo: total - (+x.garantia || 0), pct };
}

export function shareText(r: Remate) {
  const d = dateOf(r);
  return `🔨 ${r.titulo}\n📅 ${DIAS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]} · ${r.hora}\n📍 ${r.lugar}, ${r.region}\n${r.martillero}\n${FCOMO[r.formato] || r.formato}${r.exhPresencial ? "\n👀 Exhibición presencial: " + r.exhPresencial : ""}${r.exhVirtual ? "\n💻 Exhibición digital: " + r.exhVirtual : ""}${r.fuente ? "\n" + r.fuente : ""}\n\nVisto en Bajo el Martillo · Calendario de remates de Chile`;
}
