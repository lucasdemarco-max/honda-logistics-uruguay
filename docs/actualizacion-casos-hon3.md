# Actualización de casos de clientes desde HON3

## Archivo y carpeta de origen

- Carpeta de red privada: `\\Hon3-ts-access\LOGISTICS\SCIHO\SCIHO\WEB`
- Archivo: `WEB - Casos de Clientes.xlsx` (o `.xls` si la versión más reciente usa esa extensión).
- Los casos se identifican por `Caso Min` de cinco dígitos. No quitar ceros iniciales.
- Esta ruta es una carpeta SMB interna de Honda, no una URL accesible desde Internet, GitHub ni Lovable. El procesamiento debe ejecutarse **en una computadora de Honda conectada a esa red**.

## Actualización validada sin publicar

1. Abrir una copia del repositorio Honda Logistics que incluya esta rama.
2. Instalar las dependencias con `npm install` y disponer de **Bun** en Windows.
3. Ejecutar `Actualizar_Casos_Honda_Logistics.cmd`, o usar `npm run sync:cases` desde la raíz.
4. El programa lee el archivo **directamente desde HON3** y muestra únicamente recuentos y un hash SHA-256, sin copiar el contenido privado a `catalog-sources/` ni a `public/`.
5. Si faltan columnas, el archivo no es válido, el número de caso tiene más/menos de cinco dígitos o un mismo `Caso Min` corresponde a más de un `Nro de CPED`, aborta sin actualizar datos.

También se admite una unidad de red mapeada: `npm run sync:cases -- --source "Z:\WEB"`.

## Actualización real en Supabase (requiere permiso de administrador)

Opción sin comandos técnicos: iniciar sesión como administrador en `/admin`, abrir **Actualizar seguimiento de casos desde Excel** y seleccionar el archivo desde `\\Hon3-ts-access\LOGISTICS\SCIHO\SCIHO\WEB\WEB - Casos de Clientes.xlsx` en el selector de archivos de Windows. Confirmar la cantidad de casos y la carga. El navegador no puede seleccionar la carpeta de red automáticamente: una persona autorizada debe elegir el archivo.

Opción programática desde una estación de trabajo autorizada: configurar **localmente**, de manera temporal y confidencial, las variables de entorno `HONDA_SUPABASE_URL`, `HONDA_SUPABASE_ANON_KEY` y `HONDA_SUPABASE_ACCESS_TOKEN` (token temporal de una sesión `admin`). Luego ejecutar:

```powershell
npm run sync:cases -- --apply
```

La función Supabase `import_customer_case_snapshots` exige el rol admin del usuario autenticado. No utilizar claves de servicio en una página pública, en un archivo `.cmd` ni en GitHub. No compartir el token en ChatGPT.

La carga usa lotes de 50 casos y se puede reintentar si hay un error, pero una falla intermedia puede dejar **parte de los casos actualizada**; revisar el resumen y repetir hasta completarla. Los casos no incluidos en la nueva hoja **no se eliminan** automáticamente.

## Campos importados

- Datos generales: `Caso Min`, `Nro de CPED`, `Cliente`, `Chasis`, `Tipo de Vehiculo`, `Version`, `Responsable Solicitante`, `Area Solicitante`.
- Repuestos: `SKU`, `Descripcion`, `Qty Solicitada`, `Status del Documento`, `Estado 01`, `Estado 02`, `Factura Asociada`.

Los datos personales no deben aparecer en la web pública ni en archivos de revisión HTML. La consulta anónima de `Seguimiento de Casos` usa una función de salida reducida; no se debe eliminar la protección RLS de la tabla original.

## Estado al 03/12/2026

Desde la sesión de ChatGPT no se puede acceder a la red HON3. La copia adjunta anteriormente al chat contenía 4.216 líneas y 1.436 casos de cinco dígitos: es solo una referencia de estructura, **no una certificación de la versión actual en la carpeta HON3**. La herramienta y la documentación están guardadas en GitHub; aún falta ejecutarlas en la computadora con acceso autorizado y confirmar el resultado de la importación.

Conforme a la decisión del proyecto, el cambio permanece en la rama de GitHub y no modifica Lovable ni la base productiva por sí solo.

## Diseño actualizado del seguimiento (03/12/2026)

La importación administrativa conserva ahora además el campo `part_number`, tomado de `Nro de Parte`. En el detalle debe aparecer el número de pieza y, debajo, el código `SKU`; después la descripción, la cantidad, el Estado 01 y el Estado 02. La ruta `/seguimiento-interno` consulta **cualquier Caso Min importado** o su `Nro de CPED`, con autenticación de personal Honda y RLS; el chasis nunca se integra en archivos del repositorio público.

Para el lookup público, el archivo `docs/sql-pendiente-casos-nro-parte-2026-12-03.txt` contiene una propuesta redaccionada. **No se ejecutó** sobre la base; requiere validación y reimportación administrativa del Excel para poblar `part_number`. La revisión HTML offline se entrega de forma privada al solicitante y no se sube al repositorio.
