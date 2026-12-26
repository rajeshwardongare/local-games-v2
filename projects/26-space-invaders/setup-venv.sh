#!/bin/bash
# Virtual Environment Setup Script for Space Invaders Pygame Version
# This script creates a local virtual environment and installs required packages

set -e  # Exit on any error

echo "=========================================="
echo "Space Invaders - Python Game Setup"
echo "=========================================="
echo ""

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "❌ Error: Python 3 is not installed!"
    echo "Please install Python 3 first:"
    echo "  Ubuntu/Debian: sudo apt install python3"
    echo "  macOS: brew install python"
    echo "  Windows: Download from https://python.org"
    exit 1
fi

echo "✓ Python 3 is installed"
python3 --version
echo ""

# Check if virtualenv is available, create it if not
if ! command -v virtualenv &> /dev/null; then
    echo "Installing virtualenv..."
    pip install virtualenv --quiet --break-system-packages
fi

# Create virtual environment in ./venv folder
echo "Creating virtual environment in ./venv..."
python3 -m venv venv

echo ""
echo "=========================================="
echo "✓ Virtual environment created!"
echo "=========================================="
echo ""
echo "Activating virtual environment and installing packages..."
source venv/bin/activate || . ./venv/Scripts/activate  # Handle both Unix and Windows

# Install required packages from requirements.txt
if [ -f "requirements.txt" ]; then
    echo "Installing requirements from requirements.txt..."
    pip install --quiet -r requirements.txt
    echo ""
else
    echo "No requirements.txt found. Installing pygame directly..."
    pip install --quiet pygame>=2.5.0
fi

echo ""
echo "=========================================="
echo "✓ Setup Complete!"
echo "=========================================="
echo ""
echo "To play the game, run:"
echo "  python space-invader-game.py"
echo ""
echo "Or activate the virtual environment first:"
echo "  source venv/bin/activate  # Linux/Mac"
echo "  .\\venv\\Scripts\\activate   # Windows"
echo "  python space-invader-game.py"
echo ""
echo "=========================================="
