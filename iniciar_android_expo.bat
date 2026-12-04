@echo off
title AstroCarta Android - Expo Metro Bundler
cd /d "%~dp0mobile"
echo Iniciando Expo para Android (escanea el QR con Expo Go o presiona 'a' para abrir emulador Android)...
call npx expo start
pause
