"use client";
import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { STORAGE_KEYS } from "@/lib/constants";
import { SEED } from "@/lib/seed";
import { useStored } from "@/lib/storage";
import type { MTab, OpsMap, Remate, Tab } from "@/lib/types";
import { emptyOps } from "@/lib/utils";

export interface UiState {
  tab: Tab;
  region: string;
  fmt: string;
  cat: string;
  query: string;
  favOnly: boolean;
  verPasados: boolean;
  calMonth: [number, number] | null;
  calSel: string | null;
  mTab: MTab;
  mRemate: string | null;
}

export type Modal = { type: "detail"; id: string } | { type: "admin"; editId?: string } | null;

interface StoreValue {
  ready: boolean;
  data: Remate[];
  setData: (v: Remate[] | ((p: Remate[]) => Remate[])) => void;
  restoreSeed: () => void;
  opsOf: (id: string) => ReturnType<typeof emptyOps>;
  updateOps: (id: string, fn: (o: ReturnType<typeof emptyOps>) => void) => void;
  favs: Record<string, boolean>;
  toggleFav: (id: string) => void;
  added: Record<string, boolean>;
  markAdded: (id: string) => void;
  ui: UiState;
  setUi: (patch: Partial<UiState>) => void;
  modal: Modal;
  setModal: (m: Modal) => void;
}

const Ctx = createContext<StoreValue | null>(null);
export const useStore = () => {
  const v = useContext(Ctx);
  if (!v) throw new Error("useStore fuera de StoreProvider");
  return v;
};

const seedCopy = () => SEED.map((r) => ({ ...r }));

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [data, setData, ready] = useStored<Remate[]>(STORAGE_KEYS.data, seedCopy);
  const [ops, setOps] = useStored<OpsMap>(STORAGE_KEYS.ops, () => ({}));
  const [favs, setFavs] = useStored<Record<string, boolean>>(STORAGE_KEYS.favs, () => ({}));
  const [added, setAdded] = useState<Record<string, boolean>>({});
  const [modal, setModal] = useState<Modal>(null);
  const [ui, setUiState] = useState<UiState>({
    tab: "mis", region: "Magallanes", fmt: "Todos", cat: "Todas", query: "", favOnly: false,
    verPasados: false, calMonth: null, calSel: null, mTab: "lotes", mRemate: null,
  });

  const setUi = useCallback((patch: Partial<UiState>) => setUiState((p) => ({ ...p, ...patch })), []);
  const opsOf = useCallback((id: string) => {
    const o = ops[id];
    return o ? { ...emptyOps(), ...o } : emptyOps();
  }, [ops]);
  const updateOps = useCallback((id: string, fn: (o: ReturnType<typeof emptyOps>) => void) => {
    setOps((prev) => {
      const o = { ...emptyOps(), ...prev[id] };
      o.lotes = [...o.lotes];
      o.postores = [...o.postores];
      o.pagos = { ...o.pagos };
      fn(o);
      return { ...prev, [id]: o };
    });
  }, [setOps]);
  const toggleFav = useCallback((id: string) => {
    setFavs((p) => {
      const n = { ...p };
      if (n[id]) delete n[id];
      else n[id] = true;
      return n;
    });
  }, [setFavs]);
  const markAdded = useCallback((id: string) => setAdded((p) => ({ ...p, [id]: true })), []);
  const restoreSeed = useCallback(() => setData(seedCopy()), [setData]);

  const value = useMemo<StoreValue>(
    () => ({ ready, data, setData, restoreSeed, opsOf, updateOps, favs, toggleFav, added, markAdded, ui, setUi, modal, setModal }),
    [ready, data, setData, restoreSeed, opsOf, updateOps, favs, toggleFav, added, markAdded, ui, setUi, modal],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
