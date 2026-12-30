"use client";
import Metodologia from "../components/Metodologia";
import { temporada, nombreVisible, lectura } from "../lib/textos";
import { useState } from "react";
import { categorias, type Resultado } from "../types/trends";
import { tendencias } from "../data/seedTrends";
import { predecir, inicial, decimal } from "../lib/predictor";
import ComparisonPanel from "../components/ComparisonPanel";
import ControlsDrawer from "../components/ControlsDrawer";
import TrendDetailModal from "../components/TrendDetailModal";

const columnas = {
  nombre: "Tendencia",
  finalScore: "Puntuación",
  cyclicScore: "Señal cíclica",
  flashPenalty: "Penalización",
};
type Orden = keyof typeof columnas;
const limpiar = (n: string) =>
  n
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
export default function Inicio() {
  const [p, actualizar] = useState(inicial);
  const [texto, buscar] = useState("");
  const [categoria, filtrar] = useState("");
  const [orden, ordenar] = useState<Orden>("finalScore");
  const [ascendente, invertir] = useState(false);
  const [detalle, abrir] = useState<Resultado | null>(null);
  const [seleccion, cambiar] = useState(["cheetah print", "zebra print"]);
  const [ajustes, mostrar] = useState(false);
  const resultados = tendencias.map((t) => predecir(t, p));
  const lista = resultados
    .filter(
      ({ tendencia: t }) =>
        (!categoria || categoria === t.categoria) &&
        limpiar(t.nombre + " " + nombreVisible(t.nombre)).includes(
          limpiar(texto),
        ),
    )
    .sort(
      (a, b) =>
        (ascendente ? 1 : -1) *
        (orden === "nombre"
          ? nombreVisible(a.tendencia.nombre).localeCompare(
              nombreVisible(b.tendencia.nombre),
              "es",
            )
          : a[orden] - b[orden]),
    );
  return (
    <>
      <header id="inicio">
        <div className="barra">
          <a className="marca" href="#inicio">
            Clothes<em>Cycle</em>
          </a>
          <nav aria-label="Secciones">
            <a href="#comparar">Comparar</a>
            <a href="#catalogo">Catálogo</a>
            <a href="#metodo">Metodología</a>
          </nav>
        </div>
      </header>
      <main>
        <section className="portada">
          <div>
            <h1>
              ¿Qué vuelve <em>a llevarse?</em>
            </h1>
            <p>
              Explora cómo van y vienen 30 tendencias de moda a partir de datos
              simulados de 1990 a 2026.
            </p>
          </div>
          <div
            className="foto"
            role="img"
            aria-label="Tejidos con estampados de guepardo y cebra separados por una cinta de satén rosa"
          />
        </section>
        <section id="comparar">
          <div className="fila mandos">
            <h2>Compara tendencias</h2>
            <div className="grupo">
              <select
                aria-label="Temporada"
                value={p.season}
                onChange={(e) =>
                  actualizar({
                    ...p,
                    season: e.target.value === "SS" ? "SS" : "FW",
                  })
                }
              >
                {(["SS", "FW"] as const).map((s) => (
                  <option key={s} value={s}>
                    {temporada[s]}
                  </option>
                ))}
              </select>
              <select
                aria-label="Año objetivo"
                value={p.targetYear}
                onChange={(e) =>
                  actualizar({ ...p, targetYear: Number(e.target.value) })
                }
              >
                {[2026, 2027, 2028, 2029, 2030].map((a) => (
                  <option key={a}>{a}</option>
                ))}
              </select>
              <button
                className="config"
                aria-expanded={ajustes}
                aria-controls="ajustes"
                onClick={() => mostrar(!ajustes)}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 20 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  aria-hidden="true"
                >
                  <path d="M1 6h4m4 0h10M1 14h10m4 0h4" />
                  <circle cx="7" cy="6" r="2" />
                  <circle cx="13" cy="14" r="2" />
                </svg>
                {ajustes ? "Ocultar ajustes" : "Ajustar cálculo"}
              </button>
            </div>
          </div>
          <div id="ajustes" hidden={!ajustes}>
            <ControlsDrawer p={p} actualizar={actualizar} />
          </div>
          <ComparisonPanel
            {...{ resultados, seleccion, cambiar, abrir }}
            parametros={p}
          />
        </section>
        <section id="catalogo">
          <div className="fila filtros">
            <h2>
              Catálogo <sup aria-live="polite">{lista.length} / 30</sup>
            </h2>
            <div className="grupo">
              <input
                type="search"
                aria-label="Buscar por nombre"
                placeholder="Buscar tendencia…"
                value={texto}
                onChange={(e) => buscar(e.target.value)}
              />
              <select
                aria-label="Categoría"
                value={categoria}
                onChange={(e) => filtrar(e.target.value)}
              >
                <option value="">Todas las categorías</option>
                {categorias.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>
          <div
            className="tabla"
            role="region"
            aria-label="Clasificación desplazable"
            tabIndex={0}
          >
            <table>
              <thead>
                <tr>
                  {(Object.keys(columnas) as Orden[]).map((k) => (
                    <th
                      key={k}
                      aria-sort={
                        orden !== k
                          ? "none"
                          : ascendente
                            ? "ascending"
                            : "descending"
                      }
                    >
                      <button
                        onClick={() => {
                          invertir(orden === k ? !ascendente : k === "nombre");
                          ordenar(k);
                        }}
                      >
                        {columnas[k]}{" "}
                        {orden === k ? (ascendente ? "↑" : "↓") : "⇅"}
                      </button>
                    </th>
                  ))}
                  <th>Cobertura</th>
                  <th>Clasificación</th>
                </tr>
              </thead>
              <tbody>
                {lista.map((r) => (
                  <tr key={r.tendencia.nombre}>
                    <td>
                      <button className="enlace" onClick={() => abrir(r)}>
                        {nombreVisible(r.tendencia.nombre)} ›
                      </button>
                      <small>{r.tendencia.categoria}</small>
                    </td>
                    <td>
                      <b>{decimal(r.finalScore)}</b>
                      <meter
                        min={0}
                        max={100}
                        value={r.finalScore}
                        aria-label="Puntuación sobre 100"
                      />
                    </td>
                    <td>{decimal(r.cyclicScore)}</td>
                    <td>{decimal(r.flashPenalty)}</td>
                    <td>{r.confidence}</td>
                    <td>{lectura[r.label]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!lista.length && (
            <p role="status">
              No hay coincidencias.{" "}
              <button
                onClick={() => {
                  buscar("");
                  filtrar("");
                }}
              >
                Limpiar filtros
              </button>
            </p>
          )}
        </section>
        <Metodologia />
        <footer className="fila">
          <span>ClothesCycle · Estudio con datos simulados</span>
          <a href="#inicio">Volver arriba ↑</a>
        </footer>
      </main>
      {detalle && (
        <TrendDetailModal r={detalle} p={p} cerrar={() => abrir(null)} />
      )}
    </>
  );
}
