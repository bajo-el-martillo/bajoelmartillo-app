import type { Formato } from "./types";

export const REGIONES = ["Arica y Parinacota", "Tarapacá", "Antofagasta", "Atacama", "Coquimbo", "Valparaíso", "Metropolitana", "O'Higgins", "Maule", "Ñuble", "Biobío", "La Araucanía", "Los Ríos", "Los Lagos", "Aysén", "Magallanes"];
export const FORMATOS: Formato[] = ["Presencial", "Online", "Sala + online", "Por confirmar"];
export const FCLASS: Record<string, string> = { Presencial: "b-presencial", Online: "b-online", "Sala + online": "b-hibrido", "Por confirmar": "b-porconfirmar" };
export const FDOT: Record<string, string> = { Presencial: "#64748B", Online: "#2563EB", "Sala + online": "#7C3AED", "Por confirmar": "#9CA3AF" };
export const FCOMO: Record<string, string> = { Presencial: "Se puja solo en la sala", Online: "Se puja solo por internet", "Sala + online": "Puedes ir a la sala o pujar online", "Por confirmar": "Formato por confirmar" };
export const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
export const MABR = ["ENE", "FEB", "MAR", "ABR", "MAY", "JUN", "JUL", "AGO", "SEP", "OCT", "NOV", "DIC"];
export const DABR = ["DOM", "LUN", "MAR", "MIÉ", "JUE", "VIE", "SÁB"];
export const DIAS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

export const PASOS: Record<string, string[]> = {
  Presencial: ["Revisa el aviso o catálogo del remate.", "Visita la exhibición si la hay, para ver los lotes.", "Llega temprano el día del remate e inscríbete en la sala (lleva tu cédula; algunos remates piden garantía).", "Puja levantando la mano o la paleta.", "Si te adjudicas un lote, paga el precio más la comisión del martillero e impuestos, y coordina el retiro."],
  Online: ["Revisa el catálogo en el sitio del organizador.", "Regístrate en la plataforma del remate antes de que empiece.", "Deja la garantía si las bases la piden.", "Puja online durante el remate.", "Si ganas, paga según las instrucciones y coordina el retiro o despacho."],
  "Sala + online": ["Revisa el aviso o catálogo del remate.", "Elige cómo participar: en la sala o por internet.", "Inscríbete (en la sala el mismo día, u online antes del inicio).", "Puja en la sala o desde la plataforma.", "Si te adjudicas un lote, paga el precio más la comisión e impuestos, y coordina el retiro."],
  "Por confirmar": ["El formato de este remate aún no está confirmado.", "Revisa la fuente oficial o contacta al martillero para confirmar fecha, hora y forma de participar."],
};

export const STORAGE_KEYS = { data: "bem_remates_v1", ops: "bem_ops_v1", favs: "bem_favs_v1" };
export const IVA = 0.19;
export const COMISION_DEFAULT = 7;
