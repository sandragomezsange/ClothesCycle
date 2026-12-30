import { temporada, nombreVisible, lectura } from "../lib/textos";
import { useEffect, useRef } from "react";
import type { Resultado, PredictorParams, HistoryPoint } from "../types/trends";
import { decimal as d, serie } from "../lib/predictor";
function describir(h: HistoryPoint | null) {
  return h
    ? h.year + " (" + h.intensity + "/100, " + h.durationWeeks + " sem.)"
    : "sin datos";
}
export default function TrendDetailModal({
  r,
  p,
  cerrar,
}: {
  r: Resultado;
  p: PredictorParams;
  cerrar: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog ref={ref} aria-labelledby="titulo" onClose={cerrar}>
      <div className="fila">
        <span className="tipo">
          {temporada[p.season]} · {p.targetYear}
        </span>
        <button onClick={() => ref.current?.close()}>Cerrar ×</button>
      </div>
      <h2 id="titulo">
        {nombreVisible(r.tendencia.nombre)} · {d(r.finalScore)}
      </h2>
      <b>{lectura[r.label]}</b>
      <p>{r.rationale.join(" ")}</p>
      <div className="tabla" tabIndex={0}>
        <table>
          <caption>Cómo influye cada año en la puntuación</caption>
          <thead>
            <tr>
              {[
                "Años",
                "Objetivo",
                "Usado",
                "Índice",
                "Factor",
                "Peso final",
                "Aporte",
              ].map((v) => (
                <th key={v}>{v}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {r.trazas.map((l) => (
              <tr key={l.lagYears}>
                <td>{l.lagYears}</td>
                <td>{l.objetivo}</td>
                <td>{l.punto?.year ?? "—"}</td>
                <td>{l.punto?.intensity ?? "—"}</td>
                <td>{d(l.factor)}</td>
                <td>{d(l.peso * 100)} %</td>
                <td>{d(l.aporte)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        Si falta el año exacto, se busca primero el anterior y después el
        siguiente, con medio peso. Afinidad {temporada[r.tendencia.afinidad]}.
        Bono aplicado de {d(r.bono)} puntos. La duración media incluye los años
        con al menos 55 puntos.
      </p>
      <p>
        Persistencia de {d(100 * r.persistencia)} %. Se cuentan {r.anios} años
        con intensidad ≥ 55 y duración ≥ 8 semanas en tres décadas móviles. El
        mínimo para no reducir la proporción es de {p.minPersistenceYears} años.
      </p>
      <p>
        Máximo histórico en {describir(r.pico)}. Máximo de los últimos cinco
        años en {describir(r.reciente)}. Brevedad de {d(r.brevedad * 100)} %.
        Sensibilidad de {d(p.flashSensitivity * 100)} %.
      </p>
      <b>
        0,75 × {d(r.cyclicScore)} + 25 × {d(r.persistencia * 100)} % −{" "}
        {d(r.flashPenalty)} → {d(r.finalScore)}
      </b>
      <p>
        Disponibilidad de datos {r.confidence} por cobertura del{" "}
        {d(r.cobertura * 100)} %. Índice limitado a 0–100 y redondeado para su
        presentación. La categoría sin señal también incluye señales débiles. La
        simulación no estima probabilidades calibradas.
      </p>
      <details>
        <summary>Serie histórica · {temporada[p.season]}</summary>
        <table>
          <thead>
            <tr>
              <th>Año</th>
              <th>Intensidad</th>
              <th>Semanas</th>
            </tr>
          </thead>
          <tbody>
            {serie(r.tendencia, p).map((h) => (
              <tr key={h.year}>
                <td>{h.year}</td>
                <td>{h.intensity}</td>
                <td>{h.durationWeeks}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </dialog>
  );
}
