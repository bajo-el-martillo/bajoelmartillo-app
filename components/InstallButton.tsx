"use client";
import { useEffect, useState } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
}

export function InstallButton() {
  const [ev, setEv] = useState<BeforeInstallPromptEvent | null>(null);
  useEffect(() => {
    const h = (e: Event) => {
      e.preventDefault();
      setEv(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", h);
    return () => window.removeEventListener("beforeinstallprompt", h);
  }, []);
  if (!ev) return null;
  return (
    <button
      className="btn"
      style={{ position: "fixed", left: "50%", transform: "translateX(-50%)", bottom: 18, zIndex: 21, width: "auto", padding: "0 18px", background: "var(--navy)", color: "#fff", border: 0, boxShadow: "0 4px 14px rgba(20,33,61,.35)" }}
      onClick={() => { ev.prompt(); setEv(null); }}
    >
      Instalar app
    </button>
  );
}
