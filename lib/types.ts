export type Formato = "Presencial" | "Online" | "Sala + online" | "Por confirmar";

export interface Remate {
  id: string;
  fecha: string; // YYYY-MM-DD
  hora: string;
  titulo: string;
  categoria: string;
  formato: Formato;
  lugar: string;
  region: string;
  martillero: string;
  lotes: string;
  destacado?: boolean;
  comision?: number | null;
  fuente?: string;
  notas?: string;
  foto?: string;
  garantia?: string;
  resultado?: string;
  exhPresencial?: string;
  exhVirtual?: string;
}

export interface Lote {
  id: string;
  n: string;
  desc: string;
  min: number;
  paleta: string | null;
  precio: number;
}

export interface Postor {
  id: string;
  paleta: string;
  nombre: string;
  rut: string;
  garantia: number;
}

export interface Ops {
  lotes: Lote[];
  postores: Postor[];
  pagos: Record<string, boolean>;
}

export type OpsMap = Record<string, Ops>;
export type Tab = "mis" | "todos" | "cal" | "mart";
export type MTab = "lotes" | "postores" | "vivo" | "liq";
