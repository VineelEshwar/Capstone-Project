@echo off
echo ========================================
echo Starting PM Internship Frontend
echo ========================================
echo.

echo Installing/Checking dependencies...
call npm install

echo.
echo Starting Vite development server...
echo Frontend: http://localhost:3000
echo Backend should be running on: http://localhost:8000
echo.

npm run dev

pause
