#!/bin/bash

echo "Stopping UniCan Servers..."

# Kill processes on ports 5173 and 8000
lsof -ti:5173 | xargs kill -9 2>/dev/null
lsof -ti:8000 | xargs kill -9 2>/dev/null

echo "✓ Servers stopped!"
