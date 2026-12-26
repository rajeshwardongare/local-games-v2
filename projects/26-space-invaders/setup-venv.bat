@echo off
REM Virtual Environment Setup Script for Space Invaders Pygame Version (Windows)
REM This script creates a local virtual environment and installs required packages

echo ==========================================
echo Space Invaders - Python Game Setup
echo ==========================================
echo.

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Python 3 is not installed!
    echo Please install Python 3 first:
    echo   Download from: https://www.python.org/downloads/
    exit /b 1
)

echo [OK] Python 3 is installed
python --version
echo.

REM Check if virtualenv is available, create it if not
where virtualenv >nul 2>&1
if errorlevel 1 (
    echo Installing virtualenv...
    pip install virtualenv -q
)

REM Create virtual environment in ./venv folder
echo Creating virtual environment in .\\venv...
python -m venv venv

echo.
echo ==========================================
echo [OK] Virtual environment created!
echo ==========================================
echo.

REM Activate virtual environment
call venv\\Scripts\\activate.bat

REM Install required packages from requirements.txt
if exist requirements.txt (
    echo Installing requirements from requirements.txt...
    pip install --quiet -r requirements.txt
    echo.
) else (
    echo No requirements.txt found. Installing pygame directly...
    pip install --quiet pygame>=2.5.0
)

echo.
echo ==========================================
echo [OK] Setup Complete!
echo ==========================================
echo.
echo To play the game, run:
echo   python space-invader-game.py
echo.
echo Or activate the virtual environment first:
echo   .\\venv\\Scripts\\activate
echo   python space-invader-game.py
echo.
echo ==========================================
