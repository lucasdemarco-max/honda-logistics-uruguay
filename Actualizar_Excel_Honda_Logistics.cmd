@echo off
setlocal
cd /d "%~dp0"
if not exist "package.json" (
  echo ERROR: Este archivo debe ejecutarse en la carpeta del proyecto Honda Logistics.
  pause
  exit /b 1
)
where node >nul 2>&1
if errorlevel 1 (
  echo ERROR: Falta Node.js. Instalalo en la PC Honda y vuelve a ejecutar este archivo.
  pause
  exit /b 1
)
if not exist "node_modules" (
  echo ERROR: Faltan las dependencias. Ejecuta "npm install" en esta carpeta.
  pause
  exit /b 1
)
echo.
echo Actualizando copias de Excel desde la carpeta de red HON3...
echo Los archivos originales del servidor no se modificaran.
echo.
call npm run sync:network -- %*
if errorlevel 1 (
  echo.
  echo La sincronizacion no se completo. Verifica la conexion a la red y los archivos.
  pause
  exit /b 1
)
echo.
echo Copias y JSON locales procesados. Revisa los resultados en Git antes de publicar.
pause
