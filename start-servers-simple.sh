#!/bin/bash

# Simple script to start both servers in background
# This will keep running even after closing Cursor

SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
cd "$SCRIPT_DIR"

echo "Starting UniCan Servers..."
echo ""

# Start Backend
echo "Starting Backend Server on port 8000..."
cd Backend
nohup npm run dev > ../backend.log 2>&1 &
BACKEND_PID=$!
echo "Backend started with PID: $BACKEND_PID"
cd ..

# Wait a moment
sleep 3

# Start Frontend
echo "Starting Frontend Server on port 5173..."
cd Frontend
nohup npm run dev > ../frontend.log 2>&1 &
FRONTEND_PID=$!
echo "Frontend started with PID: $FRONTEND_PID"
cd ..

echo ""
echo "✓ Both servers are running!"
echo "Frontend: http://localhost:5173"
echo "Backend: http://localhost:8000"
echo ""
echo "Servers will continue running even if you close Cursor."
echo "To stop servers, run: ./stop-servers.sh"
echo "Or manually kill processes: kill $BACKEND_PID $FRONTEND_PID"
echo ""
echo "Logs are saved in:"
echo "  - backend.log"
echo "  - frontend.log"
