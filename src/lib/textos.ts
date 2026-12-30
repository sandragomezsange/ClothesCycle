import type { Resultado } from "../types/trends";
export const temporada = {
  SS: "Primavera / Verano",
  FW: "Otoño / Invierno",
  ALL: "Ambas temporadas",
};
export const lectura: Record<Resultado["label"], string> = {
  "Alta probabilidad de revival": "Señal fuerte de regreso",
  "Cíclica en observación": "En observación",
  "Posible moda flash / descartada": "Sin señal de regreso",
};
const nombres: Record<string, string> = {
  "cheetah print": "Estampado de guepardo",
  "zebra print": "Estampado de cebra",
  "low-rise denim": "Vaqueros de tiro bajo",
  "cargo pants": "Pantalones cargo",
  "pillbox hat": "Sombrero casquete",
  shearling: "Borreguito",
};
export const nombreVisible = (n: string) =>
  nombres[n] ?? n.charAt(0).toUpperCase() + n.slice(1);
