export type Season = "SS" | "FW";
export interface HistoryPoint {
  year: number;
  season: Season;
  intensity: number;
  durationWeeks: number;
}
export interface LagConfig {
  lagYears: number;
  weight: number;
}
export interface PredictorParams {
  targetYear: number;
  season: Season;
  lags: LagConfig[];
  seasonMatchBonus: number;
  flashSensitivity: number;
  minPersistenceYears: number;
}
export const categorias = [
  "Estampados",
  "Cortes",
  "Tejidos",
  "Calzado",
  "Accesorios",
] as const;
export interface Tendencia {
  nombre: string;
  categoria: (typeof categorias)[number];
  afinidad: Season | "ALL";
  historial: HistoryPoint[];
}
export interface Traza {
  lagYears: number;
  objetivo: number;
  punto: HistoryPoint | null;
  factor: number;
  peso: number;
  aporte: number;
}
export interface Resultado {
  tendencia: Tendencia;
  trazas: Traza[];
  cyclicScore: number;
  persistencia: number;
  flashPenalty: number;
  finalScore: number;
  confidence: "alta" | "media" | "baja";
  label:
    | "Alta probabilidad de revival"
    | "Cíclica en observación"
    | "Posible moda flash / descartada";
  rationale: string[];
  duracion: number;
  bono: number;
  cobertura: number;
  ventanas: number;
  activas: number;
  anios: number;
  brevedad: number;
  pico: HistoryPoint | null;
  reciente: HistoryPoint | null;
}
