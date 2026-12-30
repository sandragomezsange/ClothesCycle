import type { HistoryPoint } from "../types/trends";
export default function TrendChart({
  datos,
  nombre,
  id,
}: {
  datos: HistoryPoint[];
  nombre: string;
  id: string;
}) {
  if (!datos.length) return <p>Sin observaciones.</p>;
  const fin = datos[datos.length - 1].year,
    inicio = datos[0].year;
  const x = (a: number) => 35 + (425 * (a - inicio)) / (fin - inicio || 1);
  const y = (v: number) => 114 - v;
  // Interpolación cúbica monótona. Una tangente nula en cada cambio
  // de sentido evita dibujar máximos que no existen en la serie.
  const pendientes = datos
    .slice(1)
    .map(
      (h, i) => (h.intensity - datos[i].intensity) / (h.year - datos[i].year),
    );
  const tangentes = datos.map((_, i) => {
    const a = pendientes[i - 1] ?? 0,
      b = pendientes[i] ?? 0;
    return a * b > 0 ? (2 * a * b) / (a + b) : 0;
  });
  const curva = datos
    .map((h, i) => {
      const previo = datos[i - 1];
      if (!previo) return "M" + x(h.year) + " " + y(h.intensity);
      const paso = (h.year - previo.year) / 3;
      return (
        "C" +
        [
          x(previo.year + paso),
          y(previo.intensity + paso * tangentes[i - 1]),
          x(h.year - paso),
          y(h.intensity - paso * tangentes[i]),
          x(h.year),
          y(h.intensity),
        ].join(" ")
      );
    })
    .join(" ");
  return (
    <figure>
      <figcaption>Intensidad histórica · de 0 a 100</figcaption>
      <svg
        viewBox="0 0 480 148"
        role="img"
        aria-label={
          nombre +
          " de " +
          inicio +
          " a " +
          fin +
          ". Máximo de " +
          Math.max(...datos.map((h) => h.intensity)) +
          " puntos. Serie completa en el detalle."
        }
      >
        <defs>
          <linearGradient id={id} x2="0" y2="1">
            <stop stopColor="currentColor" stopOpacity=".25" />
            <stop offset="1" stopColor="currentColor" stopOpacity=".02" />
          </linearGradient>
        </defs>
        {[0, 50, 100].map((v) => (
          <g key={v}>
            <text x="0" y={y(v) + 4}>
              {v}
            </text>
            <path
              d={"M35 " + y(v) + "H460"}
              stroke="#e1d9cf"
              strokeDasharray={v ? "3 5" : "none"}
            />
          </g>
        ))}
        {[inicio, 2000, 2010, 2020, fin].map((a) => (
          <text key={a} x={x(a)} y="140" textAnchor="middle">
            {a}
          </text>
        ))}
        <path d={curva + "L460 114H35Z"} fill={"url(#" + id + ")"} />
        <path
          d={curva}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        {datos.map((h) => (
          <circle
            key={h.year}
            cx={x(h.year)}
            cy={y(h.intensity)}
            r="6"
            fill="transparent"
          >
            <title>
              {h.year +
                " · " +
                h.intensity +
                " puntos · " +
                h.durationWeeks +
                " semanas"}
            </title>
          </circle>
        ))}
      </svg>
    </figure>
  );
}
