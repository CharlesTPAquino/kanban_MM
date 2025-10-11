@echo off
echo Configurando ambiente de desenvolvimento...
chcp 65001 > nul
echo.
echo ========================================
echo   KANBAN INSUMOS - SISTEMA ENTERPRISE
echo ========================================
echo.
echo Iniciando servidor de desenvolvimento...
echo Codificacao: UTF-8
echo URL: http://localhost:4321
echo.
npm run astro dev
