import { categorias, type Tendencia, type HistoryPoint } from "../types/trends";

// Nombre, afinidad, años de referencia, duración típica y anchura de cada onda.
// Son escenarios construidos para explorar el modelo, sin mediciones comerciales.
type Perfil = [string, Tendencia["afinidad"], number[], number, number];
const perfiles: Perfil[] = [
  ["cheetah print", "ALL", [1996, 2001, 2006, 2011, 2018, 2024], 16, 1.45],
  ["zebra print", "SS", [1997, 2003, 2011, 2019, 2025], 3, 0.65],
  ["cuadros tartán", "FW", [1994, 2000, 2007, 2013, 2020], 15, 2],
  ["lunares", "SS", [1991, 1999, 2006, 2012, 2019, 2025], 14, 1.7],
  ["rayas marineras", "SS", [1995, 2002, 2009, 2016, 2023], 19, 2],
  ["flores retro", "ALL", [1993, 2001, 2008, 2015, 2022], 12, 1.6],
  ["low-rise denim", "SS", [1999, 2004, 2007, 2022], 13, 1.8],
  ["peplum", "ALL", [1990, 2001, 2012, 2024], 9, 1.3],
  ["cargo pants", "ALL", [1998, 2003, 2010, 2023], 15, 1.9],
  ["pantalón de campana", "ALL", [1996, 2002, 2015, 2021], 16, 2],
  ["blazer extragrande", "FW", [1991, 2009, 2019, 2024], 18, 2],
  ["falda globo", "SS", [1990, 2006, 2024], 5, 0.9],
  ["shearling", "FW", [1995, 2001, 2010, 2017, 2025], 17, 1.7],
  ["encaje boho", "SS", [1994, 2005, 2011, 2015, 2025], 12, 1.45],
  ["terciopelo", "FW", [1996, 2005, 2016, 2023], 14, 1.6],
  ["lino lavado", "SS", [1993, 2002, 2011, 2018, 2024], 20, 2.4],
  ["satén", "ALL", [1997, 2004, 2013, 2020], 13, 1.8],
  ["pana", "FW", [1994, 2000, 2012, 2019], 15, 2],
  ["bailarinas", "ALL", [1992, 2006, 2011, 2024], 16, 1.8],
  ["botas moteras", "FW", [1993, 2002, 2010, 2023], 14, 1.7],
  ["sandalias de plataforma", "SS", [1997, 2001, 2013, 2022], 12, 1.5],
  ["mocasines", "ALL", [1995, 2006, 2014, 2021], 18, 2.1],
  ["zuecos", "SS", [1994, 2000, 2010, 2021], 10, 1.3],
  ["zapatillas de suela gruesa", "ALL", [1998, 2002, 2018], 11, 1.6],
  ["pillbox hat", "FW", [1991, 2011, 2025], 4, 0.8],
  ["bolso baguette", "ALL", [1999, 2003, 2019, 2023], 13, 1.5],
  ["cinturón ancho", "ALL", [1992, 2006, 2010, 2025], 10, 1.6],
  ["gafas diminutas", "SS", [1998, 2018, 2022], 4, 0.75],
  ["pañuelo de seda", "SS", [1995, 2001, 2011, 2020], 13, 1.6],
  ["boina", "FW", [1993, 2007, 2017, 2024], 11, 1.3],
];
export const tendencias: Tendencia[] = perfiles.map(
  ([nombre, afinidad, picos, semanas, ancho], i) => {
    const historial: HistoryPoint[] = [];
    for (let year = 1990; year <= 2026; year++) {
      for (const season of ["SS", "FW"] as const) {
        const onda = Math.max(
          ...picos.map((p) => Math.exp(-0.5 * ((year - p) / ancho) ** 2)),
        );
        const ajuste = afinidad === "ALL" || afinidad === season ? 1 : 0.58;
        const ruido =
          5 * Math.sin(year * 4.3 + i * 8 + (season === "SS" ? 0 : 2));
        const intensity = Math.round((12 + 78 * onda + ruido) * ajuste);
        const durationWeeks = Math.round(
          semanas * (0.25 + 0.75 * onda) * ajuste,
        );
        historial.push({ year, season, intensity, durationWeeks });
      }
    }
    return {
      nombre,
      afinidad,
      categoria: categorias[Math.floor(i / 6)],
      historial,
    };
  },
);
