"use client";
import { useCallback, useEffect, useRef, useState } from "react";

/** Estado persistido en localStorage. Arranca con `initial` (igual en servidor y cliente) y carga lo guardado al montar. */
export function useStored<T>(key: string, initial: () => T) {
  const [value, setValue] = useState<T>(initial);
  const [ready, setReady] = useState(false);
  const first = useRef(true);

  useEffect(() => {
    try {
      const s = localStorage.getItem(key);
      if (s) setValue(JSON.parse(s));
    } catch {}
    setReady(true);
  }, [key]);

  useEffect(() => {
    if (!ready) return;
    if (first.current) {
      first.current = false;
      return;
    }
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }, [key, value, ready]);

  const set = useCallback((v: T | ((p: T) => T)) => setValue(v), []);
  return [value, set, ready] as const;
}
