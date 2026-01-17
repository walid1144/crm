import os
import sys

# Standard Path Setup
sys.path.insert(0, '/app')
os.environ['SQLALCHEMY_DATABASE_URL'] = 'postgresql://user:password@db:5432/omnidb'

from database import get_db
from modules.core.models import User
from modules.inventory.models import Product
from modules.purchase import crud as purchase_crud, schemas as purchase_schemas
import uuid

def verify_avco():
    """Verify AVCO Logic"""
    try:
        db = next(get_db())
        print("\n--- AVCO Verification Started ---\n")
        
        # 1. Get Tenant & User
        user = db.query(User).first()
        if not user:
            print("No user found.")
            return
        tenant_id = user.tenant_id
        
        # 2. Create Test Product with $10 Cost
        p_id = str(uuid.uuid4())
        print(f"Creating Product (Cost: $10.0, Qty: 0)")
        product = Product(
            id=p_id,
            tenant_id=tenant_id,
            name="AVCO Test Item",
            type="storable",
            sales_price=50.0,
            cost_price=10.0,
            quantity_on_hand=0.0 
        )
        db.add(product)
        db.commit()
        
        # 3. Create PO for 10 units @ $20
        print("\n[Step 1] Buying 10 units @ $20.0 (Current: 0 @ $10.0)")
        po_data = purchase_schemas.PurchaseOrderCreate(
            vendor_id=None,
            lines=[
                purchase_schemas.PurchaseOrderLineCreate(
                    product_id=p_id,
                    quantity=10.0,
                    price_unit=20.0,
                    description="Validating AVCO 1"
                )
            ]
        )
        po = purchase_crud.create_order(db, po_data, tenant_id)
        
        # 4. Confirm PO -> Should trigger AVCO
        # AVCO Calc: ((0 * 10) + (10 * 20)) / (0 + 10) = 200 / 10 = $20.0
        purchase_crud.update_order_state(db, str(po.id), "purchase", tenant_id)
        
        db.expire(product)
        db.refresh(product)
        print(f"   -> Result Cost: ${product.cost_price} (Expected: $20.0)")
        print(f"   -> Result Qty:  {product.quantity_on_hand} (Expected: 10.0)")
        
        if abs(float(product.cost_price or 0) - 20.0) < 0.01:
            print("   ✅ Step 1 Passed")
        else:
            print("   ❌ Step 1 FAILED!")

        # 5. Create 2nd PO for 10 units @ $30
        print("\n[Step 2] Buying 10 units @ $30.0 (Current: 10 @ $20.0)")
        po_data_2 = purchase_schemas.PurchaseOrderCreate(
            vendor_id=None,
            lines=[
                purchase_schemas.PurchaseOrderLineCreate(
                    product_id=p_id,
                    quantity=10.0,
                    price_unit=30.0, 
                    description="Validating AVCO 2"
                )
            ]
        )
        po2 = purchase_crud.create_order(db, po_data_2, tenant_id)
        
        # 6. Confirm PO 2
        # AVCO Calc: ((10 * 20) + (10 * 30)) / (10 + 10) = (200 + 300) / 20 = 500 / 20 = $25.0
        purchase_crud.update_order_state(db, str(po2.id), "purchase", tenant_id)
        
        db.expire(product)
        db.refresh(product)
        print(f"   -> Result Cost: ${product.cost_price} (Expected: $25.0)")
        print(f"   -> Result Qty:  {product.quantity_on_hand} (Expected: 20.0)")

        if abs(float(product.cost_price or 0) - 25.0) < 0.01:
            print("   ✅ Step 2 Passed")
        else:
            print("   ❌ Step 2 FAILED!")
            
        print("\n--- AVCO Verification Finished ---")

    except Exception as e:
        print(f"!!! Error: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    verify_avco()


if __name__ == "__main__":
    verify_avco()
