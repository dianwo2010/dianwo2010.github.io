@echo off
setlocal enabledelayedexpansion
cd /d "%~dp0"
if errorlevel 1 goto fail

set "PYEXE="

rem 1) 已安装的正式 Python
if exist "%LOCALAPPDATA%\Programs\Python\Python314\python.exe" set "PYEXE=%LOCALAPPDATA%\Programs\Python\Python314\python.exe"
if not defined PYEXE if exist "%LOCALAPPDATA%\Programs\Python\Python313\python.exe" set "PYEXE=%LOCALAPPDATA%\Programs\Python\Python313\python.exe"
if not defined PYEXE if exist "%LOCALAPPDATA%\Programs\Python\Python312\python.exe" set "PYEXE=%LOCALAPPDATA%\Programs\Python\Python312\python.exe"

rem 2) WorkBuddy 内置 Python
if not defined PYEXE if exist "%USERPROFILE%\.workbuddy\binaries\python\versions\3.13.12\python.exe" set "PYEXE=%USERPROFILE%\.workbuddy\binaries\python\versions\3.13.12\python.exe"

rem 3) PATH 里的 Python，但跳过 WindowsApps 的商店占位符
if not defined PYEXE (
  for /f "delims=" %%P in ('where python 2^>nul') do (
    echo %%P | find /i "WindowsApps" >nul
    if errorlevel 1 (
      if not defined PYEXE set "PYEXE=%%P"
    )
  )
)

rem 4) py 启动器
if not defined PYEXE (
  where py >nul 2>nul
  if not errorlevel 1 set "PYEXE=py -3"
)

if not defined PYEXE goto fail

echo 使用 Python: !PYEXE!
echo.
!PYEXE! "%~dp0server.py"
goto end

:fail
echo.
echo [错误] 找不到可用的 Python 3。
echo 当前目录：%~dp0
echo 请安装 Python 3，或确认 WorkBuddy 内置 Python 存在。
goto end

:end
echo.
echo 服务已停止（按 Ctrl+C 停止属正常情况）。
pause
