# ClothesCycle

Explorador de recurrencia estacional en moda. Compara dos tendencias, modifica los pesos de sus antecedentes y examina qué observaciones explican el resultado. Funciona en el navegador con Next.js, React y TypeScript estricto. La exportación es estática.

**Alcance.** Se trata de una heurística paramétrica con datos sintéticos. Los índices expresan fuerza de señal. La etiqueta «Alta probabilidad de revival» es una categoría operativa sin calibración probabilística. El proyecto carece de entrenamiento, validación de mercado e ingesta en vivo.

## ¿Qué aprendimos?

En 180 casos simulados de 2024 a 2026, el modelo acertó 140 clasificaciones de presencia sostenida. Repetir la temporada equivalente anterior acertó 152. El modelo reconoció uno de los seis regresos tras una pausa. El [estudio y sus conclusiones](ESTUDIO_CONCLUSIONES.md) incluye la matriz de confusión, los casos de contraste, las fuentes y los límites de la prueba.

En la web, abre **Metodología** para ver el cálculo paso a paso. «Comprobar una tendencia» permite consultar las seis predicciones históricas de cualquiera de los 30 perfiles. Los ajustes interactivos del comparador no alteran ese experimento.

## Inicio rápido

Con Node.js 24 y npm, desde la raíz del proyecto:

```bash
npm ci
npm run dev
```

