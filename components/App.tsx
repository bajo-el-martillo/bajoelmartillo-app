"use client";
import { useState } from "react";
import type { Tab } from "@/lib/types";
import { AdminModal } from "./AdminModal";
import { DetailModal } from "./DetailModal";
import { Hammer } from "./Icons";
import { InstallButton } from "./InstallButton";
import { Portada } from "./Portada";
import { StoreProvider, useStore } from "./Store";
import { Calendario } from "./tabs/Calendario";
import { Destacados } from "./tabs/Destacados";
import { Martillero } from "./tabs/Martillero";
import { Region } from "./tabs/Region";

const TABS: [Tab, string][] = [["mis", "Destacados"], ["todos", "Región"], ["cal", "Calendario"], ["mart", "Martillero"]];

function Shell() {
  const { ready, ui, setUi, modal, setModal } = useStore();
  const [portada, setPortada] = useState(true);
  return (
    <>
      {portada && <Portada onClose={() => setPortada(false)} />}
      <div className="wrap">
        <header>
          <div className="brand">
            <div>
              <div className="t">Bajo el Martillo</div>
              <div className="s">Calendario de remates de Chile</div>
            </div>
            <button className="icon-btn" aria-label="Volver a la portada" onClick={() => setPortada(true)}>
              <Hammer />
            </button>
          </div>
          <div className="tabs">
            {TABS.map(([k, label]) => (
              <button key={k} className={ui.tab === k ? "on" : ""} onClick={() => setUi({ tab: k })}>{label}</button>
            ))}
          </div>
        </header>
        <main>
          {ready && (ui.tab === "mis" ? <Destacados /> : ui.tab === "todos" ? <Region /> : ui.tab === "cal" ? <Calendario /> : <Martillero />)}
        </main>
        <footer>Bajo el Martillo · MVP de prueba · Los remates marcados &quot;dato real&quot; enlazan a su fuente</footer>
      </div>
      <button className="fab" aria-label="Administrar remates" onClick={() => setModal({ type: "admin" })}>+</button>
      {modal?.type === "detail" && <DetailModal id={modal.id} />}
      {modal?.type === "admin" && <AdminModal editId={modal.editId} />}
      <InstallButton />
    </>
  );
}

export function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  );
}
