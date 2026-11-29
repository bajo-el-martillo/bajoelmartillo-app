"use client";
import type { FormEvent } from "react";
import { exportCSV, imprimirActa } from "@/lib/export";
import type { MTab, Ops, Remate } from "@/lib/types";
import { clp, liquidar, visibles } from "@/lib/utils";
import { useStore } from "../Store";
import { Chips } from "./Region";

const row: React.CSSProperties = { display: "flex", justifyContent: "space-between", fontSize: 13.5 };
const miniCard: React.CSSProperties = { padding: "12px 14px", flexDirection: "row", justifyContent: "space-between", alignItems: "center" };

function Lotes({ r, o }: { r: Remate; o: Ops }) {
  const { updateOps } = useStore();
  const onAdd = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    updateOps(r.id, (x) => x.lotes.push({ id: "L" + Date.now(), n: String(f.get("n")), desc: String(f.get("desc")), min: +String(f.get("min")) || 0, paleta: null, precio: 0 }));
    form.reset();
  };
  return (
    <>
      <form key={o.lotes.length} onSubmit={onAdd} className="card" style={{ gap: 8 }}>
        <div style={{ fontWeight: 600, fontSize: 14.5 }}>Agregar lote</div>
        <div className="g2">
          <div><label>N° de lote</label><input name="n" defaultValue={o.lotes.length + 1} required /></div>
          <div><label>Mínimo (CLP)</label><input name="min" type="number" inputMode="numeric" placeholder="0" /></div>
        </div>
        <label>Descripción</label><input name="desc" placeholder="Anillo de oro 18k, 3,2 g" required />
        <button className="btn p" type="submit">Agregar lote</button>
      </form>
      {o.lotes.length ? o.lotes.map((l) => (
        <div key={l.id} className="card" style={{ ...miniCard, gap: 4 }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 600, fontSize: 14 }}>Lote {l.n} · {l.desc}</div>
            <div className="meta">{l.min ? "Mínimo " + clp(l.min) + " · " : ""}{l.paleta ? `Adjudicado a paleta ${l.paleta} en ${clp(l.precio)}` : "Sin adjudicar"}</div>
          </div>
          <button className="mini-btn danger" onClick={() => updateOps(r.id, (x) => { x.lotes = x.lotes.filter((z) => z.id !== l.id); })}>Borrar</button>
        </div>
      )) : <div className="empty">Sin lotes todavía. Cárgalos antes del remate: después se adjudican con un toque.</div>}
      {o.lotes.length > 0 && <button className="btn" onClick={() => exportCSV(r, o, "lotes")}>Exportar lotes (CSV)</button>}
    </>
  );
}

function Postores({ r, o }: { r: Remate; o: Ops }) {
  const { updateOps } = useStore();
  const onAdd = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    updateOps(r.id, (x) => x.postores.push({ id: "P" + Date.now(), paleta: String(f.get("paleta")), nombre: String(f.get("nombre")), rut: String(f.get("rut") ?? ""), garantia: +String(f.get("garantia")) || 0 }));
    form.reset();
  };
  return (
    <>
      <form key={o.postores.length} onSubmit={onAdd} className="card" style={{ gap: 8 }}>
        <div style={{ fontWeight: 600, fontSize: 14.5 }}>Inscribir postor</div>
        <div className="g2">
          <div><label>N° de paleta</label><input name="paleta" defaultValue={o.postores.length + 1} required /></div>
          <div><label>Garantía (CLP)</label><input name="garantia" type="number" inputMode="numeric" placeholder="0" /></div>
        </div>
        <label>Nombre</label><input name="nombre" required />
        <label>RUT</label><input name="rut" placeholder="12.345.678-9" />
        <button className="btn p" type="submit">Inscribir</button>
      </form>
      {o.postores.length ? o.postores.map((x) => (
        <div key={x.id} className="card" style={miniCard}>
          <div>
            <div style={{ fontWeight: 600, fontSize: 14 }}>Paleta {x.paleta} · {x.nombre}</div>
            <div className="meta">{x.rut ? x.rut + " · " : ""}Garantía {clp(x.garantia)}</div>
          </div>
          <button className="mini-btn danger" onClick={() => updateOps(r.id, (z) => { z.postores = z.postores.filter((p) => p.id !== x.id); })}>Borrar</button>
        </div>
      )) : <div className="empty">Sin postores inscritos. Regístralos al entrar a la sala o antes del remate online.</div>}
      {o.postores.length > 0 && <button className="btn" onClick={() => exportCSV(r, o, "postores")}>Exportar postores (CSV)</button>}
    </>
  );
}

