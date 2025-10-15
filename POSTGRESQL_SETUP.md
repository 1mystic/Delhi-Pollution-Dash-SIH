# 🔧 PostgreSQL Setup & Troubleshooting Guide

## 🚨 Current Issues

1. **ImportError: cannot import name 'Alert' from 'app.models.database'** ✅ FIXED
2. **PostgreSQL username/password configuration** ⚠️ NEEDS FIXING

---

## ✅ Step 1: Fix Database Connection

### Option A: Use Connection Test Script (RECOMMENDED)

Run this script to automatically detect your PostgreSQL username and test the connection:

```powershell
cd aura-api
python scripts/test_postgres_connection.py
```

**The script will:**
- Show your Windows username
- Prompt for your PostgreSQL password
- Test both `postgres` and your Windows username
- Create `aura_db` database if it doesn't exist
- Display the correct `DATABASE_URL` to copy

**Copy the working DATABASE_URL to `.env` file!**

---

### Option B: Manual Configuration

#### 1. Find Your PostgreSQL Username

PostgreSQL typically uses ONE of these:
- **`postgres`** (default superuser) ← Most likely
- Your Windows username

#### 2. Test Connection

Try connecting with `psql`:

```powershell
# Try default postgres user
psql -U postgres -h localhost

# OR try your Windows username
psql -U YOUR_WINDOWS_USERNAME -h localhost
```

**Enter the password you set during installation.**

#### 3. Create Database

Once connected:
```sql
CREATE DATABASE aura_db;
\q
```

#### 4. Update .env File

Edit `aura-api/.env`:

**If username is `postgres`:**
```env
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/aura_db
```

**If username is your Windows username (e.g., `john`):**
```env
DATABASE_URL=postgresql://john:YOUR_PASSWORD@localhost:5432/aura_db
```

---

## ✅ Step 2: Verify PostgreSQL is Running

### Check Service Status

```powershell
# Open Services
services.msc
```

Look for service named:
- `postgresql-x64-17`
- `PostgreSQL 17 Server`

**Make sure it's RUNNING.** If not, right-click → Start.

---

## ✅ Step 3: Test Database Connection

```powershell
cd aura-api
python -c "from app.database import engine; engine.connect(); print('✅ Connected!')"
```

**Expected output:**
```
✅ Connected!
```

**If error:**
```
sqlalchemy.exc.OperationalError: could not connect to server
```

→ Check PostgreSQL is running  
→ Verify username/password in `.env`  
→ Ensure database `aura_db` exists

---

## ✅ Step 4: Initialize Database

Once connection works:

```powershell
cd aura-api
python scripts/init_db.py
```

**Expected output:**
```
==================================================
Aura Database Initialization
==================================================
Creating database tables...
✓ Tables created successfully

Seeding locations...
✓ Added 5 locations

Seeding AQI readings...
  ✓ Added readings for Connaught Place
  ✓ Added readings for Anand Vihar
  ✓ Added readings for RK Puram
  ✓ Added readings for Dwarka
  ✓ Added readings for Rohini
✓ Added 7200 AQI readings

Seeding source contributions...
  ✓ Added source contributions for Connaught Place
  ...
✓ Added 300 source contributions

Seeding forecasts...
  ✓ Added forecasts for Connaught Place
  ...
✓ Added 60 forecasts

Seeding alerts...
✓ Added 3 alerts

==================================================
✓ Database initialization completed successfully!
==================================================
```

---

## ❌ Common Errors & Solutions

### Error 1: "password authentication failed for user"

**Cause:** Wrong password in `.env` file

**Fix:**
1. Double-check the password you set during PostgreSQL installation
2. Update `DATABASE_URL` in `.env` with correct password
3. Test: `psql -U postgres -h localhost` (enter password manually)

---

### Error 2: "FATAL: database 'aura_db' does not exist"

**Cause:** Database not created

**Fix:**
```powershell
psql -U postgres -h localhost
CREATE DATABASE aura_db;
\q
```

---

### Error 3: "could not connect to server"

**Cause:** PostgreSQL not running OR wrong port

**Fix:**
1. Check service is running: `services.msc` → `postgresql-x64-17`
2. Verify port (default 5432):
   ```powershell
   netstat -ano | findstr :5432
   ```
3. If no output, PostgreSQL isn't listening. Restart the service.

---

### Error 4: "ImportError: cannot import name 'Alert'"

**Status:** ✅ FIXED (Alert model added to database.py)

If still seeing this, restart your Python session or IDE.

---

### Error 5: "psycopg.OperationalError: connection to server was lost"

**Cause:** Connection timeout or firewall

**Fix:**
1. Add firewall rule for PostgreSQL:
   ```powershell
   netsh advfirewall firewall add rule name="PostgreSQL" dir=in action=allow protocol=TCP localport=5432
   ```
2. Check pg_hba.conf allows local connections:
   - File: `C:\Program Files\PostgreSQL\17\data\pg_hba.conf`
   - Should have: `host all all 127.0.0.1/32 md5`

---

## 🔍 Debugging Tools

### 1. Check PostgreSQL Version
```powershell
psql --version
```

### 2. List All Databases
```powershell
psql -U postgres -h localhost -c "\l"
```

### 3. Check PostgreSQL Logs
```
C:\Program Files\PostgreSQL\17\data\log\
```
Look for recent `.log` files.

### 4. Test Raw Connection
```powershell
python -c "import psycopg; conn = psycopg.connect('postgresql://postgres:PASSWORD@localhost:5432/postgres'); print('✅ OK')"
```
(Replace `PASSWORD` with your actual password)

---

## 📝 Summary Checklist

- [ ] PostgreSQL 17 installed
- [ ] PostgreSQL service running (services.msc)
- [ ] Know your PostgreSQL username (probably `postgres`)
- [ ] Know your PostgreSQL password
- [ ] Database `aura_db` created
- [ ] `.env` file updated with correct `DATABASE_URL`
- [ ] Test connection: `psql -U postgres -h localhost`
- [ ] Test Python connection: `python -c "from app.database import engine; engine.connect()"`
- [ ] Run init_db.py successfully
- [ ] See 7200 readings in database

---

## 🚀 Quick Fix Commands

**Run these in order:**

```powershell
# 1. Test connection and get correct DATABASE_URL
cd aura-api
python scripts/test_postgres_connection.py

# 2. Copy the DATABASE_URL it gives you to .env file
# Edit .env and paste the DATABASE_URL

# 3. Initialize database
python scripts/init_db.py

# 4. Start backend
uvicorn app.main:app --reload --port 8000
```

---

## 💡 Still Having Issues?

1. **Run the connection test script first:**
   ```powershell
   python scripts/test_postgres_connection.py
   ```

2. **Check the error message carefully** - it usually tells you what's wrong

3. **Common mistakes:**
   - Wrong password (most common!)
   - PostgreSQL not running
   - Database name typo (`aura_db` vs `aura_delhi`)
   - Username typo (`postgres` vs `postgreSQL`)

4. **Last resort - Reset PostgreSQL password:**
   ```powershell
   psql -U postgres
   ALTER USER postgres PASSWORD 'newpassword';
   \q
   ```
   Then update `.env` with new password.

---

**After fixing the connection, run `python scripts/init_db.py` and you'll be all set! 🎉**