Abre [la aplicación local](http://localhost:3000). No hacen falta claves, servicios de terceros ni archivos de entorno. Elige Primavera / Verano u Otoño / Invierno y un año de 2026 a 2030. Los nombres de las tarjetas son selectores. «Ver cálculo» abre el detalle. El buscador y la categoría filtran el listado de forma independiente de la comparación. Los encabezados permiten invertir el orden. En pantallas estrechas la tabla se desplaza horizontalmente.

En PowerShell de Windows puedes usar `npm.cmd ci` y `npm.cmd run dev`. Para detener el servidor, pulsa Ctrl+C.

## Estructura del repositorio

```text
ClothesCycle/
├── .github/workflows/verificacion.yml
├── .env.example
├── .gitignore
├── ESTUDIO_CONCLUSIONES.md
├── LICENSE
├── README.md
├── eslint.config.mjs
├── next.config.mjs
├── package.json
├── package-lock.json
├── tsconfig.json
├── public/
│   ├── icon.svg
│   ├── icon-192.png
│   ├── icon-512.png
│   └── manifest.json
└── src/
    ├── app/
    │   ├── globals.css
    │   ├── tejidos.webp
    │   ├── layout.tsx
    │   ├── loading.tsx
    │   └── page.tsx
    ├── components/
    │   ├── ComparisonPanel.tsx
    │   ├── ControlsDrawer.tsx
    │   ├── Metodologia.tsx
    │   ├── TrendChart.tsx
    │   └── TrendDetailModal.tsx
    ├── data/seedTrends.ts
    ├── lib/
    │   ├── predictor.test.ts
    │   ├── predictor.ts
    │   ├── textos.ts
    │   ├── validacion.ts
    │   └── validacion.test.ts
    └── types/trends.ts
```

| Capa | Responsabilidad | Dependencias internas |
| --- | --- | --- |
| types | Contratos de entrada, trazas y salida | Ninguna |
| data | Generar series reproducibles desde 30 perfiles | types |
| lib | Seleccionar muestras, calcular índices y explicar la decisión | types |
| components | Representar resultados y emitir cambios | types, lib |
| app | Coordinar estado, orden, filtros y selección | Todas las anteriores |

El motor puro admite cualquier serie que cumpla el contrato. La semilla se inyecta desde la página. La tipografía se sirve localmente con Fontsource (DM Sans y Fraunces, licencia OFL). La imagen de tejidos es una ilustración fotográfica generada para la portada, sin valor como dato del estudio. Los gráficos interpolan suavemente las muestras mediante cúbicas monótonas. Se usa SVG propio porque cada curva tiene como máximo 37 puntos y se puede ofrecer una alternativa tabular sin otra dependencia.

## Construcción de los datos

Hay seis perfiles por categoría, 37 años de 1990 a 2026 inclusive y dos temporadas por año. Son 2.220 observaciones. Los nombres comerciales se conservan para facilitar la búsqueda. Cada perfil fija años de auge, afinidad, anchura y semanas típicas. Para un año $y$, se toma la mayor onda gaussiana $g(y)=\\max_j \\exp(-(y-a_j)^2/(2\\sigma^2))$ centrada en los años de auge $a_j$. La intensidad se redondea desde $(12+78g+\\varepsilon)q$, donde el término sinusoidal determinista tiene amplitud 5 y $q$ vale 1 con afinidad y 0,58 en caso contrario. Las semanas se redondean desde $d(0{,}25+0{,}75g)q$.

Los picos se eligieron para construir casos de contraste. La duración y la intensidad comparten una causa sintética. Sería circular interpretar el éxito de los ejemplos como evidencia predictiva externa.

Para sustituir la semilla, entrega una tendencia por nombre, con categoría, afinidad SS, FW o ALL y una observación única por año y temporada. Usa años enteros, intensidad finita entre 0 y 100 y semanas finitas no negativas. La función de selección descarta observaciones fuera de dominio. Los parámetros deben ser finitos, con desfases enteros positivos y mínimo de persistencia entero positivo.

## Modelo

Sea $T$ el año objetivo. Solo se emplea la temporada seleccionada de años estrictamente anteriores a $T$, también al dibujar. La simulación de 2026 reserva los datos de ese año. Para 2028–2030 se mantienen los huecos posteriores a 2026. La función $[x]_a^b=\\min(b,\\max(a,x))$ acota resultados.

### 1. Componente cíclica

Para cada desfase $l_i$ se busca $T-l_i$. El factor $f_i$ vale 1 para coincidencia exacta. Si falta, se prueba el año anterior y luego el siguiente, con factor 0,5. Si faltan ambos, vale 0. Se conservan el año solicitado, el elegido, la intensidad $I_i$ y la contribución. Los pesos iniciales son 35, 30, 20 y 15 para 15, 20, 25 y 30 años respectivamente.

$$
u_i=\\frac{w_i f_i}{\\sum_j w_j f_j},\\qquad C=\\left[\\sum_i u_i I_i+B\\right]_0^{100}
$$

El bono $B$ vale 5 puntos por defecto si la afinidad coincide o es ALL y 0 en otro caso. Si el denominador es cero, los aportes, el bono y $C$ valen cero. El código divide los pesos por el máximo antes de sumarlos para evitar desbordamientos. Ignora pesos negativos o inválidos. Con un único vecino disponible su peso normalizado alcanza el 100 %, pero su factor reduce la cobertura.

### 2. Persistencia

Se usan tres ventanas consecutivas de diez años ancladas en $T$, desde $T-30$ hasta $T-1$. Un año cuenta si alcanza intensidad 55 y dura al menos ocho semanas. Sean $A$ el número de ventanas con algún año válido, $N$ el número de años válidos distintos y $m$ el mínimo configurable, inicialmente 3.

$$
P=\\frac{A}{3}\\min(1,N/m)
$$

Un solo año válido aporta como máximo $1/9$ con la configuración inicial. Las ventanas vacías permanecen en el denominador. La duración media informativa usa todas las observaciones históricas con intensidad al menos 55, incluso las breves. Si no existen, el valor numérico es cero.

### 3. Penalización por picos breves

Se toma el máximo histórico y el máximo de los cinco años anteriores a $T$. En caso de empate prevalece el más reciente. Para cada máximo con intensidad al menos 55, su brevedad es $b=\\max(0,1-d/6)$ con duración $d$ en semanas. Los máximos ausentes o débiles aportan cero. Se usa la mayor brevedad $b_*$ y la sensibilidad $s$ entre 0 y 1, inicialmente 0,8.

$$
F=75s b_*(1-P/2),\\qquad S=[0{,}75C+25P-F]_0^{100}
$$

La penalización crece linealmente con la sensibilidad cuando hay brevedad. La persistencia puede atenuarla hasta la mitad. El coeficiente 75 y los umbrales son decisiones de diseño abiertas a análisis de sensibilidad.

### 4. Cobertura y decisión

La cobertura es el mínimo entre la fracción de años observados en los últimos 30 y $\\sum_i w_i f_i / \\sum_i w_i$ (cero sin pesos). La confianza es alta a partir de 0,8, media desde 0,5 hasta menos de 0,8 y baja por debajo. Mide disponibilidad de datos. Una serie completa puede ser poco informativa.

Las reglas se aplican en orden sobre valores sin redondear.

| Condición | Etiqueta |
| --- | --- |
| $F \\ge 20$ o $S < 35$ | Posible moda flash / descartada |
| $S \\ge 70$, al menos dos ventanas activas y confianza media o alta | Alta probabilidad de revival |
| Resto | Cíclica en observación |

En la interfaz estas etiquetas se leen como «Sin señal de regreso», «Señal fuerte de regreso» y «En observación», respectivamente. El descarte también puede corresponder a una señal débil o insuficiente. Conviene revisar la penalización y la cobertura antes de atribuirlo a una moda fugaz.

## Ejemplo reproducible para entrevista

En Primavera / Verano de 2026 los años consultados son 2011, 2006, 2001 y 1996. Ambos perfiles reciben cinco puntos de afinidad.

| Tendencia | Intensidades en ese orden | C | P | Semanas medias | F | S |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| cheetah print | 95, 86, 92, 90 | 95,95 | 1 | 14 | 0 | 96,9625 |
| zebra print | 89, 15, 8, 41 | 48,4 | 0 | 3 | 30 | 6,3 |

En el segundo caso, $F=75\\cdot0{,}8\\cdot(1-3/6)=30$. Al bajar la sensibilidad a cero, la puntuación sube a 36,3 y pasa a observación. Así se aísla el efecto del filtro manteniendo constantes los desfases. La interfaz muestra una cifra decimal.

**Coste.** Para $H$ observaciones y $L$ desfases por tendencia, la selección y ordenación cuestan $O(H\\log H)$ y el índice anual permite resolver los desfases en $O(L)$ esperado. El espacio auxiliar es $O(H+L)$. Ordenar $K$ tendencias añade $O(K\\log K)$.

**Cómo evaluarlo con datos reales.** Definir el evento de retorno antes de ajustar parámetros, por ejemplo tras dos temporadas homólogas bajo el umbral. Usar cortes temporales sucesivos y reservar un tramo final. Comparar con repetir el último año y con una media estacional. Medir precisión entre los diez primeros, sensibilidad al cambiar ventanas y tasas de falsos descartes por categoría. Separar ausencia de medición de ausencia de actividad sería prioritario, porque hoy ambas reducen la persistencia. Los desfases fijos también pueden pasar por alto ciclos de longitud variable.

## Pruebas y contribución

```bash
npm run lint
npm test
npm run test:watch
```

El primer comando ejecuta ESLint y TypeScript. Vitest comprueba las series, el determinismo, el caso comparativo, la sensibilidad a picos aislados, los límites, la sustitución, la ausencia de cobertura, el corte temporal y la media ponderada. La segunda suite comprueba el corte temporal, los casos publicados y los totales históricos. El modo de observación se detiene con Ctrl+C.

Para contribuir, crea una rama, describe el supuesto que cambia, añade un caso mínimo reproducible y ejecuta las comprobaciones y la compilación. Si modificas una fórmula, actualiza el ejemplo. Para cambios visuales, comprueba móvil, teclado, Escape y búsquedas sin resultados. El flujo de GitHub Actions repite las comprobaciones en cada envío o solicitud de cambios.

## PWA y despliegue

El manifiesto declara apertura independiente y un monograma de dos letras C en SVG y PNG de 192 y 512 píxeles. Al cambiar la marca, sustituye los tres archivos. La instalación depende del navegador y del contexto seguro. Esta versión básica carece de caché sin conexión y de trabajador de servicio.

```bash
npm run build
```

La carpeta generada es `out/`. Para publicar en Vercel desde la raíz, ejecuta `npx vercel@latest --prod`. Como alternativa, ejecuta `npx netlify-cli@latest deploy --dir=out --prod` tras compilar. El proveedor solicitará autenticación y selección o creación de proyecto. No se requiere servidor propio. La exportación presupone publicación en la raíz del dominio.

## Licencia

MIT. Consulta [LICENSE](LICENSE). El campo `private` de npm evita publicar accidentalmente el paquete en el registro y es compatible con un repositorio público.


## GitHub Pages

En un repositorio público llamado ClothesCycle, selecciona **Settings → Pages → Source → GitHub Actions**. Cada envío a la rama principal `main` verifica el proyecto y publica la exportación con el prefijo del repositorio. La dirección aparecerá en el entorno `github-pages`. El desarrollo local sigue usando la raíz.
