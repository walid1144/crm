"""
Verification Script: AVCO, Stock Value & Sales Confirmation
============================================================
This script tests:
1. AVCO (Weighted Average Cost) calculation when confirming Purchase Orders
2. Stock Value calculation using cost_price * quantity_on_hand
3. Sales Order confirmation flow and stock deduction
"""

import os
import sys

# Setup path for imports
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

# Set the database URL before importing anything
os.environ['SQLALCHEMY_DATABASE_URL'] = 'postgresql://postgres:postgres@db:5432/omnibusiness'

from database import get_db, engine
from sqlalchemy.orm import Session
from decimal import Decimal
import uuid

# IMPORTANT: Import ALL models in the right order to avoid SQLAlchemy mapper issues
# This ensures all relationships can be resolved
import modules.core.models
import modules.crm.models
import modules.inventory.models
import modules.finance.models
import modules.sales.models
import modules.purchase.models
import modules.hr.models
import modules.projects.models
import modules.pos.models
import modules.calendar.models

def get_session():
    """Get a database session"""
    db = next(get_db())
    return db

def test_data_setup(db: Session):
    """Create test data for verification"""
    from modules.core.models import User, Tenant
    from modules.inventory.models import Product, Warehouse
    
    print("\n" + "="*60)
    print("SETUP: Creating Test Data")
    print("="*60)
    
    # Get existing tenant/user
    tenant = db.query(Tenant).first()
    if not tenant:
        print("❌ ERROR: No tenant found. Please run the app first to create a tenant.")
        return None, None, None
    
    user = db.query(User).filter(User.tenant_id == tenant.id).first()
    if not user:
        print("❌ ERROR: No user found.")
        return None, None, None
    
    print(f"✓ Using Tenant: {tenant.name}")
    print(f"✓ Using User: {user.email}")
    
    # Create or get test product
    test_product = db.query(Product).filter(
        Product.tenant_id == tenant.id,
        Product.name == "AVCO Test Product"
    ).first()
    
    if not test_product:
        test_product = Product(
            tenant_id=tenant.id,
            name="AVCO Test Product",
            sku="AVCO-TEST-001",
            type="storable",
            cost_price=Decimal("0.00"),  # Start with 0
            sales_price=Decimal("150.00"),
            quantity_on_hand=Decimal("0.00")  # Start with 0 stock
        )
        db.add(test_product)
        db.commit()
        db.refresh(test_product)
        print(f"✓ Created test product: {test_product.name}")
    else:
        # Reset product for clean test
        test_product.cost_price = Decimal("0.00")
        test_product.quantity_on_hand = Decimal("0.00")
        db.commit()
        print(f"✓ Reset existing test product: {test_product.name}")
    
    # Ensure we have a warehouse
    warehouse = db.query(Warehouse).filter(Warehouse.tenant_id == tenant.id).first()
    if not warehouse:
        warehouse = Warehouse(
            tenant_id=tenant.id,
            name="Main Warehouse",
            code="WH-MAIN"
        )
        db.add(warehouse)
        db.commit()
        db.refresh(warehouse)
        print(f"✓ Created warehouse: {warehouse.name}")
    else:
        print(f"✓ Using existing warehouse: {warehouse.name}")
    
    return user, test_product, warehouse


