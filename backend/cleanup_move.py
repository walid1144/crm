
from database import SessionLocal
import models
from modules.finance.accounting_models import AccountMove, AccountMoveLine, AccountPayment

def cleanup_duplicate():
    db = SessionLocal()
    try:
        # Target by REF string which we know from the dump
        move_ref = "Payment for Invoice 4cb89c15"
        print(f"Targeting moves with ref: {move_ref}")
        
        moves = db.query(AccountMove).filter(AccountMove.ref == move_ref).all()
        print(f"Found {len(moves)} moves to delete.")
        
        for move in moves:
            print(f"Deleting move: {move.id}")
            # Delete payments linked to this move
            db.query(AccountPayment).filter(AccountPayment.move_id == move.id).delete()
            # Delete lines linked to this move
            db.query(AccountMoveLine).filter(AccountMoveLine.move_id == move.id).delete()
            # Delete the move itself
            db.delete(move)
        
        db.commit()
        print("Cleanup successful and committed.")
            
    except Exception as e:
        db.rollback()
        print(f"Cleanup failed: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    cleanup_duplicate()
