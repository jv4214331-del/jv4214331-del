# Canopy View · HTML + Canvas

Descarga [index.html](index.html) con **Download raw file** y ábrelo en un navegador. El archivo incluye una demo simulada y no hace peticiones de red.

1. Selecciona pH y mueve el deslizador hasta las 17:00 UTC del 16 de diciembre de 2026 para inspeccionar el pico de 8.50.
2. Cambia a conductividad o temperatura sin perder el instante seleccionado.
3. Usa **Abrir JSON** para cargar tu [historial](../README.md). Vuelve con **Demo**.

La distancia horizontal representa tiempo real. La línea se corta si pasan más de 450 segundos entre lecturas. El eje vertical se ajusta al rango de cada variable; las alturas no son comparables entre variables. Límite de importación: 5 MB, 50 000 registros.

Prueba lógica sin navegador: `node test.mjs`. Prueba opcional de interfaz en un entorno Python con Playwright y Chromium instalados: `python test.py`.