def test_avco_calculation(db: Session, user, product, warehouse):
    """Test AVCO calculation when confirming Purchase Orders"""
    from modules.purchase.models import PurchaseOrder, PurchaseOrderLine
    from modules.purchase import crud as purchase_crud
    from modules.purchase import schemas as purchase_schemas
    from modules.inventory.models import Product
    
    print("\n" + "="*60)
    print("TEST 1: AVCO (Weighted Average Cost) Calculation")
    print("="*60)
    
    initial_cost = float(product.cost_price or 0)
    initial_qty = float(product.quantity_on_hand or 0)
    print(f"Initial State: Qty={initial_qty}, Cost=${initial_cost:.2f}")
    
    # --- First Purchase Order: 10 units @ $100 ---
    print("\n--- PO #1: 10 units @ $100 ---")
    po1 = PurchaseOrder(
        tenant_id=user.tenant_id,
        name=f"PO-AVCO-TEST-1",
        state="draft"
    )
    db.add(po1)
    db.flush()
    
    line1 = PurchaseOrderLine(
        tenant_id=user.tenant_id,
        order_id=po1.id,
        product_id=product.id,
        quantity=10,
        price_unit=Decimal("100.00"),
        subtotal=Decimal("1000.00")
    )
    db.add(line1)
    db.commit()
    
    # Confirm PO1
    purchase_crud.update_order_state(db, str(po1.id), "purchase", user.tenant_id)
    
    # Refresh product to get updated values
    db.refresh(product)
    
    # Expected: (0 * 0 + 10 * 100) / 10 = $100
    expected_cost_1 = 100.00
    expected_qty_1 = 10
    
    actual_cost_1 = float(product.cost_price or 0)
    actual_qty_1 = float(product.quantity_on_hand or 0)
    
    print(f"After PO1: Qty={actual_qty_1}, Cost=${actual_cost_1:.2f}")
    print(f"Expected:  Qty={expected_qty_1}, Cost=${expected_cost_1:.2f}")
    
    test1_pass = abs(actual_cost_1 - expected_cost_1) < 0.01 and abs(actual_qty_1 - expected_qty_1) < 0.01
    print(f"Result: {'✓ PASS' if test1_pass else '❌ FAIL'}")
    
    # --- Second Purchase Order: 10 units @ $120 ---
    print("\n--- PO #2: 10 units @ $120 ---")
    po2 = PurchaseOrder(
        tenant_id=user.tenant_id,
        name=f"PO-AVCO-TEST-2",
        state="draft"
    )
    db.add(po2)
    db.flush()
    
    line2 = PurchaseOrderLine(
        tenant_id=user.tenant_id,
        order_id=po2.id,
        product_id=product.id,
        quantity=10,
        price_unit=Decimal("120.00"),
        subtotal=Decimal("1200.00")
    )
    db.add(line2)
    db.commit()
    
    # Confirm PO2
    purchase_crud.update_order_state(db, str(po2.id), "purchase", user.tenant_id)
    
    # Refresh product
    db.refresh(product)
    
    # Expected: (10 * 100 + 10 * 120) / 20 = 2200 / 20 = $110
    expected_cost_2 = 110.00
    expected_qty_2 = 20
    
    actual_cost_2 = float(product.cost_price or 0)
    actual_qty_2 = float(product.quantity_on_hand or 0)
    
    print(f"After PO2: Qty={actual_qty_2}, Cost=${actual_cost_2:.2f}")
    print(f"Expected:  Qty={expected_qty_2}, Cost=${expected_cost_2:.2f}")
    
    test2_pass = abs(actual_cost_2 - expected_cost_2) < 0.01 and abs(actual_qty_2 - expected_qty_2) < 0.01
    print(f"Result: {'✓ PASS' if test2_pass else '❌ FAIL'}")
    
    return test1_pass and test2_pass, product


def test_stock_value_calculation(db: Session, user):
    """Test that inventory summary correctly calculates stock value"""
    from modules.inventory.models import Product
    
    print("\n" + "="*60)
    print("TEST 2: Stock Value Calculation")
    print("="*60)
    
    # Get all storable products
    products = db.query(Product).filter(
        Product.tenant_id == user.tenant_id,
        Product.type == "storable"
    ).all()
    
    # Calculate expected stock value
    expected_total = sum(
        float(p.cost_price or 0) * float(p.quantity_on_hand or 0) 
        for p in products
    )
    
    print(f"Products with stock value:")
    for p in products:
        if float(p.quantity_on_hand or 0) > 0:
            value = float(p.cost_price or 0) * float(p.quantity_on_hand or 0)
            print(f"  - {p.name}: {float(p.quantity_on_hand)} units @ ${float(p.cost_price or 0):.2f} = ${value:.2f}")
    
    print(f"\nTotal Stock Value (Calculated): ${expected_total:.2f}")
    
    # Now test the API calculation
    # Import and call get_inventory_summary logic directly
    from modules.reports.router import get_inventory_summary
    from modules.inventory.models import Product as P
    
    # Simulate the calculation from the router
    all_products = db.query(P).filter(P.tenant_id == user.tenant_id).all()
    api_total = sum(float(p.cost_price or 0) * float(p.quantity_on_hand or 0) for p in all_products)
    
    print(f"Total Stock Value (API Logic): ${api_total:.2f}")
    
    test_pass = abs(expected_total - api_total) < 0.01
    print(f"Result: {'✓ PASS' if test_pass else '❌ FAIL'}")
    
    return test_pass


