@echo off
setlocal
cd /d "%~dp0"
title CCW - install, build, start

if not exist ".env" (
  echo.
  echo ERROR: .env is missing in this folder.
  echo Copy ONLY the .env file from your old CCW folder into this folder, then run this file again.
  echo Do NOT copy node_modules, dist, or package.json from the old folder.
  echo.
  pause
  exit /b 1
)

if not exist "shared" (
  echo ERROR: shared folder is missing. Extract the whole ZIP again into a new empty folder.
  pause
  exit /b 1
)
if not exist "vite.config.ts" (
  echo ERROR: vite.config.ts is missing. Extract the whole ZIP again into a new empty folder.
  pause
  exit /b 1
)
if not exist "tsconfig.json" (
  echo ERROR: tsconfig.json is missing. Extract the whole ZIP again into a new empty folder.
  pause
  exit /b 1
)

echo [1/3] Installing dependencies...
call pnpm install --frozen-lockfile
if errorlevel 1 (
  echo.
  echo ERROR during pnpm install. Take a photo of the last lines above.
  pause
  exit /b 1
)

echo.
echo [2/3] Building...
call pnpm build
if errorlevel 1 (
  echo.
  echo ERROR during pnpm build. Take a photo of the last lines above.
  pause
  exit /b 1
)

echo.
echo [3/3] Starting CCW. Open http://localhost:3000 in the browser.
echo Keep this window open while CCW is running. Press Ctrl+C to stop.
echo.
call pnpm start
pause
