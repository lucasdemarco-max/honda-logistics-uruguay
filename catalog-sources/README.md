# WEB - Fichas: libros originales

Colocá aquí los archivos originales `WEB - Fichas - *.xls` con sus nombres exactos y sin editarlos, extraídos del ZIP adjunto en el chat. Esta carpeta es el punto de actualización estable dentro del repositorio.

Ejecutá `npm run sync:web-fichas` (requiere Bun) para regenerar `src/data/catalogo-web-fichas.json`. Una planilla reemplaza solamente su propia categoría; las otras permanecen intactas. `WEB - Fichas - Tapas de Baul.xls` se rechaza mientras sus filas tengan CategoryID = Sensores.

Por limitaciones de transferencia los 17 archivos binarios aún no están incluidos en esta rama; se entregaron íntegros en `Honda_Logistics_Fuentes_Excel_2026-11-26.zip`.

## Repuestos Oportunos — fuente separada

- Archivo original: `WEB - Fichas - Oportunidades.xls`.
- Ruta de referencia para actualización: `catalog-sources/WEB - Fichas - Oportunidades.xls`.
- Columnas verificadas: `Plataforma`, `Modelo y Año`, `Nro de Pieza`, `SKU`, `Descripcion`, `Modulo`, `Precio Base`, `Descuento`, `Precio Final`, `Stock Disponible`.
- Hoja de origen: `EB___Fichas___Oportunidades`.
- Archivo analizado el 03-12-2026: **5.440 filas**, 17 plataformas una vez unificadas las variantes de mayúsculas/minúsculas.
- Las oportunidades **NO** se mezclan con el importador de categorías normales. Para refrescarlas, abrir `/admin` con rol administrador y utilizar **Actualizar Repuestos Oportunos**, eligiendo el Excel actualizado. La publicación se activa al finalizar todos los lotes; la consulta de precios/stock es pública.

### Ubicaciones permanentes y frecuencia

La ruta `/mnt/data/WEB - Fichas - Oportunidades.xls` es temporal en ChatGPT; **no** se actualiza automáticamente desde Windows, Google Drive u otra ubicación. Para sincronización futura sin carga manual hace falta disponer de una URL o carpeta remota estable, accesible y autorizada. Los otros archivos ya tienen sus rutas de origen documentadas en `docs/fuentes-catalogo.md`; sus fuentes binarias también necesitan mantenerse accesibles para reejecutar `npm run sync:web-fichas`. Nunca subir `WEB - Casos de Clientes.xlsx` a una ruta pública.
