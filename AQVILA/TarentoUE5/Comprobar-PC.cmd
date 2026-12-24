@echo off
setlocal
cd /d "%~dp0"
echo Tarento - Estado del PC
echo Esta consulta no abre Unreal ni deja una prueba en espera.
echo Para probar hacen falta 3200 MiB de RAM libre, 3500 MiB de margen
echo de memoria comprometida, 8000 MiB de disco y menos del 75%% de CPU.
echo.
python -B "Taller\prueba_pc.py" estado
if errorlevel 1 (
 echo No se ha podido comprobar el estado del equipo.
 pause
 exit /b 1
)
echo.
echo Para iniciar la prueba cuando haya margen, abre Probar-Tarento.cmd.
pause
exit /b 0
