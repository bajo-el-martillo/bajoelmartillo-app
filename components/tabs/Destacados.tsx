"use client";
import { useState } from "react";
import { shareSemana } from "@/lib/share";
import { clp, proximos7, visibles } from "@/lib/utils";
import { Hammer } from "../Icons";
import { RemateCard } from "../RemateCard";
import { useStore } from "../Store";

function WeekBanner() {
  const { data, favs } = useStore();
  const prox = proximos7(data);
  if (!prox.length) return null;
  const nFavs = prox.filter((r) => favs[r.id]).length;
  return (
    <div className="card" style={{ flexDirection: "row", alignItems: "center", gap: 12, borderColor: "var(--gold)", background: "#FFFBF0" }}>
      <div style={{ fontSize: 24 }}>🔔</div>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontWeight: 600, fontSize: 14.5 }}>{prox.length} {prox.length === 1 ? "remate" : "remates"} en los próximos 7 días</div>
        <div className="meta">{nFavs ? nFavs + " en tus favoritos · " : ""}Toca &quot;Agregar al calendario&quot; y recibirás aviso un día antes.</div>
        <button className="mini-btn" style={{ marginTop: 6 }} onClick={() => shareSemana(prox)}>Compartir la semana</button>
      </div>
    </div>
  );
}

function SellCalc() {
  const [monto, setMonto] = useState("");
  const [pct, setPct] = useState("7");
  const m = +monto || 0;
  const pc = +pct || 0;
  const com = Math.round((m * pc) / 100);
  return (
    <div className="card" style={{ background: "var(--navy)", borderColor: "var(--navy)", color: "#fff" }}>
      <div style={{ fontWeight: 700, fontSize: 16 }}>¿Tienes algo que rematar?</div>
      <div style={{ fontSize: 13.5, color: "#C9D1E0" }}>Herencias, mudanzas, vehículos, maquinaria o liquidación de empresas. Te ayudamos a tasarlo y rematarlo.</div>
      <div className="g2" style={{ alignItems: "end" }}>
        <div><label style={{ color: "#C9D1E0" }}>Valor estimado (CLP)</label><input type="number" inputMode="numeric" placeholder="2.000.000" value={monto} onChange={(e) => setMonto(e.target.value)} /></div>
        <div><label style={{ color: "#C9D1E0" }}>Comisión (%)</label><input type="number" step="0.5" value={pct} onChange={(e) => setPct(e.target.value)} /></div>
      </div>
      <div style={{ fontSize: 13, color: "#C9D1E0" }}>
        {m ? (<>Si se adjudica en {clp(m)}, la comisión sería {clp(com)} y recibirías <b style={{ color: "#fff" }}>{clp(m - com)}</b> aprox. Estimación referencial.</>) : "Calcula cuánto recibirías después de la comisión."}
      </div>
      <a className="btn" style={{ background: "var(--gold)", border: 0, color: "var(--navy)" }} href={"https://wa.me/?text=" + encodeURIComponent("Hola, quiero cotizar un remate. Tengo: ")} target="_blank" rel="noopener noreferrer">Escribir por WhatsApp</a>
    </div>
  );
}

export function Destacados() {
  const { data } = useStore();
  const list = visibles(data).filter((r) => r.destacado);
  return (
    <>
      <WeekBanner />
      <div className="card" style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <div style={{ width: 44, height: 44, borderRadius: 22, background: "var(--orange-bg)", color: "var(--orange)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <Hammer size={22} />
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontWeight: 600, fontSize: 15 }}>Pablo Jagniaux · Martillero público</div>
          <div className="meta">Punta Arenas, Magallanes · Remates en sala y online</div>
        </div>
      </div>
      <span className="note">Próximos remates destacados</span>
      {list.length ? list.map((r) => <RemateCard key={r.id} r={r} />) : <div className="empty">No hay remates destacados próximos. Agrégalos con el botón +.</div>}
      <div className="card">
        <div style={{ fontWeight: 700, fontSize: 15.5 }}>Comprar seguro en un remate</div>
        <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: "var(--muted)", display: "flex", flexDirection: "column", gap: 5 }}>
          <li>Verifica que el martillero esté inscrito en el <a href="https://www.economia.gob.cl" target="_blank" rel="noopener noreferrer">Registro Nacional de Martilleros</a> (Ministerio de Economía).</li>
          <li>Desconfía de remates que piden transferir a cuentas personales: la garantía se paga a nombre de la institución o del martillero.</li>
          <li>Nunca pagues &quot;para reservar un lote&quot; antes del remate.</li>
          <li>Revisa el aviso oficial: los remates verificados aquí llevan el link a su fuente.</li>
          <li>En vehículos, pide el estado de la transferencia, multas y prendas antes de pujar.</li>
        </ul>
      </div>
      <SellCalc />
    </>
  );
}
