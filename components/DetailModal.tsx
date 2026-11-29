"use client";
import { useState } from "react";
import { DIAS, FCLASS, FCOMO, MESES, PASOS } from "@/lib/constants";
import { downloadICS } from "@/lib/export";
import { shareRemate } from "@/lib/share";
import { clp, dateOf } from "@/lib/utils";
import { useStore } from "./Store";

function Calculadora({ comisionInicial }: { comisionInicial: number }) {
  const [monto, setMonto] = useState("");
  const [pct, setPct] = useState(String(comisionInicial));
  const m = +monto || 0;
  const p = +pct || 0;
  const com = Math.round((m * p) / 100);
  const iva = Math.round(com * 0.19);
  const tot = m + com + iva;
  return (
    <div style={{ marginTop: 16 }}>
      <span className="lbl">Calculadora: ¿cuánto pagarías en total?</span>
      <div className="g2" style={{ marginTop: 6, alignItems: "end" }}>
        <div><label>Tu puja (CLP)</label><input type="number" inputMode="numeric" placeholder="1.000.000" value={monto} onChange={(e) => setMonto(e.target.value)} /></div>
        <div><label>Comisión (%)</label><input type="number" step="0.5" value={pct} onChange={(e) => setPct(e.target.value)} /></div>
      </div>
      <div className="note" style={{ marginTop: 8 }}>
        {m ? (
          <>Puja {clp(m)} + comisión {p}% ({clp(com)}) + IVA sobre la comisión ({clp(iva)}) = <b style={{ color: "var(--ink)" }}>{clp(tot)} aprox.</b><br />Estimación referencial: confirma la comisión e impuestos en las bases del remate.</>
        ) : "Escribe tu puja para ver el total estimado."}
      </div>
    </div>
  );
}

export function DetailModal({ id }: { id: string }) {
  const { data, opsOf, setModal, markAdded } = useStore();
  const r = data.find((x) => x.id === id);
  if (!r) return null;
  const d = dateOf(r);
  const lotes = opsOf(r.id).lotes;
  const close = () => setModal(null);
  return (
    <div className="modal" onClick={(e) => e.target === e.currentTarget && close()}>
      <div className="sheet" role="dialog" aria-modal="true">
        <div className="badges">
          {r.destacado && <span className="badge b-feat">Destacado · {r.martillero.split(",")[0]}</span>}
          <span className={`badge ${FCLASS[r.formato] || "b-porconfirmar"}`}>{r.formato}</span>
          <span className="badge b-cat">{r.categoria}</span>
        </div>
        <h2 style={{ marginTop: 10 }}>{r.titulo}</h2>
        <div style={{ display: "flex", flexDirection: "column", gap: 7, marginTop: 8, fontSize: 14 }}>
          <div><b>Fecha:</b> {DIAS[d.getDay()]} {d.getDate()} de {MESES[d.getMonth()]} {d.getFullYear()}</div>
          <div><b>Hora:</b> {r.hora}</div>
          <div><b>Lugar:</b> {r.lugar}, {r.region}</div>
          <div><b>Martillero:</b> {r.martillero}</div>
          <div><b>Lotes:</b> {r.lotes}</div>
          <div><b>Formato:</b> {FCOMO[r.formato] || r.formato}</div>
          {r.garantia && <div><b>Garantía para participar:</b> {r.garantia}</div>}
          {r.exhPresencial && <div><b>Exhibición presencial:</b> {r.exhPresencial}</div>}
          {r.exhVirtual && <div><b>Exhibición digital:</b> {r.exhVirtual}</div>}
          {r.notas && <div><b>Notas:</b> {r.notas}</div>}
          {r.fuente && <div><b>Fuente oficial:</b> <a href={r.fuente} target="_blank" rel="noopener noreferrer">{r.fuente.replace(/^https?:\/\//, "")}</a></div>}
        </div>
        {lotes.length > 0 && (
          <div style={{ marginTop: 16 }}>
            <span className="lbl">Catálogo · {lotes.length} lotes publicados</span>
            <div style={{ marginTop: 8, display: "flex", flexDirection: "column", gap: 6, maxHeight: 260, overflowY: "auto" }}>
              {lotes.map((l) => (
                <div key={l.id} style={{ display: "flex", justifyContent: "space-between", gap: 10, fontSize: 13.5, borderBottom: "1px solid var(--soft)", paddingBottom: 6 }}>
                  <span><b>Lote {l.n}</b> · {l.desc}</span>
                  <span className="meta" style={{ flexShrink: 0 }}>{l.min ? "desde " + clp(l.min) : ""}</span>
                </div>
              ))}
            </div>
          </div>
        )}
        <div style={{ marginTop: 16 }}>
          <span className="lbl">Cómo participar</span>
          <ol style={{ margin: "8px 0 0", paddingLeft: 20, display: "flex", flexDirection: "column", gap: 6, fontSize: 14 }}>
            {(PASOS[r.formato] || PASOS["Por confirmar"]).map((x) => <li key={x}>{x}</li>)}
          </ol>
          <div className="note" style={{ marginTop: 10 }}>Los costos típicos del comprador son el precio de adjudicación más la comisión del martillero e IVA cuando corresponde. Confirma los detalles en las bases de cada remate.</div>
        </div>
        <Calculadora comisionInicial={r.comision ?? 7} />
        <div className="acts" style={{ marginTop: 16 }}>
          <button className="btn" onClick={close}>Cerrar</button>
          <button className="btn p" onClick={() => { close(); downloadICS(r); markAdded(r.id); }}>Agregar al calendario</button>
        </div>
        <div className="acts" style={{ marginTop: 8 }}>
          {r.fuente ? <a className="btn" href={r.fuente} target="_blank" rel="noopener noreferrer">Aviso oficial</a> : <span />}
          <button className="btn" onClick={() => shareRemate(r)}>Compartir</button>
        </div>
      </div>
    </div>
  );
}
