from datetime import datetime
from typing import List, Optional

from django.shortcuts import get_object_or_404
from ninja import NinjaAPI, Schema
from ninja.errors import HttpError

from .models import Application, ApplicationStatus, ApplicationType

api = NinjaAPI(title="Workflow Tracker API", version="1.0.0")


# ── Schemas ───────────────────────────────────────────────────────────────────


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


# ── Helpers ───────────────────────────────────────────────────────────────────


def _validate_application_type(app_type: str):
    valid = [c.value for c in ApplicationType]
    if app_type not in valid:
        raise HttpError(422, f"Invalid application_type. Choose from: {valid}")


# ── Endpoints ─────────────────────────────────────────────────────────────────


@api.post("/applications", response=ApplicationOut, tags=["Applications"])
def create_application(request, payload: ApplicationCreateSchema):
    """Create a new draft application."""
    _validate_application_type(payload.application_type)
    app = Application.objects.create(**payload.dict())
    return app


@api.get("/applications", response=List[ApplicationListOut], tags=["Applications"])
def list_applications(request, status: Optional[str] = None):
    """List all applications, optionally filtered by status."""
    qs = Application.objects.all()
    if status:
        qs = qs.filter(status=status)
    return list(qs)


@api.get("/applications/{app_id}", response=ApplicationOut, tags=["Applications"])
def get_application(request, app_id: int):
    """Retrieve a single application's details."""
    app = get_object_or_404(Application, id=app_id)
    return app


@api.patch("/applications/{app_id}", response=ApplicationOut, tags=["Applications"])
def update_application(request, app_id: int, payload: ApplicationUpdateSchema):
    """Update a draft (or Need More Information) application."""
    app = get_object_or_404(Application, id=app_id)
    if not app.can_edit:
        raise HttpError(
            400,
            f"Application with status '{app.status}' cannot be edited. "
            "Only Draft or Need More Information applications are editable.",
        )
    data = payload.dict(exclude_none=True)
    if "application_type" in data:
        _validate_application_type(data["application_type"])
    for field, value in data.items():
        setattr(app, field, value)
    app.save()
    return app


@api.post("/applications/{app_id}/submit", response=ApplicationOut, tags=["Workflow"])
def submit_application(request, app_id: int):
    """Submit a Draft or Need More Information application."""
    app = get_object_or_404(Application, id=app_id)
    try:
        app.submit()
    except ValueError as e:
        raise HttpError(400, str(e))
    return app


@api.post("/applications/{app_id}/start-review", response=ApplicationOut, tags=["Workflow"])
def start_review(request, app_id: int):
    """Move a Submitted application to Under Review."""
    app = get_object_or_404(Application, id=app_id)
    try:
        app.start_review()
    except ValueError as e:
        raise HttpError(400, str(e))
    return app


@api.post("/applications/{app_id}/decide", response=ApplicationOut, tags=["Workflow"])
def record_decision(request, app_id: int, payload: DecisionSchema):
    """Record a reviewer decision: Approved, Rejected, or Need More Information."""
    app = get_object_or_404(Application, id=app_id)
    try:
        app.record_decision(payload.decision, payload.comment)
    except ValueError as e:
        raise HttpError(400, str(e))
    return app


# ── Reference endpoints ───────────────────────────────────────────────────────


@api.get("/reference/application-types", response=List[str], tags=["Reference"])
def get_application_types(request):
    return [c.value for c in ApplicationType]


@api.get("/reference/statuses", response=List[str], tags=["Reference"])
def get_statuses(request):
    return [c.value for c in ApplicationStatus]
