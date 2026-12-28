@echo off
chcp 65001 >nul
cd /d "%~dp0"
where npm >nul 2>nul || (echo Instale o Node.js em https://nodejs.org e tente de novo. & pause & exit /b 1)
if not exist node_modules call npm install || (echo Falha ao instalar as dependencias. & pause & exit /b 1)
call npm run build || (echo Falha ao gerar o app. & pause & exit /b 1)
echo.
echo Pronto: Lance Certo.html atualizado nesta pasta.
pause
