# Planillas de origen del catálogo Honda Logistics Uruguay

| Categoría | Planilla de origen | Hoja | Datos del catálogo |
| --- | --- | --- | --- |
| Amortiguadores | [WEB - Fichas - Amortiguadores.xlsx](https://chatgpt.com/library?file_id=libfile_4c980dcfdfcc819180dceabb64a88034&account_id=1f179598-8624-486c-a09a-b31571a36f50) | `WEB - Fichas - Amortiguadores` | [amortiguadores.json](../src/data/amortiguadores.json) |
| Baterías | [WEB - Fichas - Baterias.xlsx](https://chatgpt.com/library?file_id=libfile_2a8e2e9decd48191bcf3e909a919e1b5&account_id=1f179598-8624-486c-a09a-b31571a36f50) | `WEB - Fichas - Baterias (2)` | [baterias.json](../src/data/baterias.json) |
| Bujías | [WEB - Fichas - Bujias.xlsx](https://chatgpt.com/library?file_id=libfile_1636a740291c81919fa54bc2ec67aacf&account_id=1f179598-8624-486c-a09a-b31571a36f50) | `WEB - Fichas - Bujias` | [bujias.json](../src/data/bujias.json) |
| Capot | [WEB - Fichas - Capots.xlsx](https://chatgpt.com/library?file_id=libfile_0fe2857fda2c819193be6655cbe129c4&account_id=1f179598-8624-486c-a09a-b31571a36f50) | `WEB - Fichas - Capot (2)` | [capot.json](../src/data/capot.json) |
| Correas | [WEB - Fichas - Correas.xlsx](https://chatgpt.com/library?file_id=libfile_15e4e56c8210819194e8e940c4eed635&account_id=1f179598-8624-486c-a09a-b31571a36f50) | `WEB - Fichas - Correas` | [correas.json](../src/data/correas.json) |
| Cristales de Puertas | [WEB - Fichas - Cristales de Puerta.xlsx](https://chatgpt.com/library?file_id=libfile_bf81b01e68908191a6015066ccf77f63&account_id=1f179598-8624-486c-a09a-b31571a36f50) | `WEB - Fichas - Cristales de Pue` | [cristales-de-puertas.json](../src/data/cristales-de-puertas.json) |
| Filtros | `Bases de Excel/Filtros.xlsx`, ruta local registrada en el [generador original](../scripts/generate-filtros-data.ts). Pendiente de asociar un enlace compartido. | `FIltros` | [filtros.json](../src/data/filtros.json) |

Para actualizar una categoría, usar la hoja indicada de la versión vigente de su planilla. Consolidar por SKU y conservar cada aplicación por modelo y rango de años. Para Civic Type R, usar únicamente las filas del modelo `TYPE-R`.

Al incorporar una categoría o recibir una planilla con una dirección nueva, registrar el enlace estable, el nombre exacto de la hoja y el archivo de datos en esta tabla.

## Kits de servicio y auxiliares (actualizados 03/12/2026)

Directorio compartido de los Excel originales: `\\Hon3-ts-access\LOGISTICS\SCIHO\SCIHO\WEB`.

| Apartado | Archivo en el servidor | Resultado importado |
| --- | --- | --- |
| Kits de servicio | `WEB - Fichas - Kits de Servicio.xlsx` | 3.832 líneas |
| Kits auxiliares | `WEB - Fichas - Kits Auxiliar.xls` | 2 líneas |

El consolidado `src/data/kits.json` fue reconstruido desde los dos archivos adjuntos del 03/12/2026: 15 modelos y 750 grupos de kits por `Plataforma`, `Nomenclatura de Kit`, `Años de Utilizacion` y tipo. Los archivos adjuntos tenían sufijo `(1)` por descarga, pero el nombre del archivo en la carpeta de red se mantiene sin sufijo. Las 3.834 líneas y valores finales se conservaron, con nomenclaturas simplificadas respecto a la versión anterior. La ruta de red solo es accesible desde equipos autorizados; no es una URL web.

### Revisión del 03/12/2026 — archivo XLSX de Servicio más reciente

La planilla recién adjuntada `WEB - Fichas - Kits de Servicio.xlsx` contiene 3.832 líneas, y se conserva la última planilla de Kits Auxiliar (.xls) con 2 líneas. Los dos archivos suman 750 nomenclaturas y 3.834 líneas; 13 líneas de Servicio no especifican precio final. SHA-256 del XLSX de Servicio: `8376859c0e0aefd215b91b4257efc14f1b7ab94a1d360ef85a4c5462c87d14c9`. Para futuras actualizaciones, buscar la versión más reciente en la carpeta HON3 indicada.
