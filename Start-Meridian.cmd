@echo off
setlocal
cd /d "%~dp0"
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0Start-Meridian.ps1" %*
if errorlevel 1 (
  echo.
  echo Meridian did not start. Review the message above or open WINDOWS.md.
  pause
)
