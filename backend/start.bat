@echo off
echo ========================================
echo Starting PM Internship Backend Server
echo ========================================
echo.

REM Check if virtual environment exists
if exist venv (
    echo Activating virtual environment...
    call venv\Scripts\activate
) else (
    echo No virtual environment found. Using global Python.
)

echo.
echo Checking MongoDB connection...
echo.

REM Start the FastAPI server
echo Starting FastAPI server on http://localhost:8000
echo API Documentation: http://localhost:8000/docs
echo.

python main.py

pause