function Vivo({ r, o }: { r: Remate; o: Ops }) {
  const { updateOps } = useStore();
  const pend = o.lotes.filter((l) => !l.paleta);
  const vend = o.lotes.filter((l) => l.paleta);
  if (!o.lotes.length) return <div className="empty">Carga lotes en la pestaña Lotes para rematar.</div>;
  if (!o.postores.length) return <div className="empty">Inscribe postores en la pestaña Postores para poder adjudicar.</div>;
  const adjudicar = (e: FormEvent<HTMLFormElement>, lid: string) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    updateOps(r.id, (x) => {
      x.lotes = x.lotes.map((l) => (l.id === lid ? { ...l, paleta: String(f.get("paleta")), precio: +String(f.get("precio")) || 0 } : l));
    });
  };
  return (
    <>
      <span className="note">Quedan {pend.length} lotes por rematar · {vend.length} adjudicados</span>
      {pend.map((l) => (
        <form key={l.id} className="card" style={{ gap: 8 }} onSubmit={(e) => adjudicar(e, l.id)}>
          <div style={{ fontWeight: 600, fontSize: 15 }}>Lote {l.n} · {l.desc}</div>
          {l.min ? <div className="meta">Mínimo {clp(l.min)}</div> : null}
          <div className="g2">
            <div><label>Paleta ganadora</label><select name="paleta">{o.postores.map((x) => <option key={x.id} value={x.paleta}>Paleta {x.paleta} · {x.nombre}</option>)}</select></div>
            <div><label>Precio adjudicado</label><input name="precio" type="number" inputMode="numeric" required /></div>
          </div>
          <button className="btn p" type="submit">Adjudicar lote</button>
        </form>
      ))}
      {vend.length > 0 && (
        <>
          <span className="lbl">Adjudicados</span>
          {vend.map((l) => (
            <div key={l.id} className="card" style={miniCard}>
              <div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>Lote {l.n} · {l.desc}</div>
                <div className="meta">Paleta {l.paleta} · {clp(l.precio)}</div>
              </div>
              <button className="mini-btn" onClick={() => updateOps(r.id, (x) => { x.lotes = x.lotes.map((z) => (z.id === l.id ? { ...z, paleta: null, precio: 0 } : z)); })}>Deshacer</button>
            </div>
          ))}
        </>
      )}
    </>
  );
}

function Liq({ r, o }: { r: Remate; o: Ops }) {
  const { updateOps } = useStore();
  const pct = r.comision ?? 7;
  const porPostor = o.postores.map((x) => liquidar(r, o.lotes, x)).filter((p) => p.suyos.length);
  if (!porPostor.length) return <div className="empty">Todavía no hay lotes adjudicados. La liquidación se arma sola a medida que adjudicas.</div>;
  const totalGen = porPostor.reduce((a, p) => a + p.sub, 0);
  const comGen = porPostor.reduce((a, p) => a + p.com, 0);
  const cobrado = porPostor.filter((p) => o.pagos[p.x.id]).reduce((a, p) => a + p.saldo, 0);
  const porCobrar = porPostor.filter((p) => !o.pagos[p.x.id]).reduce((a, p) => a + p.saldo, 0);

  const togglePago = (pid: string) => updateOps(r.id, (x) => { if (x.pagos[pid]) delete x.pagos[pid]; else x.pagos[pid] = true; });
  const enviarCobro = async (p: (typeof porPostor)[number]) => {
    const txt = `Hola ${p.x.nombre}, tu liquidación del remate "${r.titulo}":\n\n` +
      p.suyos.map((l) => `• Lote ${l.n} · ${l.desc}: ${clp(l.precio)}`).join("\n") +
      `\n\nSubtotal: ${clp(p.sub)}\nComisión ${pct}%: ${clp(p.com)}\nIVA sobre comisión: ${clp(p.iva)}\nGarantía pagada: -${clp(p.x.garantia || 0)}\nSaldo a pagar: ${clp(p.saldo)}\n\n${r.martillero}`;
    if (navigator.share) { navigator.share({ text: txt }).catch(() => {}); return; }
    try { await navigator.clipboard.writeText(txt); alert("Cobro copiado: pégalo en WhatsApp o correo."); } catch { alert(txt); }
  };

  return (
    <>
      <span className="note">Comisión aplicada: {pct}% + IVA sobre la comisión. Cámbiala en la ficha del remate.</span>
      {porPostor.map((p) => {
        const pagado = !!o.pagos[p.x.id];
        return (
          <div key={p.x.id} className="card" style={{ gap: 6 }}>
            <div style={{ fontWeight: 700, fontSize: 15 }}>Paleta {p.x.paleta} · {p.x.nombre}</div>
            {p.suyos.map((l) => (
              <div key={l.id} style={row}><span className="meta">Lote {l.n} · {l.desc.slice(0, 28)}</span><span>{clp(l.precio)}</span></div>
            ))}
            {pagado && <span className="badge" style={{ background: "var(--green-bg)", color: "var(--green)", alignSelf: "flex-start" }}>Pagado ✓</span>}
            <div style={{ borderTop: "1px solid var(--soft)", marginTop: 4, paddingTop: 6, display: "flex", flexDirection: "column", gap: 4, fontSize: 13.5 }}>
              <div style={row}><span className="meta">Subtotal</span><b>{clp(p.sub)}</b></div>
              <div style={row}><span className="meta">Comisión {pct}%</span><span>{clp(p.com)}</span></div>
              <div style={row}><span className="meta">IVA sobre comisión</span><span>{clp(p.iva)}</span></div>
              <div style={row}><span className="meta">Garantía pagada</span><span>-{clp(p.x.garantia)}</span></div>
              <div style={{ ...row, fontSize: 15 }}><b>Saldo a pagar</b><b style={{ color: pagado ? "var(--green)" : "var(--orange)" }}>{clp(p.saldo)}</b></div>
            </div>
            <div className="acts">
              <button className={`btn ${pagado ? "ok" : ""}`} onClick={() => togglePago(p.x.id)}>{pagado ? "Pagado ✓" : "Marcar pagado"}</button>
              <button className="btn" onClick={() => enviarCobro(p)}>Enviar cobro</button>
            </div>
          </div>
        );
      })}
      <div className="card" style={{ background: "var(--navy)", borderColor: "var(--navy)", color: "#fff", gap: 6 }}>
        <div style={row}><span style={{ color: "#C9D1E0" }}>Total adjudicado</span><b>{clp(totalGen)}</b></div>
        <div style={row}><span style={{ color: "#C9D1E0" }}>Comisión del martillero</span><b style={{ color: "var(--gold)" }}>{clp(comGen)}</b></div>
        <div style={{ ...row, borderTop: "1px solid #3A4A6B", paddingTop: 6, marginTop: 2 }}><span style={{ color: "#C9D1E0" }}>Cobrado</span><b>{clp(cobrado)}</b></div>
        <div style={row}><span style={{ color: "#C9D1E0" }}>Por cobrar</span><b style={{ color: porCobrar ? "#FFB4A2" : "#fff" }}>{clp(porCobrar)}</b></div>
      </div>
      <div className="acts">
        <button className="btn" onClick={() => exportCSV(r, o, "liquidacion")}>Exportar CSV</button>
        <button className="btn p" onClick={() => imprimirActa(r, o)}>Imprimir acta</button>
      </div>
    </>
  );
}

