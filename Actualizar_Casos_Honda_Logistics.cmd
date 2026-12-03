@echo off
setlocal
cd /d "%~dp0"
if not exist "package.json" (
  echo ERROR: Coloca este archivo junto a package.json en el proyecto Honda Logistics.
  pause
  exit /b 1
)
where bun >nul 2>&1
if errorlevel 1 (
  echo ERROR: Bun no esta instalado o no esta en PATH.
  pause
  exit /b 1
)
if not exist "node_modules" (
  echo ERROR: Ejecuta npm install antes de actualizar los casos.
  pause
  exit /b 1
)
echo.
echo HONDA LOGISTICS - CASOS DE CLIENTES
echo Origen privado: \\Hon3-ts-access\LOGISTICS\SCIHO\SCIHO\WEB
echo Validacion sin modificar base de datos.
echo.
call npm run sync:cases -- %*
if errorlevel 1 (
  echo.
  echo La validacion/importacion no se completo. Revisa el error mostrado.
  pause
  exit /b 1
)
echo.
echo Operacion finalizada.
pause
