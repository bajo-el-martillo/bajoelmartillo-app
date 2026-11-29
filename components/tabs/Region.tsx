"use client";
import { FORMATOS, MESES, REGIONES } from "@/lib/constants";
import { dateOf, pasados, visibles } from "@/lib/utils";
import { RemateCard } from "../RemateCard";
import { useStore } from "../Store";

export function Chips({ items, value, onPick }: { items: string[]; value: string; onPick: (v: string) => void }) {
  return (
    <>
      {items.map((x) => (
        <button key={x} className={`chip ${x === value ? "on" : ""}`} onClick={() => onPick(x)}>{x}</button>
      ))}
    </>
  );
}

function Pasados() {
  const { data, ui, setUi } = useStore();
  const lista = pasados(data).filter((r) => r.region === ui.region).sort((a, b) => b.fecha.localeCompare(a.fecha));
  if (!lista.length) return null;
  if (!ui.verPasados) return <button className="btn" style={{ marginTop: 4 }} onClick={() => setUi({ verPasados: true })}>Ver remates pasados en {ui.region} ({lista.length})</button>;
  return (
    <>
      <span className="lbl" style={{ marginTop: 8 }}>Remates pasados · historial</span>
      {lista.map((r) => {
        const d = dateOf(r);
        return (
          <div key={r.id} className="card" style={{ padding: "12px 14px", gap: 4, opacity: 0.9 }}>
            <div style={{ fontSize: 14.5, fontWeight: 600 }}>{r.titulo}</div>
            <div className="meta">{d.getDate()} de {MESES[d.getMonth()]} {d.getFullYear()} · {r.lugar} · {r.martillero}</div>
            {r.resultado ? <div className="meta" style={{ color: "var(--green)" }}><b>Resultado:</b> {r.resultado}</div> : <div className="meta">Sin resultado registrado</div>}
          </div>
        );
      })}
      <button className="btn" onClick={() => setUi({ verPasados: false })}>Ocultar historial</button>
    </>
  );
}

export function Region() {
  const { data, favs, ui, setUi } = useStore();
  const { region, fmt, query, favOnly } = ui;
  const q = query.trim().toLowerCase();
  const cats = ["Todas", ...[...new Set(data.filter((r) => r.region === region).map((r) => r.categoria))].sort()];
  const cat = cats.includes(ui.cat) ? ui.cat : "Todas";
  const list = visibles(data)
    .filter((r) =>
      (q ? true : r.region === region) &&
      (fmt === "Todos" || r.formato === fmt) &&
      (cat === "Todas" || (!q && r.categoria === cat)) &&
      (!favOnly || favs[r.id]) &&
      (!q || [r.titulo, r.categoria, r.lugar, r.martillero, r.lotes, r.region].join(" ").toLowerCase().includes(q)),
    )
    .sort((a, b) => (b.destacado ? 1 : 0) - (a.destacado ? 1 : 0) || a.fecha.localeCompare(b.fecha));
  const n = list.length;
  return (
    <>
      <input type="search" placeholder="Buscar: oro, camioneta, martillero..." value={query} onChange={(e) => setUi({ query: e.target.value })} style={{ height: 46 }} />
      <span className="lbl">Región</span>
      <div className="chips"><Chips items={REGIONES} value={region} onPick={(v) => setUi({ region: v })} /></div>
      <span className="lbl">Categoría</span>
      <div className="chips"><Chips items={cats} value={cat} onPick={(v) => setUi({ cat: v })} /></div>
      <span className="lbl">Formato del remate</span>
      <div className="chips">
        <Chips items={["Todos", ...FORMATOS]} value={fmt} onPick={(v) => setUi({ fmt: v })} />
        <button className={`chip ${favOnly ? "on" : ""}`} onClick={() => setUi({ favOnly: !favOnly })}>★ Favoritos</button>
      </div>
      <span className="note">
        {q ? `${n} ${n === 1 ? "resultado" : "resultados"} en todo Chile para "${query}"` : `${n} ${n === 1 ? "remate" : "remates"} en ${region}${favOnly ? " · solo favoritos" : ""}`}
      </span>
      {n ? list.map((r) => <RemateCard key={r.id} r={r} />) : <div className="empty">No hay remates publicados con ese filtro. Prueba otra región o categoría, o agrégalo tú con el botón +.</div>}
      <div className="card">
        <div style={{ fontWeight: 700, fontSize: 15.5 }}>¿Van a rematar un bien tuyo?</div>
        <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13.5, color: "var(--muted)", display: "flex", flexDirection: "column", gap: 5 }}>
          <li>Revisa el expediente en el Poder Judicial con tu ClaveÚnica: ahí ves la fecha del remate y el mínimo fijado.</li>
          <li>En general puedes pagar la deuda y las costas antes del remate para detenerlo; confirma el plazo exacto con un abogado.</li>
          <li>Si el remate se declara desierto, el acreedor puede adjudicarse el bien por dos tercios de la tasación (art. 499 del Código de Procedimiento Civil).</li>
          <li>Mientras más postores haya, mejor precio se alcanza: difundir el remate también te conviene a ti.</li>
          <li>Si crees que la notificación fue irregular, consulta con la Corporación de Asistencia Judicial.</li>
        </ul>
        <div className="note">Información general, no asesoría legal. Cada caso debe revisarse con un abogado.</div>
      </div>
      <Pasados />
    </>
  );
}
