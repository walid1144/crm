from sqlalchemy.orm import Session
from .models import WebPage

def get_pages(db: Session, tenant_id: str):
    return db.query(WebPage).filter(WebPage.tenant_id == tenant_id).order_by(WebPage.created_at.desc()).all()

def get_page_by_slug(db: Session, tenant_id: str, slug: str):
    return db.query(WebPage).filter(WebPage.tenant_id == tenant_id, WebPage.slug == slug).first()

def create_page(db: Session, tenant_id: str, page):
    db_page = WebPage(
        tenant_id=tenant_id,
        slug=page.slug,
        title=page.title,
        content=page.content,
        is_published=page.is_published,
        seo_title=page.seo_title,
        seo_description=page.seo_description
    )
    db.add(db_page)
    db.commit()
    db.refresh(db_page)
    return db_page

def update_page(db: Session, page_id: str, page_update):
    db_page = db.query(WebPage).filter(WebPage.id == page_id).first()
    if db_page:
        if page_update.title is not None:
            db_page.title = page_update.title
        if page_update.content is not None:
            # SQLAlchemy might not detect JSON update in place, so assign fresh
            db_page.content = page_update.content
        if page_update.is_published is not None:
            db_page.is_published = page_update.is_published
        if page_update.seo_title is not None:
            db_page.seo_title = page_update.seo_title
        if page_update.seo_description is not None:
            db_page.seo_description = page_update.seo_description
        
        db.commit()
        db.refresh(db_page)
    return db_page
