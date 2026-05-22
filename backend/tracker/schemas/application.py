from datetime import datetime
from typing import Optional
from ninja import Schema

class ApplicationCreateSchema(Schema):
    applicant_name: str
    applicant_email: str
    company_name: str
    application_type: str
    description: str = ""

class ApplicationUpdateSchema(Schema):
    applicant_name: Optional[str] = None
    applicant_email: Optional[str] = None
    company_name: Optional[str] = None
    application_type: Optional[str] = None
    description: Optional[str] = None

class DecisionSchema(Schema):
    decision: str
    comment: str = ""

class ApplicationOut(Schema):
    id: int
    tracking_number: str
    applicant_name: str
    applicant_email: str
    company_name: str
    application_type: str
    description: str
    status: str
    reviewer_comment: str
    created_at: datetime
    updated_at: datetime
    submitted_at: Optional[datetime]
    reviewed_at: Optional[datetime]
    can_edit: bool
    can_submit: bool
    can_start_review: bool
    can_decide: bool

class ApplicationListOut(Schema):
    id: int
    tracking_number: str
    applicant_name: str
    company_name: str
    application_type: str
    status: str
    created_at: datetime