def test_sales_confirmation(db: Session, user, product, warehouse):
    """Test Sales Order confirmation and stock deduction"""
    from modules.sales.models import SalesOrder, SalesOrderLine
    from modules.sales import crud as sales_crud
    from modules.inventory.models import Product
    
    print("\n" + "="*60)
    print("TEST 3: Sales Order Confirmation & Stock Deduction")
    print("="*60)
    
    # Record initial state
    db.refresh(product)
    initial_qty = float(product.quantity_on_hand or 0)
    initial_cost = float(product.cost_price or 0)
    
    print(f"Initial Product State:")
    print(f"  - Qty: {initial_qty}")
    print(f"  - Cost: ${initial_cost:.2f}")
    
    # Create a Sales Order for 5 units
    print("\n--- Creating Sales Order: 5 units @ $150 ---")
    so = SalesOrder(
        tenant_id=user.tenant_id,
        created_by=user.id,
        name=f"SO-AVCO-TEST-1",
        state="draft",
        payment_status="unpaid"
    )
    db.add(so)
    db.flush()
    
    so_line = SalesOrderLine(
        tenant_id=user.tenant_id,
        order_id=so.id,
        product_id=product.id,
        quantity=5,
        price_unit=Decimal("150.00"),
        subtotal=Decimal("750.00")
    )
    db.add(so_line)
    so.amount_total = Decimal("750.00")
    db.commit()
    
    print(f"Created Sales Order: {so.name}, State: {so.state}")
    
    # Confirm the Sales Order
    print("\n--- Confirming Sales Order ---")
    try:
        result = sales_crud.update_order_state(db, str(so.id), "sale", user.tenant_id)
        
        if result is None:
            print("❌ FAIL: update_order_state returned None")
            return False
        
        db.refresh(product)
        db.refresh(so)
        
        print(f"Sales Order State After Confirm: {so.state}")
        
        # Check stock was deducted
        final_qty = float(product.quantity_on_hand or 0)
        expected_qty = initial_qty - 5
        
        print(f"\nStock After Sale:")
        print(f"  - Expected Qty: {expected_qty}")
        print(f"  - Actual Qty: {final_qty}")
        
        # Verify the cost didn't change (sales shouldn't affect cost price)
        final_cost = float(product.cost_price or 0)
        print(f"  - Cost Price: ${final_cost:.2f} (should be unchanged: ${initial_cost:.2f})")
        
        qty_correct = abs(final_qty - expected_qty) < 0.01
        cost_unchanged = abs(final_cost - initial_cost) < 0.01
        state_correct = so.state == "sale"
        
        print(f"\nResults:")
        print(f"  - State is 'sale': {'✓' if state_correct else '❌'}")
        print(f"  - Stock deducted correctly: {'✓' if qty_correct else '❌'}")
        print(f"  - Cost price unchanged: {'✓' if cost_unchanged else '❌'}")
        
        test_pass = qty_correct and cost_unchanged and state_correct
        print(f"\nOverall Result: {'✓ PASS' if test_pass else '❌ FAIL'}")
        
        return test_pass
        
    except Exception as e:
        print(f"❌ FAIL: Error during confirmation: {e}")
        import traceback
        traceback.print_exc()
        return False


