from sqlalchemy import Column, String, ForeignKey, DECIMAL, Text, TIMESTAMP, text, Boolean
from sqlalchemy.orm import relationship
import sqlalchemy.orm
from sqlalchemy.dialects.postgresql import UUID
from database import Base

from modules.core.models import Tenant, User
from modules.crm.models import CRMContact, Note, CRMTask, CRMAppointment
from modules.finance.models import ERPTransaction, Invoice, InvoiceItem
from modules.finance.accounting_models import AccountAccount, AccountMove, AccountMoveLine, AccountJournal, AccountTax, AccountPayment
from modules.inventory.models import Product, ProductCategory, Warehouse, StockMove
from modules.website.models import WebPage
from modules.hr.models import Employee, Department, JobPosition
from modules.pos.models import POSConfig, POSSession, POSOrder, POSOrderLine
from modules.projects.models import Project, ProjectStage, Task
from modules.calendar.models import CalendarEvent, CalendarAttendee, CalendarAlarm
from modules.purchase.models import PurchaseOrder, PurchaseOrderLine




