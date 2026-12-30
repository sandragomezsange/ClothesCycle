import type {
  HistoryPoint,
  PredictorParams,
  Resultado,
  Tendencia,
  Traza,
} from "../types/trends";

export const inicial: PredictorParams = {
  targetYear: 2026,
  season: "SS",
  lags: [15, 20, 25, 30].map((lagYears, i) => ({
    lagYears,
    weight: [35, 30, 20, 15][i],
  })),
  seasonMatchBonus: 5,
  flashSensitivity: 0.8,
  minPersistenceYears: 3,
};
const limitar = (n: number, max = 100) => Math.min(max, Math.max(0, n));
export const decimal = (n: number) => n.toFixed(1).replace(".", ",");
export const sostenida = (h: HistoryPoint) =>
  h.intensity >= 55 && h.durationWeeks >= 8;
export function serie(t: Tendencia, p: PredictorParams) {
  return t.historial
    .filter(
      (h) =>
        h.season === p.season &&
        h.year < p.targetYear &&
        Number.isSafeInteger(h.year) &&
        h.intensity >= 0 &&
        h.intensity <= 100 &&
        h.durationWeeks >= 0 &&
        Number.isFinite(h.durationWeeks),
    )
    .sort((a, b) => a.year - b.year);
}
function maximo(datos: HistoryPoint[]) {
  return datos.reduce<HistoryPoint | null>(
    (mejor, h) => (!mejor || h.intensity >= mejor.intensity ? h : mejor),
    null,
  );
}
export function predecir(
  tendencia: Tendencia,
  p: PredictorParams = inicial,
): Resultado {
  const datos = serie(tendencia, p);
  const porAnio = new Map(datos.map((h) => [h.year, h]));
  // Reescalar antes de sumar evita desbordamientos con pesos muy grandes.
  const pesos = p.lags.map((l) =>
    Number.isFinite(l.weight) &&
    l.weight > 0 &&
    Number.isSafeInteger(l.lagYears) &&
    l.lagYears > 0
      ? l.weight
      : 0,
  );
  const escala = pesos.reduce((a, b) => Math.max(a, b), 0) || 1;
  const trazas: Traza[] = p.lags.map(({ lagYears }, i) => {
    const objetivo = p.targetYear - lagYears;
    const punto =
      porAnio.get(objetivo) ??
      porAnio.get(objetivo - 1) ??
      porAnio.get(objetivo + 1) ??
      null;
    const factor = !punto ? 0 : punto.year === objetivo ? 1 : 0.5;
    return {
      lagYears,
      objetivo,
      punto,
      factor,
      peso: (pesos[i] / escala) * factor,
      aporte: 0,
    };
  });
  const total = trazas.reduce((s, l) => s + l.peso, 0);
  for (const l of trazas) {
    l.peso = total ? l.peso / total : 0;
    l.aporte = l.peso * (l.punto?.intensity ?? 0);
  }
  const base = trazas.reduce((s, l) => s + l.aporte, 0);
  const cyclicScore = limitar(
    base +
      (total &&
      (tendencia.afinidad === "ALL" || tendencia.afinidad === p.season)
        ? limitar(p.seasonMatchBonus)
        : 0),
  );
  const bono = cyclicScore - base;
  const historia = datos.filter((h) => h.year >= p.targetYear - 30);
  const validos = historia.filter(sostenida);
  const ventanas = 3;
  const activas = new Set(
    validos.map((h) => Math.floor((p.targetYear - 1 - h.year) / 10)),
  ).size;
  const anios = new Set(validos.map((h) => h.year)).size;
  const persistencia =
    (activas / ventanas) *
    Math.min(1, anios / Math.max(1, p.minPersistenceYears));
  const pico = maximo(datos);
  const reciente = maximo(datos.filter((h) => h.year >= p.targetYear - 5));
  // Un nivel de fondo débil no constituye un pico.
  const corta = (h: HistoryPoint | null) =>
    h && h.intensity >= 55 ? Math.max(0, 1 - h.durationWeeks / 6) : 0;
  const brevedad = Math.max(corta(pico), corta(reciente));
  const flashPenalty =
    limitar(p.flashSensitivity, 1) * 75 * brevedad * (1 - 0.5 * persistencia);
  const finalScore = limitar(
    0.75 * cyclicScore + 25 * persistencia - flashPenalty,
  );
  const cobertura = Math.min(
    total / (pesos.reduce((s, w) => s + w / escala, 0) || 1),
    new Set(historia.map((h) => h.year)).size / 30,
  );
  const confidence =
    cobertura >= 0.8 ? "alta" : cobertura >= 0.5 ? "media" : "baja";
  const label =
    flashPenalty >= 20 || finalScore < 35
      ? "Posible moda flash / descartada"
      : finalScore >= 70 && activas >= 2 && confidence !== "baja"
        ? "Alta probabilidad de revival"
        : "Cíclica en observación";
  const relevantes = datos.filter((h) => h.intensity >= 55);
  const duracion = relevantes.reduce(
    (s, h) => s + h.durationWeeks / relevantes.length,
    0,
  );
  const rationale = [
    "Años utilizados: " +
      (trazas
        .filter((l) => l.peso > 0)
        .map((l) => l.punto?.year)
        .join(", ") || "ninguno") +
      ".",
    "Duración media: " +
      (relevantes.length ? decimal(duracion) + " semanas" : "sin picos") +
      "; " +
      activas +
      " de 3 ventanas activas.",
    "La penalización resta " + decimal(flashPenalty) + " puntos.",
  ];
  return {
    tendencia,
    trazas,
    cyclicScore,
    persistencia,
    flashPenalty,
    finalScore,
    confidence,
    label,
    rationale,
    duracion,
    bono,
    cobertura,
    ventanas,
    activas,
    anios,
    brevedad,
    pico,
    reciente,
  };
}
