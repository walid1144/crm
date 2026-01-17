from fastapi import FastAPI, Depends, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List, Optional
from uuid import UUID
from datetime import datetime
import models, database
from modules.auth.router import router as auth_router
from modules.core.router import router as core_router
from modules.crm.router import router as crm_router
from modules.finance.router import router as finance_router
from modules.inventory.router import router as inventory_router
from modules.website.router import router as website_router
from modules.hr.router import router as hr_router
from modules.pos.router import router as pos_router
from modules.projects.router import router as projects_router
from modules.sales.router import router as sales_router
from modules.purchase.router import router as purchase_router
from modules.reports.router import router as reports_router
from modules.calendar.router import router as calendar_router
from modules.finance.accounting_router import router as accounting_router
from modules.auth.dependencies import get_current_user
import os

# Create static directory if not exists
os.makedirs("static/logos", exist_ok=True)

# Create tables
models.Base.metadata.create_all(bind=database.engine)

app = FastAPI()

# Mount static files
app.mount("/static", StaticFiles(directory="static"), name="static")

# CORS
origins = [
    "http://localhost:3000",
    "http://localhost:5173", # Vite default
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Allow all for dev debugging
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(core_router)
app.include_router(crm_router)
app.include_router(finance_router)
app.include_router(inventory_router)
app.include_router(website_router)
app.include_router(hr_router)
app.include_router(pos_router)
app.include_router(projects_router)
app.include_router(sales_router)
app.include_router(purchase_router)
app.include_router(reports_router)
app.include_router(calendar_router)
app.include_router(accounting_router)

# Pydantic Schemas
class TenantCreate(BaseModel):
    name: str
    plan: str = "basic"

class UserCreate(BaseModel):
    email: str
    password: str
    role: str = "admin"

class ContactCreate(BaseModel):
    name: str
    email: str
    phone: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    tags: Optional[str] = None
    status: str = "lead"

class ContactResponse(BaseModel):
    id: UUID
    name: str
    email: str
    phone: Optional[str]
    address: Optional[str]
    city: Optional[str]
    state: Optional[str]
    tags: Optional[str]
    status: str
    created_at: Optional[datetime]
    
    class Config:
        orm_mode = True

class NoteCreate(BaseModel):
    content: str

class NoteResponse(BaseModel):
    id: UUID
    content: str
    user_id: UUID
    contact_id: UUID
    created_at: datetime

    class Config:
        orm_mode = True




# Agent / E-Invoicing Routes
@app.post("/upload")
async def upload_file(file: UploadFile = File(...)):
    file_location = f"static/uploads/{file.filename}"
    with open(file_location, "wb+") as file_object:
        shutil.copyfileobj(file.file, file_object)
    
    # Construct full URL (assuming localhost:8000 for now, ideally use env var)
    url = f"http://localhost:8000/{file_location}" 
    return {"url": url}

@app.get("/")
def read_root():
    return {"message": "OmniBusiness API is running"}

# Reload trigger 3
