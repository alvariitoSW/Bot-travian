@echo off
setlocal
cd /d "%~dp0.."
for /f "usebackq tokens=*" %%I in (`"%ProgramFiles(x86)%\Microsoft Visual Studio\Installer\vswhere.exe" -latest -products * -requires Microsoft.VisualStudio.Component.VC.Tools.x86.x64 -property installationPath`) do set "VSROOT=%%I"
if not defined VSROOT exit /b 1
call "%VSROOT%\Common7\Tools\VsDevCmd.bat" -arch=x64 -host_arch=x64 -no_logo
if errorlevel 1 exit /b 1
if not exist "Intermediate\Pruebas" mkdir "Intermediate\Pruebas"
cl.exe /nologo /std:c++20 /utf-8 /EHsc /W4 /WX /O2 /Fo"Intermediate\Pruebas\comprobar.obj" /Fe"Intermediate\Pruebas\comprobar.exe" "Taller\comprobar.cpp"
if errorlevel 1 exit /b 1
node "Taller\comprobar.mjs"
exit /b %errorlevel%
