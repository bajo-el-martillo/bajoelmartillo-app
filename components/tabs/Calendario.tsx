"use client";
import { DIAS, FDOT, FORMATOS, MESES } from "@/lib/constants";
import { RemateCard } from "../RemateCard";
import { useStore } from "../Store";
import { Chips } from "./Region";

export function Calendario() {
  const { data, ui, setUi } = useStore();
  const { fmt, calSel } = ui;
  const vis = data.filter((r) => fmt === "Todos" || r.formato === fmt);
  const [Y, M] = ui.calMonth ?? (() => { const t = new Date(); return [t.getFullYear(), t.getMonth()] as [number, number]; })();
  const first = new Date(Y, M, 1);
  const days = new Date(Y, M + 1, 0).getDate();
  const off = (first.getDay() + 6) % 7; // lunes = 0
  const go = (dy: number, m: number) => setUi({ calMonth: [dy, m] });

  const cells: React.ReactNode[] = [];
  for (let i = 0; i < off; i++) cells.push(<span key={"e" + i} />);
  for (let d = 1; d <= days; d++) {
    const ds = `${Y}-${String(M + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    const evs = vis.filter((r) => r.fecha === ds);
    const sel = calSel === ds;
    cells.push(
      <button key={ds} className={`day ${evs.length ? "has" : ""} ${sel ? "sel" : ""}`} onClick={() => setUi({ calSel: ds })}>
        <span>{d}</span>
        <span className="dots">
          {evs.slice(0, 3).map((e) => (
            <span key={e.id} className="dot" style={{ background: sel ? "#fff" : FDOT[e.formato] || "#9CA3AF" }} />
          ))}
        </span>
      </button>,
    );
  }

  let dayList: React.ReactNode;
  if (calSel) {
    const sd = new Date(calSel + "T12:00:00");
    const evs = vis.filter((r) => r.fecha === calSel).sort((a, b) => (b.destacado ? 1 : 0) - (a.destacado ? 1 : 0));
    dayList = (
      <>
        <span className="note" style={{ fontWeight: 600, color: "var(--ink)", fontSize: 15 }}>{DIAS[sd.getDay()]} {sd.getDate()} de {MESES[sd.getMonth()]}</span>
        {evs.length ? evs.map((r) => <RemateCard key={r.id} r={r} />) : <div className="empty">No hay remates este día. Toca un día con puntos de color.</div>}
      </>
    );
  } else {
    dayList = <div className="empty">Toca un día con puntos de color para ver sus remates.</div>;
  }

  return (
    <>
      <span className="lbl">Formato del remate</span>
      <div className="chips"><Chips items={["Todos", ...FORMATOS]} value={fmt} onPick={(v) => setUi({ fmt: v })} /></div>
      <div className="cal">
        <div className="cal-head">
          <button aria-label="Mes anterior" onClick={() => go(M === 0 ? Y - 1 : Y, M === 0 ? 11 : M - 1)}>‹</button>
          <span className="mn">{MESES[M][0].toUpperCase() + MESES[M].slice(1)} {Y}</span>
          <button aria-label="Mes siguiente" onClick={() => go(M === 11 ? Y + 1 : Y, M === 11 ? 0 : M + 1)}>›</button>
        </div>
        <div className="grid">
          {["LU", "MA", "MI", "JU", "VI", "SÁ", "DO"].map((w) => <span key={w} className="wd">{w}</span>)}
          {cells}
        </div>
        <div className="legend">
          {FORMATOS.map((f) => <span key={f}><span className="dot" style={{ background: FDOT[f] }} />{f}</span>)}
        </div>
      </div>
      {dayList}
      <span className="note">Datos de ejemplo salvo los marcados &quot;dato real&quot;.</span>
    </>
  );
}
