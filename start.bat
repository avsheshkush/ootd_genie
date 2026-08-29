@echo off
title OOTD Genie Launcher
echo ==========================================
echo       Starting OOTD Genie Project...
echo ==========================================
echo.

echo Starting Express backend server...
start "OOTD Genie - Backend API" cmd /k "cd server && npm run dev"

echo Starting Next.js frontend server...
start "OOTD Genie - Frontend App" cmd /k "cd client && npm run dev"

echo.
echo ==========================================
echo OOTD Genie is launching!
echo.
echo - Backend API will run on http://localhost:5000
echo - Frontend website will run on http://localhost:3000
echo.
echo You can check the separate windows for live log outputs.
echo ==========================================
echo.
pause
