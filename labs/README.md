# Greenhouse Labs · Telemetría sin conexión

¿Qué muestra un tablero cuando falla la conexión del invernadero? Tres prototipos independientes para guardar lecturas, revisar su calidad y ver las pausas sin rellenarlas con valores inventados. Todo funciona en local, sin claves ni sensores.

| Proyecto | Entrada | Salida |
|---|---|---|
| [Edge Vault](edge-vault/) | Lotes JSON | Historial SQLite y exportación ordenada |
| [Pulse Check](pulse-check/) | Historial cronológico | Eventos de discontinuidad y desviación en JSON |
| [Canopy View](canopy-view/) | Historial o demo incluida | Gráfica interactiva con selector temporal |

## Recorrido reproducible

Desde la carpeta labs, con Node.js 24 y Python 3.12, usa una base nueva:

```sh
node edge-vault/vault.mjs import demo.db sample.json
node edge-vault/vault.mjs import demo.db sample.json
node edge-vault/vault.mjs export demo.db > readings.json
python pulse-check/pulse.py readings.json
```

La primera carga agrega 68 registros. La segunda reconoce 68 duplicados. El análisis identifica una pausa de 1500 segundos y un pH de 8.50 frente a una mediana de 6.09. Abre [index.html](canopy-view/index.html) en tu navegador local y selecciona readings.json. No necesitas servidor.

## Datos

[sample.json](sample.json) contiene datos **simulados**, no mediciones de Hidroponia Pro. Una estación por archivo, cada cinco minutos. Cada objeto incluye:

- time: segundos Unix UTC enteros no negativos, sin repetir y en orden para el análisis.
- ph: número entre 0 y 14.
- ec: conductividad en mS/cm, no negativa.
- temp: temperatura del agua en °C.

Los umbrales son ilustrativos: no son instrucciones para controlar equipos ni diagnosticar cultivos.

## Pruebas sin dependencias externas

```sh
node --test edge-vault/test.mjs
python -m unittest discover -s pulse-check
node canopy-view/test.mjs
```

[Licencia MIT](LICENSE) solo para el contenido de labs.
