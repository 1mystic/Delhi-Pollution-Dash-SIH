"""
PostgreSQL Connection Test Script
Run this to find your PostgreSQL username and test connection
"""
import os
import getpass

print("=" * 60)
print("PostgreSQL Connection Helper")
print("=" * 60)

# Get current Windows username
windows_user = os.getenv('USERNAME') or os.getenv('USER') or getpass.getuser()
print(f"\n📌 Your Windows Username: {windows_user}")

print("\n" + "=" * 60)
print("PostgreSQL Connection Options:")
print("=" * 60)

print("\n1️⃣  DEFAULT OPTION (Most Common):")
print(f"   Username: postgres")
print(f"   Password: [the password you set during installation]")
print(f"   Database: aura_db")
print(f"\n   DATABASE_URL:")
print(f"   postgresql://postgres:YOUR_PASSWORD@localhost:5432/aura_db")

print("\n2️⃣  WINDOWS USERNAME OPTION:")
print(f"   Username: {windows_user}")
print(f"   Password: [the password you set]")
print(f"   Database: aura_db")
print(f"\n   DATABASE_URL:")
print(f"   postgresql://{windows_user}:YOUR_PASSWORD@localhost:5432/aura_db")

print("\n" + "=" * 60)
print("🔧 Testing Connection...")
print("=" * 60)

# Try to import psycopg
try:
    import psycopg
    print("✅ psycopg package is installed")
except ImportError:
    print("❌ psycopg not found. Install with: pip install 'psycopg[binary]'")
    exit(1)

# Test connections
passwords_to_try = []
print("\n💡 Enter the password you set during PostgreSQL installation:")
password = getpass.getpass("Password: ")

test_configs = [
    ("postgres", password, "Default postgres user"),
    (windows_user, password, f"Windows user ({windows_user})"),
]

print("\n🔍 Testing connections...\n")

success = False
working_url = None

for username, pwd, description in test_configs:
    url = f"postgresql://{username}:{pwd}@localhost:5432/postgres"
    try:
        conn = psycopg.connect(url)
        print(f"✅ SUCCESS: {description}")
        print(f"   Username: {username}")
        print(f"   Connection: OK")
        
        # Check if aura_db exists
        cursor = conn.cursor()
        cursor.execute("SELECT 1 FROM pg_database WHERE datname='aura_db'")
        db_exists = cursor.fetchone()
        
        if db_exists:
            print(f"   Database 'aura_db': EXISTS ✅")
        else:
            print(f"   Database 'aura_db': NOT FOUND ⚠️")
            print(f"   Creating database 'aura_db'...")
            conn.autocommit = True
            cursor.execute("CREATE DATABASE aura_db")
            print(f"   Database created! ✅")
        
        cursor.close()
        conn.close()
        
        working_url = f"postgresql://{username}:{pwd}@localhost:5432/aura_db"
        success = True
        
        print(f"\n{'=' * 60}")
        print(f"✅ WORKING DATABASE_URL:")
        print(f"{'=' * 60}")
        print(f"{working_url}")
        print(f"{'=' * 60}")
        print(f"\n📝 Copy this to your .env file!")
        print(f"   File: aura-api/.env")
        print(f"   Line: DATABASE_URL={working_url}")
        
        break
        
    except Exception as e:
        print(f"❌ FAILED: {description}")
        print(f"   Error: {str(e)[:100]}")
        print()

if not success:
    print("\n" + "=" * 60)
    print("❌ Could not connect with any configuration")
    print("=" * 60)
    print("\n🔧 Troubleshooting Steps:")
    print("\n1. Check PostgreSQL is running:")
    print("   - Open Services (services.msc)")
    print("   - Look for 'postgresql-x64-17' service")
    print("   - Make sure it's running")
    print("\n2. Verify password:")
    print("   - Use the password you set during installation")
    print("   - Try resetting: ")
    print("     psql -U postgres")
    print("     ALTER USER postgres PASSWORD 'newpassword';")
    print("\n3. Check pg_hba.conf:")
    print("   - Location: C:\\Program Files\\PostgreSQL\\17\\data\\pg_hba.conf")
    print("   - Should have: host all all 127.0.0.1/32 md5")
    print("\n4. Port check:")
    print("   - Default: 5432")
    print("   - Check with: netstat -ano | findstr :5432")

print("\n" + "=" * 60)
print("Script Complete")
print("=" * 60)
