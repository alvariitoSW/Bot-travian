@echo off
setlocal
cd /d "%~dp0"
if not "%~1"=="" set "UE_ROOT=%~1"
if not exist "Binaries\Win64\UnrealEditor-Tarento.dll" goto falta
if not exist "Content\Tarento\Materiales\M_Ojos.uasset" goto falta
echo Prueba de Tarento con prioridad baja, una fase cada vez.
echo Cierra antes el editor. La prueba grafica es automatica y se ejecuta fuera de pantalla.
echo La espera requiere 3200 MiB de RAM libres. Pulsa Ctrl+C para cancelarla.
echo Si no hay suficiente RAM libre, la prueba se detiene.
python "Taller\prueba_pc.py" prueba
if errorlevel 1 goto fallo
echo Prueba superada. Las cuatro capturas nuevas estan en Saved.
pause
exit /b 0
:falta
echo Antes de probar, ejecuta Preparar-Tarento.cmd con el segundo argumento preparar.
pause
exit /b 1
:fallo
echo Prueba interrumpida. Consulta el ultimo mensaje y Saved\Logs.
pause
exit /b 1
