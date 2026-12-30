import type { HistoryPoint, Tendencia, Season } from "../types/trends";
import { inicial, predecir, sostenida } from "./predictor";

export function evaluar(t: Tendencia, year: number, season: Season) {
  const misma = t.historial.filter((h) => h.season === season);
  const anterior = misma.find((h) => h.year === year - 1);
  const observado = misma.find((h) => h.year === year);
  if (!anterior || !observado) return null;
  // El predictor recibe únicamente el pasado, incluso si cambiara su filtro interno.
  const historial = misma.filter((h) => h.year < year);
  const r = predecir(
    { ...t, historial },
    { ...inicial, season, targetYear: year },
  );
  const positivo = r.label === "Alta probabilidad de revival";
  const real = sostenida(observado);
  const referencia = sostenida(anterior);
  const regreso = real && !referencia && historial.some(sostenida);
  return {
    nombre: t.nombre,
    year,
    season,
    observado,
    puntuacion: r.finalScore,
    etiqueta: r.label,
    positivo,
    real,
    referencia,
    regreso,
  };
}
export function describirCaso(c: {
  real: boolean;
  regreso: boolean;
  observado: HistoryPoint;
  referencia: boolean;
}) {
  if (c.regreso) return "Regresó";
  if (c.real) return c.referencia ? "Se mantuvo" : "Primera presencia";
  if (c.observado.intensity < 55) return "Intensidad baja";
  return c.observado.durationWeeks < 6 ? "Pico breve" : "Duración insuficiente";
}
export function validar(tendencias: Tendencia[]) {
  return [2024, 2025, 2026].flatMap((year) =>
    (["SS", "FW"] as const).flatMap((season) =>
      tendencias.map((t) => evaluar(t, year, season)).filter((c) => c !== null),
    ),
  );
}
export function resumen(casos: ReturnType<typeof validar>) {
  const total = casos.length;
  const aciertos = casos.filter((c) => c.positivo === c.real).length;
  const base = casos.filter((c) => c.referencia === c.real).length;
  const vp = casos.filter((c) => c.positivo && c.real).length;
  const fp = casos.filter((c) => c.positivo && !c.real).length;
  const fn = casos.filter((c) => !c.positivo && c.real).length;
  const vn = total - vp - fp - fn;
  const regresos = casos.filter((c) => c.regreso);
  return {
    total,
    aciertos,
    base,
    vp,
    fp,
    fn,
    vn,
    regresos: regresos.length,
    detectados: regresos.filter((c) => c.positivo).length,
  };
}
