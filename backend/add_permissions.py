import sys
sys.path.insert(0, '/app')

from database import SessionLocal
from sqlalchemy import text

db = SessionLocal()

# Add columns
db.execute(text("ALTER TABLE users ADD COLUMN IF NOT EXISTS is_admin BOOLEAN DEFAULT FALSE;"))
db.execute(text("""
    ALTER TABLE users ADD COLUMN IF NOT EXISTS permissions JSONB DEFAULT 
    '{"crm": true, "sales": true, "purchase": true, "inventory": true, "projects": true, "hr": true, "pos": true, "reporting": true, "settings": true}'::jsonb;
"""))

# Set first user as admin
db.execute(text("UPDATE users SET is_admin = TRUE WHERE id = (SELECT id FROM users ORDER BY id LIMIT 1);"))

db.commit()
print("Columns added and first user set as admin!")
db.close()