export function Martillero() {
  const { data, ui, setUi, opsOf } = useStore();
  const propios = [...data].sort((a, b) => a.fecha.localeCompare(b.fecha));
  const defId = (visibles(data).find((r) => r.destacado) || propios[0])?.id ?? null;
  const id = ui.mRemate && data.find((r) => r.id === ui.mRemate) ? ui.mRemate : defId;
  const r = data.find((x) => x.id === id);
  if (!r) return <div className="empty">Crea un remate con el botón + para gestionarlo aquí.</div>;
  const o = opsOf(r.id);
  const vend = o.lotes.filter((l) => l.paleta);
  const total = vend.reduce((a, l) => a + (+l.precio || 0), 0);
  const pct = r.comision ?? 7;
  const com = Math.round((total * pct) / 100);
  const tabs: [MTab, string][] = [["lotes", "Lotes"], ["postores", "Postores"], ["vivo", "En vivo"], ["liq", "Liquidación"]];
  return (
    <>
      <label style={{ marginTop: 0 }}>Remate que estás gestionando</label>
      <select value={r.id} onChange={(e) => setUi({ mRemate: e.target.value })}>
        {propios.map((x) => <option key={x.id} value={x.id}>{x.fecha} · {x.titulo.slice(0, 46)}</option>)}
      </select>
      <div className="card" style={{ gap: 6, padding: "14px 16px" }}>
        <div style={row}><span className="meta">Lotes cargados</span><b>{o.lotes.length}</b></div>
        <div style={row}><span className="meta">Postores inscritos</span><b>{o.postores.length}</b></div>
        <div style={row}><span className="meta">Lotes adjudicados</span><b>{vend.length} de {o.lotes.length}</b></div>
        <div style={row}><span className="meta">Total adjudicado</span><b>{clp(total)}</b></div>
        <div style={row}><span className="meta">Tu comisión ({pct}%)</span><b style={{ color: "var(--green)" }}>{clp(com)}</b></div>
      </div>
      <div className="chips"><Chips items={tabs.map((t) => t[1])} value={tabs.find((t) => t[0] === ui.mTab)![1]} onPick={(label) => setUi({ mTab: tabs.find((t) => t[1] === label)![0] })} /></div>
      {ui.mTab === "lotes" ? <Lotes r={r} o={o} /> : ui.mTab === "postores" ? <Postores r={r} o={o} /> : ui.mTab === "vivo" ? <Vivo r={r} o={o} /> : <Liq r={r} o={o} />}
    </>
  );
}
