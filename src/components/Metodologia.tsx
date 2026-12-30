import { useState } from "react";
import { tendencias } from "../data/seedTrends";
import { decimal } from "../lib/predictor";
import { validar, resumen, describirCaso } from "../lib/validacion";
import { lectura, nombreVisible, temporada } from "../lib/textos";

// La comprobación conserva los parámetros iniciales para poder reproducir el estudio.
const casos = validar(tendencias);
const balance = resumen(casos);
const muestra = casos.filter(
  (c) =>
    (c.season === "SS" &&
      ["cheetah print", "zebra print"].includes(c.nombre)) ||
    (c.season === "FW" && c.nombre === "shearling" && c.year === 2024),
);
export default function Metodologia() {
  const [filtro, elegir] = useState("");
  const filas = filtro ? casos.filter((c) => c.nombre === filtro) : muestra;
  return (
    <section id="metodo">
      <h2>Metodología, cálculos y fuentes</h2>
      <div className="lectura">
        <h3>¿De dónde salen los datos?</h3>
        <p>
          Partimos de una selección manual de 30 tendencias. Para cada una
          marcamos años de auge, afinidad con una temporada y duración típica.
          Con esos supuestos generamos 2.220 observaciones entre 1990 y 2026. La
          intensidad es un índice de 0 a 100. Las semanas también son simuladas.
        </p>
        <p>
          Los archivos de moda documentan que ciertas siluetas vuelven a
          aparecer. Los usamos como contexto para formular la hipótesis. Las
          cifras de esta web no proceden de recuentos de pasarela, ventas ni de
          una API en tiempo real.
        </p>
        <h3>Cómo se calcula la puntuación</h3>
        <p>
          Tomamos el estampado de cebra en Primavera / Verano de 2026 con los
          ajustes iniciales. Solo miramos temporadas equivalentes anteriores a
          2026.
        </p>
      </div>
      <div className="pasos">
        <div>
          <h4>Señal cíclica · C</h4>
          <p>
            Miramos 15, 20, 25 y 30 años atrás. Las intensidades de 2011, 2006,
            2001 y 1996 pesan un 35 %, 30 %, 20 % y 15 %. La afinidad suma 5
            puntos.
          </p>
          <b>89 × 0,35 + 15 × 0,30 + 8 × 0,20 + 41 × 0,15 + 5 = 48,4</b>
        </div>
        <div>
          <h4>Persistencia · P</h4>
          <p>
            Contamos las décadas con algún año de al menos 55 puntos y 8
            semanas. Si hay menos de tres años válidos, multiplicamos la
            proporción por el número de años válidos dividido entre tres.
          </p>
          <b>0 de 3 décadas activas · P = 0</b>
        </div>
        <div>
          <h4>Picos breves · F</h4>
          <p>
            Comparamos el máximo histórico con el de los últimos cinco años. Si
            alcanzan 55 puntos, penalizamos el más breve cuando dura menos de
            seis semanas. La cebra dura tres y la sensibilidad es del 80 %.
          </p>
          <b>75 × 0,8 × (1 − 3/6) × (1 − P/2) = 30</b>
        </div>
      </div>
      <div className="formula">
        <h4>Puntuación = 0,75 × C + 25 × P − F</h4>
        <p>
          0,75 × 48,4 + 25 × 0 − 30 = <b>6,3 puntos de 100</b>
        </p>
      </div>
      <div className="lectura">
        <p>
          Limitamos el resultado al intervalo de 0 a 100. Una puntuación de 70
          no equivale a un 70 % de probabilidad.
        </p>
        <details>
          <summary>Cómo se asignan las etiquetas y la cobertura</summary>
          <p>
            Con 20 puntos o más de penalización o menos de 35 puntos finales, la
            señal se descarta. Para una señal fuerte hacen falta 70 puntos, dos
            décadas activas y al menos el 50 % de cobertura. El resto queda en
            observación.
          </p>
          <p>
            Si falta un año, buscamos el anterior y después el siguiente, con
            medio peso. La cobertura es el menor valor entre la proporción de
            peso recuperado y la de años disponibles en las tres décadas. Es
            alta desde el 80 %, media desde el 50 % y baja por debajo. Si todos
            los pesos se anulan, tanto la cobertura como C valen cero.
          </p>
        </details>
        <h3>¿Qué pasó de 2024 a 2026?</h3>
        <p>
          Ocultamos cada año y los posteriores, calculamos la señal y después
          abrimos el dato reservado. Una señal fuerte predice presencia
          sostenida, que exige al menos 55 puntos y 8 semanas. Las otras dos
          etiquetas cuentan como predicción negativa.
        </p>
        <p>
          Para hablar de regreso pedimos algo más. La tendencia ya había
          destacado, dejó de cumplir ambos requisitos a la vez en la temporada
          equivalente anterior y vuelve a cumplirlos en el año evaluado.
        </p>
      </div>
      <div className="balance">
        <div>
          <strong>
            {balance.aciertos} / {balance.total}
          </strong>{" "}
          Aciertos del modelo
        </div>
        <div>
          <strong>
            {balance.base} / {balance.total}
          </strong>{" "}
          Aciertos al repetir el año anterior
        </div>
        <div>
          <strong>
            {balance.detectados} / {balance.regresos}
          </strong>{" "}
          Regresos detectados
        </div>
      </div>
      <div className="fila casos">
        <label htmlFor="caso">Comprobar una tendencia</label>
        <select
          id="caso"
          value={filtro}
          onChange={(e) => elegir(e.target.value)}
        >
          <option value="">Casos destacados</option>
          {tendencias.map((t) => (
            <option key={t.nombre} value={t.nombre}>
              {nombreVisible(t.nombre)}
            </option>
          ))}
        </select>
      </div>
      <div
        className="tabla"
        role="region"
        aria-label="Validación por temporada"
        tabIndex={0}
      >
        <table>
          <thead>
            <tr>
              {[
                "Temporada",
                "Tendencia",
                "Predicción",
                "Dato reservado",
                "Resultado simulado",
                "Acierto",
              ].map((k) => (
                <th key={k}>{k}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filas.map((c) => (
              <tr key={c.nombre + c.year + c.season}>
                <td>
                  {c.year}
                  <small>{temporada[c.season]}</small>
                </td>
                <td>{nombreVisible(c.nombre)}</td>
                <td>
                  {decimal(c.puntuacion)}
                  <small>{lectura[c.etiqueta]}</small>
                </td>
                <td>
                  {c.observado.intensity} pts. · {c.observado.durationWeeks}{" "}
                  sem.
                </td>
                <td>{describirCaso(c)}</td>
                <td>{c.positivo === c.real ? "Sí" : "No"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="lectura">
        <p>
          La comprobación usa los ajustes iniciales en ambos periodos del año.
          El selector de la tabla permite revisar las 180 predicciones.
        </p>
        <h3>Lo que aprendimos</h3>
        <p>
          El borreguito sí regresó en Otoño / Invierno de 2024. En Primavera /
          Verano de 2025 el guepardo mantuvo su presencia durante 13 semanas,
          mientras que la cebra llegó a 93 puntos pero solo duró tres semanas.
          Un pico intenso puede ser fugaz.
        </p>
        <p>
          En 2026 el modelo dio al guepardo 97 puntos y la serie solo registró
          41 de intensidad. Ese falso positivo ayuda a entender el límite del
          método. En este conjunto, repetir el año anterior acertó más veces.
          Harían falta series independientes para saber si el filtro funciona
          fuera de la simulación.
        </p>
        <h3>Fuentes para entender los ciclos</h3>
        <ul>
          <li>
            <a href="https://www.fitnyc.edu/museum/exhibitions/retrospective.php">
              Museo del FIT · RetroSpective
            </a>{" "}
            documenta cómo se reinterpretan siluetas del pasado.
          </li>
          <li>
            <a href="https://news.northwestern.edu/stories/2026/03/bell-bottoms-today-miniskirts-tomorrow-math-reveals-fashions-20-year-cycle">
              Universidad Northwestern · Ciclos de unos veinte años
            </a>{" "}
            explica un análisis de imágenes históricas. Los cuatro plazos de
            ClothesCycle son una hipótesis propia.
          </li>
          <li>
            <a href="https://www.vogue.com/article/vogue-runway-fashion-shows-welcome">
              Vogue Runway · Archivo de pasarelas
            </a>{" "}
            permite contrastar colecciones de distintas temporadas.
          </li>
          <li>
            <a href="https://www.vogue.com/article/did-micro-trends-kill-the-trend-cycle">
              Vogue · Microtendencias y ciclos de moda
            </a>{" "}
            aborda la rapidez de los fenómenos virales. Los cortes de seis y
            ocho semanas son decisiones del modelo.
          </li>
        </ul>
      </div>
    </section>
  );
}
