@echo off
echo Configurando encoding para UTF-8...
chcp 65001 > nul
echo Encoding configurado para UTF-8 (65001)
echo.
echo Iniciando projeto...
npm run dev