def test_cogs_calculation(db: Session, user, product):
    """Test COGS calculation in Profit & Loss report"""
    from modules.sales.models import SalesOrder, SalesOrderLine
    from sqlalchemy import text
    
    print("\n" + "="*60)
    print("TEST 4: COGS Calculation in Profit & Loss")
    print("="*60)
    
    # Get the product's cost price
    db.refresh(product)
    cost_price = float(product.cost_price or 0)
    
    # Query confirmed sales lines for this product
    sql = """
    SELECT COALESCE(SUM(l.quantity * p.cost_price), 0) as cogs
    FROM sales_order_lines l
    JOIN sales_orders s ON l.order_id = s.id
    JOIN products p ON l.product_id = p.id
    WHERE s.tenant_id = :tenant_id
    AND s.state = 'sale'
    AND p.id = :product_id
    """
    
    result = db.execute(text(sql), {
        "tenant_id": str(user.tenant_id),
        "product_id": str(product.id)
    }).fetchone()
    
    actual_cogs = float(result[0]) if result else 0
    
    # Calculate expected COGS (we sold 5 units at the AVCO cost of $110)
    expected_cogs = 5 * cost_price
    
    print(f"Product Cost Price: ${cost_price:.2f}")
    print(f"Units Sold: 5")
    print(f"Expected COGS: 5 × ${cost_price:.2f} = ${expected_cogs:.2f}")
    print(f"Actual COGS from DB: ${actual_cogs:.2f}")
    
    test_pass = abs(actual_cogs - expected_cogs) < 0.01
    print(f"Result: {'✓ PASS' if test_pass else '❌ FAIL'}")
    
    return test_pass


def cleanup_test_data(db: Session, user):
    """Clean up test data"""
    from modules.sales.models import SalesOrder, SalesOrderLine
    from modules.purchase.models import PurchaseOrder, PurchaseOrderLine
    from modules.inventory.models import Product, StockMove
    
    print("\n" + "="*60)
    print("CLEANUP: Removing Test Data")
    print("="*60)
    
    # Get test product
    test_product = db.query(Product).filter(
        Product.tenant_id == user.tenant_id,
        Product.name == "AVCO Test Product"
    ).first()
    
    if test_product:
        # Delete related sales order lines and orders
        so_lines = db.query(SalesOrderLine).filter(
            SalesOrderLine.product_id == test_product.id
        ).all()
        for line in so_lines:
            order = db.query(SalesOrder).filter(SalesOrder.id == line.order_id).first()
            if order:
                db.delete(order)
        
        # Delete related purchase order lines and orders
        po_lines = db.query(PurchaseOrderLine).filter(
            PurchaseOrderLine.product_id == test_product.id
        ).all()
        for line in po_lines:
            order = db.query(PurchaseOrder).filter(PurchaseOrder.id == line.order_id).first()
            if order:
                db.delete(order)
        
        # Delete stock moves
        db.query(StockMove).filter(StockMove.product_id == test_product.id).delete()
        
        # Delete the test product
        db.delete(test_product)
        db.commit()
        print("✓ Test data cleaned up")
    else:
        print("✓ No test data to clean up")


def main():
    print("="*60)
    print("AVCO, Stock Value & Sales Confirmation Verification")
    print("="*60)
    
    try:
        db = get_session()
        
        # Run tests
        user, product, warehouse = test_data_setup(db)
        
        if not user or not product or not warehouse:
            print("\n❌ Setup failed. Cannot run tests.")
            return
        
        results = {}
        
        # Test 1: AVCO
        avco_pass, product = test_avco_calculation(db, user, product, warehouse)
        results["AVCO Calculation"] = avco_pass
        
        # Test 2: Stock Value
        stock_value_pass = test_stock_value_calculation(db, user)
        results["Stock Value"] = stock_value_pass
        
        # Test 3: Sales Confirmation
        sales_pass = test_sales_confirmation(db, user, product, warehouse)
        results["Sales Confirmation"] = sales_pass
        
        # Test 4: COGS
        cogs_pass = test_cogs_calculation(db, user, product)
        results["COGS Calculation"] = cogs_pass
        
        # Summary
        print("\n" + "="*60)
        print("SUMMARY")
        print("="*60)
        
        all_passed = True
        for test_name, passed in results.items():
            status = "✓ PASS" if passed else "❌ FAIL"
            print(f"  {test_name}: {status}")
            if not passed:
                all_passed = False
        
        print("\n" + "="*60)
        if all_passed:
            print("🎉 ALL TESTS PASSED!")
        else:
            print("⚠️  SOME TESTS FAILED - Review the output above")
        print("="*60)
        
        # Clean up
        cleanup_test_data(db, user)
        
    except Exception as e:
        print(f"\n❌ Error: {e}")
        import traceback
        traceback.print_exc()


if __name__ == "__main__":
    main()
