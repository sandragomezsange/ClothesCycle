import type { PredictorParams, Resultado } from "../types/trends";
import { serie, decimal } from "../lib/predictor";
import { nombreVisible, lectura } from "../lib/textos";
import TrendChart from "./TrendChart";
interface Props {
  resultados: Resultado[];
  parametros: PredictorParams;
  seleccion: string[];
  cambiar: (s: string[]) => void;
  abrir: (r: Resultado) => void;
}
export default function ComparisonPanel({
  resultados,
  parametros,
  seleccion,
  cambiar,
  abrir,
}: Props) {
  return (
    <div className="duo">
      {seleccion.map((nombre, i) => {
        const r = resultados.find((v) => v.tendencia.nombre === nombre)!;
        const datos = serie(r.tendencia, parametros);
        return (
          <article key={i}>
            <div className="fila">
              <span className="tipo">{r.tendencia.categoria}</span>
              <button
                className="enlace"
                onClick={() => abrir(r)}
                aria-label={"Ver cálculo de " + nombreVisible(nombre)}
              >
                Ver cálculo →
              </button>
            </div>
            <div className="fila">
              <select
                className="nombre"
                aria-label={"Tendencia " + (i + 1)}
                value={nombre}
                onChange={(e) =>
                  cambiar(
                    seleccion.map((n, j) => (i === j ? e.target.value : n)),
                  )
                }
              >
                {resultados.map(({ tendencia: t }) => (
                  <option
                    disabled={t.nombre === seleccion[1 - i]}
                    key={t.nombre}
                    value={t.nombre}
                  >
                    {nombreVisible(t.nombre)}
                  </option>
                ))}
              </select>
              <strong>
                {decimal(r.finalScore)}
                <small> / 100</small>
              </strong>
            </div>
            <span className="etiqueta" data-estado={r.label}>
              {lectura[r.label]}
            </span>
            <TrendChart
              datos={datos}
              nombre={nombreVisible(nombre)}
              id={"curva" + i}
            />
            <div className="metricas">
              <div>
                Duración media
                <b>
                  {datos.some((h) => h.intensity >= 55)
                    ? decimal(r.duracion) + " sem."
                    : "Sin picos"}
                </b>
              </div>
              <div>
                Persistencia<b>{decimal(r.persistencia * 100)} %</b>
              </div>
              <div>
                Penalización<b>{decimal(r.flashPenalty)} pts.</b>
              </div>
            </div>
            <p>
              {r.activas === 3
                ? "Destacó en las tres décadas analizadas."
                : r.activas === 0
                  ? "En ninguna década alcanzó 55 puntos durante ocho semanas."
                  : "Destacó en " +
                    r.activas +
                    " de las tres décadas analizadas."}{" "}
              {r.brevedad > 0
                ? "Uno de sus máximos duró menos de seis semanas."
                : r.activas > 0
                  ? "La duración de sus máximos no le resta puntos."
                  : ""}
            </p>
          </article>
        );
      })}
    </div>
  );
}
