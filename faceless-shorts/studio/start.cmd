@echo off
rem Itihas Untold Studio: starts the local server and opens the browser.
cd /d "%~dp0"
start "" http://127.0.0.1:4310
node server.mjs
