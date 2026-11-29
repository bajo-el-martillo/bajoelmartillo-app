"use client";

export function Portada({ onClose }: { onClose: () => void }) {
  return (
    <div id="portada">
      <div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.png" alt="Bajo el Martillo" />
        <div className="sub">Calendario de remates de Chile</div>
        <div className="txt">Encuentra remates en sala y online, por región y por fecha.</div>
      </div>
      <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
        <button onClick={onClose}>Ver remates</button>
        <div className="mini">Desde Punta Arenas, Magallanes</div>
      </div>
    </div>
  );
}
