# ClothesCycle · ¿Cuándo podemos decir que una tendencia ha vuelto?

**Estudio de simulación con 30 tendencias y dos temporadas anuales, 1990–2026.**

## 1. Pregunta de partida

Una prenda puede llenar los escaparates durante tres semanas y desaparecer al mes siguiente. Otra puede tener menos visibilidad y sostenerse durante varias temporadas. Si solo comparo la altura de sus picos, es fácil confundir ambos casos.

La hipótesis de trabajo es que la repetición en décadas distintas, junto con la duración de los periodos de auge, podría ayudar a anticipar una presencia sostenida. A escala más amplia, una silueta recurrente puede formar parte de una macrotendencia. Un fenómeno viral de vida breve se aproxima a la idea de microtendencia. En este ejercicio solo podemos medir intensidad y duración. No observamos difusión social ni viralidad.

Me interesa distinguir dos preguntas. ¿Seguirá destacando una tendencia la próxima temporada equivalente? ¿Volverá después de haber perdido presencia? La primera incluye continuidad. La segunda exige una pausa.

## 2. Datos y método

La semilla contiene seis perfiles de cada categoría (estampados, cortes, tejidos, calzado y accesorios). Para cada perfil hay 37 años y dos observaciones por año, una de Primavera / Verano y otra de Otoño / Invierno. Las 2.220 observaciones se generan de forma determinista a partir de años de auge, anchuras, afinidades y duraciones elegidas manualmente. El [generador](src/data/seedTrends.ts) y la [formulación completa](README.md#modelo) permiten revisar esos supuestos.

Los archivos históricos inspiran la pregunta de investigación. Los años concretos, las intensidades y las semanas de cada perfil son escenarios construidos. No se extrajeron de esos archivos ni de una API comercial.

### De las observaciones a la puntuación

Para estimar el año $T$ solo utilizo la temporada elegida antes de $T$.

1. **Componente cíclica $C$.** Consulto 15, 20, 25 y 30 años atrás, con pesos iniciales de 35, 30, 20 y 15. Si falta un año, pruebo primero el anterior y después el siguiente, con medio peso. Normalizo los pesos disponibles y sumo cinco puntos por afinidad. Acoto el resultado a 100. Sin peso disponible, $C=0$.
2. **Persistencia $P$.** Una temporada destaca cuando llega a 55 puntos y dura al menos ocho semanas. En los 30 años previos cuento cuántos bloques consecutivos de diez años incluyen algún caso así ($A$) y cuántos años distintos cumplen la condición ($N$). Uso $P=(A/3)\\min(1,N/3)$.
3. **Penalización $F$.** Examino el máximo histórico y el de los últimos cinco años. A cada máximo de al menos 55 puntos le asigno brevedad $b=\\max(0,1-d/6)$, con $d$ en semanas. Si no alcanza el umbral, su brevedad vale cero. Tomo la mayor de las dos y calculo $F=75\\cdot0{,}8\\cdot b_{max}(1-P/2)$.

$$
S=\\min(100,\\max(0,0{,}75C+25P-F))
$$

Con $F\\ge20$ o $S<35$ se descarta la señal. Para una señal fuerte hacen falta 70 puntos, al menos dos bloques activos y cobertura media o alta. El resto queda en observación. En la prueba histórica todos los casos tienen cobertura completa.

**Ejemplo.** Para la cebra en Primavera / Verano de 2026, las cuatro intensidades son 89, 15, 8 y 41. Su media ponderada es 43,4. Con el bono obtenemos 48,4. Ningún año cumple el requisito de duración, por lo que $P=0$. El máximo de tres semanas da $b=0{,}5$ y una penalización de 30. El resultado es $0{,}75\\times48{,}4-30=6{,}3$. Sin penalización habría obtenido 36,3. Cambia la etiqueta de descarte a observación, aunque ninguna de las dos se considera una señal fuerte.

## 3. Comprobación histórica

El [procedimiento](src/lib/validacion.ts) recorre 2024, 2025 y 2026. Para cada uno de los 30 perfiles y las dos temporadas, reserva el dato objetivo y excluye todos los años posteriores. Al avanzar un año incorpora el dato que ya habría estado disponible. Los parámetros iniciales permanecen fijos.

- **Predicción positiva.** El modelo emite una señal fuerte. Las otras dos etiquetas cuentan como negativas.
- **Presencia sostenida observada en la simulación.** El dato reservado alcanza los dos umbrales de 55 puntos y ocho semanas.
- **Regreso.** Hay presencia sostenida en el año objetivo, ausencia de esa condición el año anterior y al menos un antecedente de presencia sostenida más antiguo en la misma temporada.
- **Referencia.** Se repite la condición de presencia del año anterior en la misma temporada. Si falta el objetivo o su referencia se excluye el par. En esta semilla no falta ninguno.

### Resultados por año

| Año | Casos | Aciertos del modelo | Aciertos de la referencia | Regresos detectados / existentes |
| --- | ---: | ---: | ---: | ---: |
| 2024 | 60 | 41 | 45 | 1 / 6 |
| 2025 | 60 | 51 | 55 | Sin regresos |
| 2026 | 60 | 48 | 52 | Sin regresos |
| Total | 180 | 140 | 152 | 1 / 6 |

### Matriz de confusión de presencia sostenida

| Predicción | Presencia | Ausencia | Total |
| --- | ---: | ---: | ---: |
| Señal fuerte | 24 | 19 | 43 |
| Observación o descarte | 21 | 116 | 137 |
| Total | 45 | 135 | 180 |

La exactitud fue del **77,8 %** (140/180), frente al **84,4 %** (152/180) de la referencia. Como hay 135 ausencias, responder siempre que no habría presencia ya acertaría el 75 %. De las 43 señales fuertes, 24 se confirmaron (precisión del 55,8 %). De las 45 presencias, el modelo detectó 24 (sensibilidad del 53,3 %).

### Qué ocurre al mirar casos individuales

| Caso | Predicción sobre 100 | Intensidad reservada | Semanas | Interpretación |
| --- | ---: | ---: | ---: | --- |
| Borreguito, Otoño / Invierno 2024 | 72,4 | 73 | 15 | Regreso detectado |
| Guepardo, Primavera / Verano 2024 | 59,65 | 94 | 16 | Presencia que el modelo dejó en observación |
| Guepardo, Primavera / Verano 2025 | 84,1 | 69 | 13 | Continuidad detectada |
| Cebra, Primavera / Verano 2025 | 0,0 | 93 | 3 | Pico breve descartado |
| Guepardo, Primavera / Verano 2026 | 97,0 | 41 | 9 | Falso positivo |

El borreguito pasó de 53 puntos en 2023 a 73 en 2024. En 2023 ya duraba once semanas, pero le faltaban dos puntos de intensidad. Ese pequeño margen cambia la clasificación y muestra cuánto depende el concepto de regreso del umbral elegido.

La cebra alcanzó en 2025 una intensidad mayor que el guepardo, pero se mantuvo diez semanas menos. Descartarla como presencia sostenida fue coherente con la definición del estudio. Sería incorrecto afirmar que estuvo ausente. Por su parte, la señal fuerte del guepardo en 2026 muestra que un historial recurrente puede seguir pesando cuando el auge ya ha pasado.

## 4. Limitaciones y siguiente experimento

El corte temporal evita que el predictor consulte filas futuras. Sin embargo, las ondas se construyeron usando centros de auge de toda la serie. Incluso los valores anteriores a un máximo pueden depender de ese máximo futuro a través del generador. La simulación favorece la continuidad entre años vecinos y comparte supuestos con el predictor. Por tanto, esta prueba comprueba el comportamiento interno del algoritmo y no establece su capacidad de generalización.

También hay dependencia entre temporadas y años de una misma prenda. Los seis regresos se concentran en 2024. La evidencia es insuficiente para estimar una tasa estable de detección de regresos. Tampoco se ha aislado cuánto aporta el filtro breve al conjunto de aciertos.

Para ampliar el estudio recogería recuentos por colección, con una taxonomía común, fechas y procedencia. Normalizaría por el total de looks observados en cada temporada y usaría una fuente semanal independiente para medir duración. Distinguiría un archivo incompleto de una ausencia efectiva. Antes de abrir el tramo final fijaría los umbrales en un periodo anterior y compararía el modelo con y sin penalización, con la referencia anual y con una media móvil. Informaría por separado de regresos y continuidades.

## 5. Conclusión

La duración aporta contexto a la intensidad. En el caso de la cebra explica por qué un pico visible puede quedarse en un episodio breve. La conclusión cuantitativa es más limitada. Con esta semilla, repetir el año anterior obtiene doce aciertos más y ClothesCycle solo identifica uno de seis regresos. El resultado invita a revisar la elección de desfases y a evaluar el método con observaciones independientes antes de usarlo para anticipar una temporada real.

## Referencias conceptuales

- [Museum at FIT, RetroSpective](https://www.fitnyc.edu/museum/exhibitions/retrospective.php). Reaparición e interpretación de siluetas históricas.
- [Northwestern University, Bell-bottoms today, miniskirts tomorrow](https://news.northwestern.edu/stories/2026/03/bell-bottoms-today-miniskirts-tomorrow-math-reveals-fashions-20-year-cycle). Investigación sobre ciclos aproximados de veinte años en medidas del vestir. No determina los pesos de ClothesCycle.
- [Vogue Runway, archivo de colecciones](https://www.vogue.com/article/vogue-runway-fashion-shows-welcome). Ejemplo de archivo para contrastar temporadas.
- [Vogue, Did micro-trends kill the trend cycle?](https://www.vogue.com/article/did-micro-trends-kill-the-trend-cycle). Contexto editorial sobre la velocidad de las microtendencias.

## Reproducción

Desde la raíz, ejecuta `npm ci` y `npm test`. La [suite histórica](src/lib/validacion.test.ts) vuelve a calcular los resultados y comprueba los recuentos. Con `npm run dev`, abre «Metodología» para explorar todos los casos. En PowerShell se puede sustituir `npm` por `npm.cmd`.

