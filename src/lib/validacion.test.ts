import { describe, it, expect } from "vitest";
import { tendencias } from "../data/seedTrends";
import { evaluar, validar, resumen, describirCaso } from "./validacion";
import { sostenida, predecir } from "./predictor";
import { temporada } from "./textos";

describe("ClothesCycle · comprobación histórica", () => {
  const casos = validar(tendencias);
  const [guepardo, cebra] = tendencias;
  it("usa nombres completos de temporada", () => {
    expect(temporada.SS).toBe("Primavera / Verano");
    expect(temporada.FW).toBe("Otoño / Invierno");
  });
  it("reproduce el ejemplo de cálculo publicado", () => {
    const r = predecir(cebra);
    expect(r.trazas.map((l) => l.punto?.intensity)).toEqual([89, 15, 8, 41]);
    expect(r.cyclicScore).toBeCloseTo(48.4);
    expect(r.persistencia).toBe(0);
    expect(r.flashPenalty).toBe(30);
    expect(r.finalScore).toBeCloseTo(6.3);
  });
  it("exige ambos umbrales, incluidos sus valores límite", () => {
    const h = { ...cebra.historial[0], intensity: 55, durationWeeks: 8 };
    expect(sostenida(h)).toBe(true);
    expect(sostenida({ ...h, intensity: 54 })).toBe(false);
    expect(sostenida({ ...h, durationWeeks: 7 })).toBe(false);
  });
  it("no filtra información del año reservado ni del futuro al cálculo", () => {
    const original = evaluar(guepardo, 2024, "SS")!;
    const alterada = evaluar(
      {
        ...guepardo,
        historial: guepardo.historial.map((h) =>
          h.year >= 2024 ? { ...h, intensity: 0, durationWeeks: 0 } : h,
        ),
      },
      2024,
      "SS",
    )!;
    expect(alterada.real).not.toBe(original.real);
    expect(alterada.puntuacion).toBe(original.puntuacion);
    expect(alterada.etiqueta).toBe(original.etiqueta);
  });
  it("omite comparaciones sin dato objetivo o sin referencia", () => {
    expect(evaluar(cebra, 2027, "FW")).toBeNull();
    expect(evaluar(cebra, 1990, "SS")).toBeNull();
  });
  it("separa un regreso de una continuidad y un pico", () => {
    expect(describirCaso(evaluar(guepardo, 2025, "SS")!)).toBe("Se mantuvo");
    expect(describirCaso(evaluar(cebra, 2025, "SS")!)).toBe("Pico breve");
    expect(
      casos
        .filter((c) => c.regreso && c.positivo)
        .map((c) => [c.nombre, c.year, c.season]),
    ).toEqual([["shearling", 2024, "FW"]]);
  });
  it("reproduce los recuentos del estudio sin duplicar combinaciones", () => {
    expect(new Set(casos.map((c) => c.nombre + c.year + c.season)).size).toBe(
      180,
    );
    expect(resumen(casos)).toEqual({
      total: 180,
      aciertos: 140,
      base: 152,
      vp: 24,
      fp: 19,
      fn: 21,
      vn: 116,
      regresos: 6,
      detectados: 1,
    });
    expect(
      [2024, 2025, 2026].map(
        (y) => resumen(casos.filter((c) => c.year === y)).aciertos,
      ),
    ).toEqual([41, 51, 48]);
  });
});
