#!/bin/bash

# Get the absolute path of the script directory
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"

# Open a new Terminal window and run both servers
osascript <<EOF
tell application "Terminal"
    activate
    do script "cd '$SCRIPT_DIR' && echo 'Starting UniCan Servers...' && echo '' && echo 'Backend Server (port 8000):' && cd Backend && npm run dev & echo 'Backend PID: ' && echo \$! && cd .. && sleep 2 && echo '' && echo 'Frontend Server (port 5173):' && cd Frontend && npm run dev & echo 'Frontend PID: ' && echo \$! && cd .. && echo '' && echo '✓ Both servers are running!' && echo 'Frontend: http://localhost:5173' && echo 'Backend: http://localhost:8000' && echo '' && echo 'Keep this window open to keep servers running.' && echo 'Press Ctrl+C to stop servers.' && wait"
end tell
EOF
