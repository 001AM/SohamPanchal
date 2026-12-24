@echo off
title Soham Panchal portfolio
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js is needed. Install it from https://nodejs.org and open this again. & pause & exit /b 1)
start "" http://localhost:3000
node serve.mjs
pause
