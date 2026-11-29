"use client";
import { DABR, FCLASS, MABR } from "@/lib/constants";
import { downloadICS } from "@/lib/export";
import type { Remate } from "@/lib/types";
import { dateOf, diasRestantes } from "@/lib/utils";
import { useStore } from "./Store";

export function RemateCard({ r, featCtx = true }: { r: Remate; featCtx?: boolean }) {
  const { favs, toggleFav, added, markAdded, opsOf, setModal } = useStore();
  const d = dateOf(r);
  const feat = r.destacado && featCtx;
  const fav = favs[r.id];
  const isAdded = added[r.id];
  const nLotes = opsOf(r.id).lotes.length;
  return (
    <article className={`card ${feat ? "feat" : ""}`} style={{ position: "relative" }}>
      {r.foto ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={r.foto} alt="" loading="lazy" style={{ width: "100%", height: 150, objectFit: "cover", borderRadius: 12 }} onError={(e) => e.currentTarget.remove()} />
      ) : null}
      <button
        aria-label="Guardar en favoritos"
        onClick={() => toggleFav(r.id)}
        style={{ position: "absolute", top: 10, right: 10, width: 38, height: 38, borderRadius: 19, border: `1px solid ${fav ? "var(--gold)" : "var(--line)"}`, background: fav ? "#FFF8E7" : "#fff", color: fav ? "#B8860B" : "#9AA3B2", fontSize: 17, lineHeight: 1 }}
      >
        {fav ? "★" : "☆"}
      </button>
      <div className="row">
        <div className="datebox">
          <span className="m">{MABR[d.getMonth()]}</span>
          <span className="d">{d.getDate()}</span>
          <span className="w">{DABR[d.getDay()]}</span>
        </div>
        <div className="info">
          <div className="badges">
            {feat && <span className="badge b-feat">Destacado · {r.martillero.split(",")[0]}</span>}
            <span className={`badge ${FCLASS[r.formato] || "b-porconfirmar"}`}>{r.formato}</span>
            <span className="badge b-cat">{r.categoria}</span>
            {r.fuente && <span className="badge" style={{ background: "var(--green-bg)", color: "var(--green)" }}>Fuente verificada ✓</span>}
          </div>
          <span className="title" style={{ paddingRight: 36 }}>{r.titulo}</span>
          <span className="meta" style={{ color: "var(--orange)", fontWeight: 600 }}>{diasRestantes(r)}</span>
          {(r.exhPresencial || r.exhVirtual) && <span className="meta">Con exhibición previa · ver ficha</span>}
          {r.garantia && <span className="meta">Garantía: {r.garantia}</span>}
          {nLotes > 0 && <span className="meta">{nLotes} lotes publicados · ver catálogo</span>}
          <span className="meta">{r.hora} · {r.lugar}, {r.region}</span>
          <span className="meta">{r.martillero} · {r.lotes}</span>
        </div>
      </div>
      <div className="acts">
        <button className="btn p" onClick={() => setModal({ type: "detail", id: r.id })}>Más información</button>
        <button className={`btn ${isAdded ? "ok" : ""}`} onClick={() => { downloadICS(r); markAdded(r.id); }}>
          {isAdded ? "Descargado ✓" : "Agregar al calendario"}
        </button>
      </div>
    </article>
  );
}
