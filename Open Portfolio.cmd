@echo off
setlocal
cd /d "%~dp0"
if not exist "node_modules\vite\bin\vite.js" goto portable
if not exist "dist\index.html" goto portable
where node.exe >nul 2>&1
if errorlevel 1 goto portable
echo Keep this window open while viewing your portfolio.
echo Press Ctrl+C to stop this preview.
node "node_modules\vite\bin\vite.js" preview --host 127.0.0.1 --port 3000 --open
if not errorlevel 1 exit /b 0

:portable
if not exist "preview\Vijay-Singh-Portfolio.html" goto missing
start "" "%~dp0preview\Vijay-Singh-Portfolio.html"
exit /b 0

:missing
echo Preview unavailable. Run npm ci and then npm run build in this folder.
pause
exit /b 1
