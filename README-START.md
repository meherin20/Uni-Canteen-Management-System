# How to Start UniCan Servers (Persistent - Works After Closing Cursor)

## ⚠️ Why servers stop when Cursor closes:
When you run servers inside Cursor's terminal, they're tied to that terminal session. Closing Cursor terminates those processes.

## ✅ Solution: Run servers in background (RECOMMENDED)

### **Option 1: Simple Background Script (BEST for keeping servers running)**

1. Open **Terminal** (macOS Terminal app - press `Cmd+Space`, type "Terminal", press Enter)
2. Navigate to the project:
   ```bash
   cd /Users/meherinsohani/Downloads/UniCan-main
   ```
3. Run the background script:
   ```bash
   ./start-servers-simple.sh
   ```

**This will:**
- Start both servers in the background
- Keep them running even after you close Cursor
- Save logs to `backend.log` and `frontend.log`

**To stop servers later:**
```bash
./stop-servers.sh
```

---

### **Option 2: Run in a separate Terminal window**

1. Open **Terminal** (macOS Terminal app)
2. Navigate to the project:
   ```bash
   cd /Users/meherinsohani/Downloads/UniCan-main
   ```
3. Run:
   ```bash
   ./start-servers.sh
   ```
   OR
   ```bash
   npm start
   ```

Keep this Terminal window open while working.

---

### **Option 3: Run servers separately in different Terminal windows**

**Terminal Window 1 - Backend:**
```bash
cd /Users/meherinsohani/Downloads/UniCan-main/Backend
npm run dev
```

**Terminal Window 2 - Frontend:**
```bash
cd /Users/meherinsohani/Downloads/UniCan-main/Frontend
npm run dev
```

Keep both Terminal windows open while working.

---

## 🌐 Access the application:
- **Frontend:** http://localhost:5173
- **Backend:** http://localhost:8000

## 🛑 To stop servers:
- **If using Option 1 (background):** Run `./stop-servers.sh`
- **If using Option 2 or 3:** Press `Ctrl+C` in the Terminal window(s)

## 📝 Check if servers are running:
```bash
# Check frontend
lsof -ti:5173 && echo "Frontend is running" || echo "Frontend is NOT running"

# Check backend
lsof -ti:8000 && echo "Backend is running" || echo "Backend is NOT running"
```
