import { describe, it, expect } from "vitest";
import { tendencias } from "../data/seedTrends";
import { inicial, predecir } from "./predictor";
const [guepardo, cebra] = tendencias;
const aislado = {
  ...cebra,
  historial: [
    { year: 2011, season: "SS" as const, intensity: 100, durationWeeks: 2 },
  ],
};
describe("ClothesCycle · predicción estacional", () => {
  it("genera 30 series completas, únicas y acotadas", () => {
    expect(new Set(tendencias.map((t) => t.nombre)).size).toBe(30);
    for (const t of tendencias) {
      expect(t.historial).toHaveLength(74);
      expect(new Set(t.historial.map((h) => h.year + h.season)).size).toBe(74);
      expect(
        t.historial.every(
          (h) =>
            h.year >= 1990 &&
            h.year <= 2026 &&
            h.intensity >= 0 &&
            h.intensity <= 100 &&
            h.durationWeeks >= 0,
        ),
      ).toBe(true);
    }
  });
  it("es determinista y conserva las entradas", () => {
    const copia = structuredClone(guepardo);
    expect(predecir(guepardo)).toEqual(predecir(copia));
    expect(guepardo).toEqual(copia);
  });
  it("distingue el estampado de guepardo del de cebra", () => {
    const a = predecir(guepardo),
      b = predecir(cebra);
    expect(a.finalScore).toBeGreaterThan(b.finalScore);
    expect(a.flashPenalty).toBeLessThan(b.flashPenalty);
    expect(a.label).toBe("Alta probabilidad de revival");
    expect(b.label).toBe("Posible moda flash / descartada");
  });
  it("descarta un pico de dos semanas al elevar la sensibilidad", () => {
    const evaluar = (flashSensitivity: number) =>
      predecir(aislado, { ...inicial, flashSensitivity });
    expect(evaluar(0).label).toBe("Cíclica en observación");
    expect(evaluar(1).flashPenalty).toBeCloseTo(50);
    expect(evaluar(1).label).toBe("Posible moda flash / descartada");
  });
  it("acota los dos extremos y normaliza pesos enormes", () => {
    const r = predecir(aislado, {
      ...inicial,
      lags: inicial.lags.map((l) => ({ ...l, weight: Number.MAX_VALUE })),
    });
    expect(r.cyclicScore).toBe(100);
    expect(r.finalScore).toBeCloseTo(35);
    expect(
      predecir(cebra, { ...inicial, flashSensitivity: 1, lags: [] }).finalScore,
    ).toBe(0);
    for (const t of tendencias) {
      const x = predecir(t, {
        ...inicial,
        lags: inicial.lags.map((l) => ({ ...l, weight: Number.MAX_VALUE })),
      });
      for (const n of [x.finalScore, x.cyclicScore, x.flashPenalty]) {
        expect(n).toBeGreaterThanOrEqual(0);
        expect(n).toBeLessThanOrEqual(100);
      }
    }
  });
  it("usa medio peso en un año vecino y reduce la confianza", () => {
    const r = predecir(aislado, { ...inicial, targetYear: 2027 });
    expect(r.trazas[0].factor).toBe(0.5);
    expect(r.confidence).toBe("baja");
    expect(r.finalScore).toBeCloseTo(35);
  });
  it("mantiene resultados finitos sin cobertura", () => {
    const r = predecir({ ...cebra, historial: [] });
    expect(r.finalScore).toBe(0);
    expect(JSON.stringify(r)).not.toMatch(/NaN|Infinity/);
    expect(
      [
        r.duracion,
        r.cobertura,
        r.cyclicScore,
        r.flashPenalty,
        ...r.trazas.map((l) => l.peso),
      ].every(Number.isFinite),
    ).toBe(true);
  });
  it("ignora el año objetivo y la otra temporada", () => {
    expect(
      predecir({
        ...aislado,
        historial: aislado.historial.map((h) => ({ ...h, year: 2026 })),
      }).finalScore,
    ).toBe(0);
    expect(predecir(aislado, { ...inicial, season: "FW" }).finalScore).toBe(0);
  });
  it("calcula la media ponderada con sustitución y sin bono", () => {
    const r = predecir(
      {
        ...aislado,
        historial: [
          ...aislado.historial,
          { year: 2005, season: "SS", intensity: 40, durationWeeks: 10 },
        ],
      },
      { ...inicial, seasonMatchBonus: 0 },
    );
    expect(r.cyclicScore).toBeCloseTo((35 * 100 + 15 * 40) / 50);
  });
});
