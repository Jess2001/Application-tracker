from typing import List, Optional
from django.shortcuts import get_object_or_404
from ninja import Router
from ninja.errors import HttpError

from tracker.models import Application, ApplicationStatus, ApplicationType
from tracker.schemas import (
    ApplicationCreateSchema,
    ApplicationUpdateSchema,
    DecisionSchema,
    ApplicationOut,
    ApplicationListOut
)
from tracker.services import WorkflowService

# Using a Router object allows clean decoupled merging inside main core/urls.py file
router = Router()

@router.post("/applications", response=ApplicationOut, tags=["Applications"])
def create_application(request, payload: ApplicationCreateSchema):
    """Create a new draft application."""
    WorkflowService.validate_application_type(payload.application_type)
    app = Application.objects.create(**payload.dict())
    return app

@router.get("/applications", response=List[ApplicationListOut], tags=["Applications"])
def list_applications(request, status: Optional[str] = None):
    """List all applications, optionally filtered by status."""
    qs = Application.objects.all()
    if status:
        qs = qs.filter(status=status)
    return list(qs)

@router.get("/applications/{app_id}", response=ApplicationOut, tags=["Applications"])
def get_application(request, app_id: int):
    """Retrieve a single application's details."""
    app = get_object_or_404(Application, id=app_id)
    return app

@router.patch("/applications/{app_id}", response=ApplicationOut, tags=["Applications"])
def update_application(request, app_id: int, payload: ApplicationUpdateSchema):
    """Update a draft (or Need More Information) application."""
    app = get_object_or_404(Application, id=app_id)
    cleaned_data = payload.dict(exclude_none=True)
    return WorkflowService.update_draft_data(app, cleaned_data)

@router.post("/applications/{app_id}/submit", response=ApplicationOut, tags=["Workflow"])
def submit_application(request, app_id: int):
    """Submit a Draft or Need More Information application."""
    app = get_object_or_404(Application, id=app_id)
    try:
        app.submit()
    except ValueError as e:
        raise HttpError(400, str(e))
    return app

@router.post("/applications/{app_id}/start-review", response=ApplicationOut, tags=["Workflow"])
def start_review(request, app_id: int):
    """Move a Submitted application to Under Review."""
    app = get_object_or_404(Application, id=app_id)
    try:
        app.start_review()
    except ValueError as e:
        raise HttpError(400, str(e))
    return app

@router.post("/applications/{app_id}/decide", response=ApplicationOut, tags=["Workflow"])
def record_decision(request, app_id: int, payload: DecisionSchema):
    """Record a reviewer decision: Approved, Rejected, or Need More Information."""
    app = get_object_or_404(Application, id=app_id)
    try:
        app.record_decision(payload.decision, payload.comment)
    except ValueError as e:
        raise HttpError(400, str(e))
    return app

# ── Reference Endpoints ───────────────────────────────────────────────────────

@router.get("/reference/application-types", response=List[str], tags=["Reference"])
def get_application_types(request):
    return [c.value for c in ApplicationType]

@router.get("/reference/statuses", response=List[str], tags=["Reference"])
def get_statuses(request):
    return [c.value for c in ApplicationStatus]