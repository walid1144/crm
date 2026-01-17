import models
from database import SessionLocal
from modules.crm.models import CRMContact
from modules.finance.accounting_models import AccountAccount
from sqlalchemy import text

def migrate_contacts():
    db = SessionLocal()
    try:
        # 1. Configuration
        config = {
            "customer": {"parent_code": "106", "type": "receivable", "field": "receivable_account_id"},
            "vendor": {"parent_code": "205", "type": "payable", "field": "payable_account_id"}
        }

        # 2. Get all contacts missing their specific account
        contacts = db.query(CRMContact).all()
        
        for contact in contacts:
            if contact.contact_type not in config:
                continue
                
            cfg = config[contact.contact_type]
            target_field = cfg["field"]
            
            # Skip if already linked
            if getattr(contact, target_field):
                continue
                
            print(f"Processing {contact.contact_type}: {contact.name}")
            
            # 3. Check if an account already exists by name & code prefix (from previous naive logic)
            existing_acc = db.query(AccountAccount).filter(
                AccountAccount.tenant_id == contact.tenant_id,
                AccountAccount.name == contact.name,
                AccountAccount.code.like(f"{cfg['parent_code']}%")
            ).first()
            
            if existing_acc:
                print(f"  Found existing account: {existing_acc.code}. Linking...")
                setattr(contact, target_field, existing_acc.id)
                db.commit()
                continue
                
            # 4. Create new account if none found
            parent_acc = db.query(AccountAccount).filter(
                AccountAccount.tenant_id == contact.tenant_id,
                AccountAccount.code == cfg["parent_code"]
            ).first()
            
            if not parent_acc:
                print(f"  WARNING: Parent account {cfg['parent_code']} not found for tenant {contact.tenant_id}")
                continue
                
            # Find next code
            prefix = cfg["parent_code"]
            existing_sub_codes = db.query(AccountAccount.code).filter(
                AccountAccount.tenant_id == contact.tenant_id,
                AccountAccount.code.like(f"{prefix}%"),
                AccountAccount.code != prefix
            ).all()
            
            max_suffix = 0
            for (code,) in existing_sub_codes:
                if len(code) == 6 and code.startswith(prefix):
                    try:
                        suffix = int(code[3:])
                        if suffix > max_suffix:
                            max_suffix = suffix
                    except:
                        pass
            
            next_suffix = max_suffix + 1
            new_code = f"{prefix}{str(next_suffix).zfill(3)}"
            
            new_account = AccountAccount(
                tenant_id=contact.tenant_id,
                code=new_code,
                name=contact.name,
                name_ar=contact.name,
                account_type=cfg["type"],
                parent_id=parent_acc.id,
                currency="EGP",
                reconcile=True,
                is_active=True
            )
            db.add(new_account)
            db.commit()
            db.refresh(new_account)
            
            setattr(contact, target_field, new_account.id)
            db.commit()
            print(f"  Created and linked new account: {new_code}")

        print("Migration completed successfully.")

    except Exception as e:
        print(f"Migration FAILED: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    migrate_contacts()
