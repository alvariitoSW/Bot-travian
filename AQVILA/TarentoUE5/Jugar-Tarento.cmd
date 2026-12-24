@echo off
setlocal
cd /d "%~dp0"
set "UE=%~1"
if not defined UE set "UE=%UE_ROOT%"
if not defined UE set "UE=%ProgramFiles%\Epic Games\UE_5.6"
set "APP=%UE%\Engine\Binaries\Win64\UnrealEditor.exe"
if not exist "%APP%" goto sin_motor
if not exist "Binaries\Win64\UnrealEditor-Tarento.dll" goto sin_datos
if not exist "Content\Tarento\Materiales\M_Ojos.uasset" goto sin_datos
if not exist "Content\Tarento\Audio\golpe.uasset" goto sin_datos
set "UE_ROOT=%UE%"
python "%~dp0Taller\prueba_pc.py" jugar
if errorlevel 1 (
 echo No se ha completado la partida. Consulta Saved\Logs.
 pause
 exit /b 1
)
exit /b %errorlevel%
:sin_motor
echo No se encuentra Unreal Engine 5.6 en "%UE%". Espera a que termine la instalacion de Epic.
pause
exit /b 1
:sin_datos
echo Antes de jugar, ejecuta Preparar-Tarento.cmd para compilar e importar los materiales.
pause
exit /b 1
