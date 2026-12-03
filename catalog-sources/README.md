## KITS — FUENTES ACTUALIZADAS EL 03/12/2026

La carpeta de origen para futuras actualizaciones es:

```text
\\Hon3-ts-access\LOGISTICS\SCIHO\SCIHO\WEB
```

Archivos de referencia en esa carpeta (nombres sin el sufijo de descarga `(1)`):

| Archivo de origen | Filas de piezas | SHA-256 de la versión recibida |
| --- | ---: | --- |
| `WEB - Fichas - Kits de Servicio.xlsx` | 3.832 | `8376859c0e0aefd215b91b4257efc14f1b7ab94a1d360ef85a4c5462c87d14c9` |
| `WEB - Fichas - Kits Auxiliar.xls` | 2 | `4043cce40c541924b3a4611b82d530f5a60c37fd3d39f6e6644ed5cc17f60af0` |

Estado de los datos actualizados: **15 plataformas, 750 grupos de Nomenclatura de Kit, 3.834 líneas y 141 combinaciones únicas de componentes**. El Excel de servicio de esta edición tiene 13 líneas sin precio final: deben mantenerse como pendientes de consulta.

El nuevo libro XLSX de Servicio conserva las nomenclaturas simplificadas. La nueva planilla de Servicio simplifica los nombres de los kits a `Servicio - NN.NNN KM`: si distintas variantes tienen igual Plataforma/Años/Nomenclatura, el catálogo une sus líneas. Frente a la edición anterior se pasa de 890 a 750 grupos, sin eliminar líneas de piezas. Esta unificación puede mezclar componentes de versiones distintas (principalmente City, Fit, HR-V y WR-V). Revisar compatibilidad y, si corresponde, añadir una columna de variante a los archivos de origen para mostrar grupos independientes. No corregir la clasificación de la planilla sin respaldo técnico.

El proyecto **no** escribió estos Excel en la ruta de red desde ChatGPT; los leyó de archivos adjuntos y guardó su ubicación para futuros trabajos. Para actualizar desde una computadora de Honda conectada a HON3, ejecutar `Actualizar_Excel_Honda_Logistics.cmd` o `npm run sync:network`. La carpeta SMB puede no estar disponible desde otros equipos y **no** es una URL web.

## Origen oficial en red Honda (03/12/2026)

La ruta de origen para futuras actualizaciones es:

```text
\\Hon3-ts-access\LOGISTICS\SCIHO\SCIHO\WEB
```

Este repositorio **no tiene conexión automática** al servidor interno. El script debe ejecutarse desde una PC Honda con acceso al recurso SMB y con Node.js, Bun y dependencias del proyecto instaladas.

1. Desde una copia local del repositorio, abrir `Actualizar_Excel_Honda_Logistics.cmd` (o ejecutar `npm run sync:network`).
2. La operación lee todos los `WEB - Fichas - *.xls/.xlsx` de la red y, si existe, `Filtros.xls/.xlsx`. Los copia a esta carpeta sin alterar los originales.
3. Valida firma Excel, tamaño y SHA-256; evita copiar archivos idénticos y registra el origen en `network-sync-manifest.json` (ignorado por Git).
4. Regenera `src/data/kits.json` a partir de **Kits de Servicio** y **Kits Auxiliar**; regenera `src/data/catalogo-web-fichas.json` a partir de las categorías habituales; `Filtros.xlsx` usa su importador propio.
5. Repuestos Oportunos: copia el Excel para revisión, pero la actualización de la base de datos productiva requiere importarlo explícitamente desde el panel administrativo `/admin` con una cuenta autorizada.
6. No copia `WEB - Casos de Clientes.xlsx` ni otros archivos privados. Los estados de casos siguen administrándose por el importador privado.
7. Revisar las diferencias de JSON y luego realizar `git add src/data`, `git commit` y `git push` si corresponde. La ejecución **no publica ni sincroniza GitHub automáticamente**.

Los originales Excel copiados y el manifiesto de red no se suben a GitHub (ver `.gitignore`). Si el recurso de red no está disponible, la operación falla **sin sustituir los catálogos publicados**.

La ejecución con `--copy-only` sirve para obtener los Excel sin regenerar los JSON. Con `--source "Z:\WEB"` puede usarse temporalmente una unidad mapeada en Windows.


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
