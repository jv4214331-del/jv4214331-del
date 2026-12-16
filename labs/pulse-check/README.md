# Pulse Check · Python

Auditoría estadística de una serie de sensores sin paquetes externos. Desde esta carpeta:

```sh
python pulse.py ../sample.json --interval 300 --window 9
python -m unittest
```

Para cada variable compara la lectura con la mediana de las nueve anteriores. Reporta una desviación si la distancia supera el mayor entre cuatro veces la MAD escalada por 1.4826 y un mínimo absoluto (0.25 pH, 0.2 mS/cm o 1.5 °C). El mínimo evita alertas por ruido cuando la mediana de las desviaciones absolutas es cero.

Un intervalo mayor a 1.5 veces el esperado reinicia las ventanas. No hay detección de desviaciones durante el calentamiento. Una deriva gradual puede pasar inadvertida. La entrada debe estar [ordenada](../README.md); el programa falla ante tiempos duplicados. La salida JSON incluye el total y la lista de eventos.
