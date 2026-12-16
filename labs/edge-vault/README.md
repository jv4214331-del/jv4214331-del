# Edge Vault · Node.js + SQLite

Un dispositivo que reenvía un lote después de una desconexión no debería duplicar su historial. Esta CLI mantiene una estación por base de datos, con el segundo UTC como clave. Un duplicado idéntico se omite; una lectura distinta en el mismo segundo cancela **todo** el lote. No sobrescribe datos previos.

Desde esta carpeta con Node.js 24:

```sh
node vault.mjs import station.db ../sample.json
node vault.mjs export station.db 1797440400
node --test test.mjs
```

El segundo argumento de exportación es un cursor opcional e inclusivo. La salida se ordena por tiempo. El lote se lee completo en memoria. Solo se conservan los cuatro campos del [formato común](../README.md). No incluye sincronización remota ni cifrado.
