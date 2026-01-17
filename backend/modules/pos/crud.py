from sqlalchemy.orm import Session
from .models import POSConfig, POSSession, POSOrder, POSOrderLine
from datetime import datetime

def get_configs(db: Session, tenant_id: str):
    return db.query(POSConfig).filter(POSConfig.tenant_id == tenant_id, POSConfig.active == True).all()

def create_config(db: Session, tenant_id: str, config):
    db_config = POSConfig(tenant_id=tenant_id, name=config.name)
    db.add(db_config)
    db.commit()
    db.refresh(db_config)
    return db_config

def get_open_session(db: Session, tenant_id: str, user_id: str):
    return db.query(POSSession).filter(
        POSSession.tenant_id == tenant_id, 
        POSSession.user_id == user_id, 
        POSSession.state != 'closed'
    ).first()

def create_session(db: Session, tenant_id: str, user_id: str, session):
    db_session = POSSession(
        tenant_id=tenant_id,
        user_id=user_id,
        config_id=session.config_id,
        state="opened" # Skip opening control for MVP
    )
    db.add(db_session)
    db.commit()
    db.refresh(db_session)
    return db_session

def create_order(db: Session, tenant_id: str, order_data):
    # Create Order
    db_order = POSOrder(
        tenant_id=tenant_id,
        session_id=order_data.session_id,
        name=f"Order {datetime.now().strftime('%Y%m%d%H%M%S')}",
        amount_total=order_data.amount_total,
        state="paid" # Assume instant payment for MVP
    )
    db.add(db_order)
    db.flush() # Get ID

    # Create Lines
    for line in order_data.lines:
        db_line = POSOrderLine(
            tenant_id=tenant_id,
            order_id=db_order.id,
            product_id=line.product_id,
            qty=line.qty,
            price_unit=line.price_unit,
            price_subtotal=line.qty * line.price_unit
        )
        db.add(db_line)
    
    db.commit()
    db.refresh(db_order)
    return db_order
