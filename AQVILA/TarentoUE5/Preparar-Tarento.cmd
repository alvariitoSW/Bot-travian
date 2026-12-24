@echo off
setlocal
cd /d "%~dp0"
set "UE=%~1"
if not defined UE set "UE=%UE_ROOT%"
if not defined UE if exist "%ProgramFiles%\Epic Games\UE_5.6\Engine\Binaries\Win64\UnrealEditor-Cmd.exe" set "UE=%ProgramFiles%\Epic Games\UE_5.6"
if not defined UE for /d %%G in ("%ProgramFiles%\Epic Games\UE_5.*") do if exist "%%~fG\Engine\Binaries\Win64\UnrealEditor-Cmd.exe" set "UE=%%~fG"
if not exist "%UE%\Engine\Build\BatchFiles\Build.bat" (
 echo No se ha encontrado UE5. Instala Unreal Engine y ejecuta de nuevo este archivo.
 echo Si tienes otra ruta, pasa la carpeta UE_5.x como primer argumento.
 echo Puedes recorrer la misma calle en Tarento-El-Pozo.html.
 goto fallo
)
set "PRJ=%~dp0Tarento.uproject"
set "UE_ROOT=%UE%"
echo Motor encontrado en "%UE%".
python "%~dp0Taller\prueba_pc.py" compilar
if errorlevel 1 goto fallo
python "%~dp0Taller\prueba_pc.py" importar
if errorlevel 1 goto fallo
if not exist "Content\Tarento\Materiales\M_Mascara.uasset" goto fallo
if not exist "Content\Tarento\Materiales\M_Piel.uasset" goto fallo
if not exist "Content\Tarento\Materiales\M_Ojos.uasset" goto fallo
if not exist "Content\Tarento\Audio\golpe.uasset" goto fallo
if not exist "Content\Tarento\Audio\paso.uasset" goto fallo
if /I "%~2"=="preparar" exit /b 0
if /I "%~2"=="editor" (
 start "" "%UE%\Engine\Binaries\Win64\UnrealEditor.exe" "%PRJ%" -d3d11
) else (
 call "%~dp0Jugar-Tarento.cmd" "%UE%"
 if errorlevel 1 goto fallo
)
exit /b 0
:fallo
echo Consulta las lineas anteriores y Saved\Logs. Los archivos originales se conservan.
pause
exit /b 1
