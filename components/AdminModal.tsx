"use client";
import type { ChangeEvent, FormEvent } from "react";
import { FORMATOS, REGIONES } from "@/lib/constants";
import { exportJSON } from "@/lib/export";
import type { Formato, Remate } from "@/lib/types";
import { useStore } from "./Store";

export function AdminModal({ editId }: { editId?: string }) {
  const { data, setData, restoreSeed, setModal } = useStore();
  const r = editId ? data.find((x) => x.id === editId) : undefined;
  const list = [...data].sort((a, b) => a.fecha.localeCompare(b.fecha));
  const close = () => setModal(null);

  const save = (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const f = new FormData(ev.currentTarget);
    const s = (k: string) => String(f.get(k) ?? "");
    const obj: Remate = {
      id: r?.id || "r" + Date.now(),
      fecha: s("fecha"),
      hora: s("hora") || "Por confirmar",
      titulo: s("titulo"),
      categoria: s("categoria") || "Remate",
      formato: s("formato") as Formato,
      lugar: s("lugar"),
      region: s("region"),
      martillero: s("martillero"),
      lotes: s("lotes"),
      exhPresencial: s("exhPresencial"),
      exhVirtual: s("exhVirtual"),
      foto: s("foto"),
      garantia: s("garantia"),
      resultado: s("resultado"),
      comision: s("comision") !== "" ? +s("comision") : null,
      fuente: s("fuente"),
      notas: s("notas"),
      destacado: !!f.get("destacado"),
    };
    setData((prev) => (prev.some((x) => x.id === obj.id) ? prev.map((x) => (x.id === obj.id ? obj : x)) : [...prev, obj]));
    close();
  };

  const del = (id: string) => {
    if (!confirm("¿Borrar este remate?")) return;
    setData((prev) => prev.filter((x) => x.id !== id));
  };

  const importJSON = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const rd = new FileReader();
    rd.onload = () => {
      try {
        const d = JSON.parse(String(rd.result));
        if (Array.isArray(d)) { setData(d); close(); }
        else alert("El archivo no tiene el formato esperado.");
      } catch { alert("No se pudo leer el archivo."); }
    };
    rd.readAsText(file);
  };

  return (
    <div className="modal" onClick={(e) => e.target === e.currentTarget && close()}>
      <div className="sheet" role="dialog" aria-modal="true">
        <h2>{r ? "Editar remate" : "Administrar remates"}</h2>
        <span className="note">Los cambios se guardan en este navegador. Usa Exportar para respaldarlos.</span>
        <form key={r?.id ?? "nuevo"} onSubmit={save}>
          <div className="g2">
            <div><label>Fecha</label><input name="fecha" type="date" required defaultValue={r?.fecha ?? ""} /></div>
            <div><label>Hora</label><input name="hora" placeholder="11:00 o Por confirmar" defaultValue={r?.hora ?? ""} /></div>
          </div>
          <label>Título</label><input name="titulo" required defaultValue={r?.titulo ?? ""} />
          <div className="g2">
            <div><label>Categoría</label><input name="categoria" placeholder="Vehículos, Joyas..." defaultValue={r?.categoria ?? ""} /></div>
            <div><label>Formato</label><select name="formato" defaultValue={r?.formato ?? FORMATOS[0]}>{FORMATOS.map((f) => <option key={f}>{f}</option>)}</select></div>
          </div>
          <div className="g2">
            <div><label>Lugar</label><input name="lugar" defaultValue={r?.lugar ?? ""} /></div>
            <div><label>Región</label><select name="region" defaultValue={r?.region ?? "Magallanes"}>{REGIONES.map((x) => <option key={x}>{x}</option>)}</select></div>
          </div>
          <label>Martillero</label><input name="martillero" defaultValue={r ? r.martillero : "Pablo Jagniaux, martillero público"} />
          <div className="g2">
            <div><label>Lotes</label><input name="lotes" defaultValue={r?.lotes ?? ""} /></div>
            <div><label>Comisión (%)</label><input name="comision" type="number" step="0.5" defaultValue={r && r.comision != null ? r.comision : 7} /></div>
          </div>
          <label>Foto del remate (URL)</label><input name="foto" type="url" placeholder="https://..." defaultValue={r?.foto ?? ""} />
          <label>Garantía para participar</label><input name="garantia" placeholder="$200.000, hasta el 20 de noviembre" defaultValue={r?.garantia ?? ""} />
          <label>Resultado (para remates ya realizados)</label><input name="resultado" placeholder="Adjudicado en $X · 80% de los lotes vendidos" defaultValue={r?.resultado ?? ""} />
          <label>Exhibición presencial (fecha, horario y lugar)</label><input name="exhPresencial" placeholder="Lunes 23 de noviembre, 09:00 a 13:00, dirección" defaultValue={r?.exhPresencial ?? ""} />
          <label>Exhibición digital (desde cuándo y dónde)</label><input name="exhVirtual" placeholder="Desde el 17 de noviembre en..." defaultValue={r?.exhVirtual ?? ""} />
          <label>Link a la fuente (aviso, catálogo)</label><input name="fuente" type="url" placeholder="https://..." defaultValue={r?.fuente ?? ""} />
          <label>Notas</label><input name="notas" defaultValue={r?.notas ?? ""} />
          <label style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 12, fontSize: 13, color: "var(--ink)" }}>
            <input type="checkbox" name="destacado" style={{ width: "auto" }} defaultChecked={!!r?.destacado} /> Destacado (remate propio)
          </label>
          <div className="acts" style={{ marginTop: 14 }}>
            <button type="button" className="btn" onClick={close}>Cerrar</button>
            <button type="submit" className="btn p">{r ? "Guardar cambios" : "Agregar remate"}</button>
          </div>
        </form>
        {!r && (
          <div style={{ marginTop: 18 }}>
            <span className="lbl">Remates cargados ({list.length})</span>
            {list.map((x) => (
              <div key={x.id} className="admin-item">
                <span>{x.fecha} · {x.titulo}</span>
                <span style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                  <button className="mini-btn" onClick={() => setModal({ type: "admin", editId: x.id })}>Editar</button>
                  <button className="mini-btn danger" onClick={() => del(x.id)}>Borrar</button>
                </span>
              </div>
            ))}
            <div className="acts" style={{ marginTop: 14 }}>
              <button className="btn" onClick={() => exportJSON(data)}>Exportar JSON</button>
              <label className="btn" style={{ margin: 0 }}>Importar JSON<input type="file" accept=".json" style={{ display: "none" }} onChange={importJSON} /></label>
            </div>
            <div className="acts" style={{ marginTop: 8 }}>
              <button className="btn" onClick={() => { if (confirm("¿Volver a los datos de ejemplo?")) { restoreSeed(); close(); } }}>Restaurar ejemplo</button>
              <span />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
