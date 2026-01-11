#!/bin/bash

# Get the directory of this script
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
cd "$SCRIPT_DIR"

echo "🚀 Starting UniCan Servers..."
echo ""

# Function to check if port is in use
check_port() {
    if lsof -ti:$1 > /dev/null 2>&1; then
        echo "⚠️  Port $1 is already in use. Stopping existing process..."
        lsof -ti:$1 | xargs kill -9 2>/dev/null
        sleep 2
    fi
}

# Check and clear ports
check_port 8000
check_port 5173

# Start Backend
echo "📦 Starting Backend Server (port 8000)..."
cd "$SCRIPT_DIR/Backend"
nohup npm run dev > "$SCRIPT_DIR/backend.log" 2>&1 &
BACKEND_PID=$!
sleep 2

# Verify backend started
if ps -p $BACKEND_PID > /dev/null 2>&1; then
    echo "✅ Backend started (PID: $BACKEND_PID)"
else
    echo "❌ Backend failed to start. Check backend.log for errors."
    cat "$SCRIPT_DIR/backend.log" | tail -10
    exit 1
fi

# Start Frontend
echo "🎨 Starting Frontend Server (port 5173)..."
cd "$SCRIPT_DIR/Frontend"
nohup npm run dev > "$SCRIPT_DIR/frontend.log" 2>&1 &
FRONTEND_PID=$!
sleep 3

# Verify frontend started
if ps -p $FRONTEND_PID > /dev/null 2>&1; then
    echo "✅ Frontend started (PID: $FRONTEND_PID)"
else
    echo "❌ Frontend failed to start. Check frontend.log for errors."
    cat "$SCRIPT_DIR/frontend.log" | tail -10
    exit 1
fi

# Save PIDs to file for easy stopping
echo "$BACKEND_PID" > "$SCRIPT_DIR/.backend.pid"
echo "$FRONTEND_PID" > "$SCRIPT_DIR/.frontend.pid"

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ Both servers are running!"
echo ""
echo "🌐 Frontend: http://localhost:5173"
echo "🔧 Backend:  http://localhost:8000"
echo ""
echo "📝 Logs:"
echo "   - backend.log"
echo "   - frontend.log"
echo ""
echo "🛑 To stop servers:"
echo "   ./stop.sh"
echo ""
echo "💡 These servers will keep running even after closing Cursor!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
