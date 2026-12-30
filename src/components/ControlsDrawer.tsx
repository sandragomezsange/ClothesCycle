import type { PredictorParams } from "../types/trends";
import { inicial } from "../lib/predictor";
export default function ControlsDrawer({
  p,
  actualizar,
}: {
  p: PredictorParams;
  actualizar: (p: PredictorParams) => void;
}) {
  function control(
    nombre: string,
    valor: number,
    min: number,
    max: number,
    cambiar: (n: number) => void,
  ) {
    return (
      <label key={nombre}>
        {nombre} <output>{valor}</output>
        <input
          type="range"
          min={min}
          max={max}
          value={valor}
          onChange={(e) => cambiar(e.target.valueAsNumber)}
        />
      </label>
    );
  }
  return (
    <div className="ajustes">
      {p.lags.map((l, i) =>
        control(
          "Peso de hace " + l.lagYears + " años",
          l.weight,
          0,
          100,
          (weight) =>
            actualizar({
              ...p,
              lags: p.lags.map((a, j) => (i === j ? { ...a, weight } : a)),
            }),
        ),
      )}
      {control(
        "Freno a los picos breves (%)",
        Math.round(p.flashSensitivity * 100),
        0,
        100,
        (n) => actualizar({ ...p, flashSensitivity: n / 100 }),
      )}
      {control(
        "Puntos extra por temporada",
        p.seasonMatchBonus,
        0,
        15,
        (seasonMatchBonus) => actualizar({ ...p, seasonMatchBonus }),
      )}
      {control(
        "Mínimo de años destacados",
        p.minPersistenceYears,
        1,
        15,
        (minPersistenceYears) => actualizar({ ...p, minPersistenceYears }),
      )}
      <button
        onClick={() =>
          actualizar({ ...inicial, targetYear: p.targetYear, season: p.season })
        }
      >
        Restablecer valores por defecto
      </button>
      <p>
        Los pesos se normalizan entre los años disponibles. Si todos valen cero,
        se anula la componente cíclica.
      </p>
    </div>
  );
}
