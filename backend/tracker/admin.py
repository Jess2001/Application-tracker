from django.contrib import admin
from django.core.exceptions import ValidationError
from django.contrib import messages
from .models import Application, ApplicationStatus


@admin.register(Application)
class ApplicationAdmin(admin.ModelAdmin):
    # ── Display Layout ────────────────────────────────────────────────────────
    list_display = [
        "tracking_number", 
        "applicant_name", 
        "company_name",
        "application_type", 
        "status", 
        "created_at",
    ]
    list_filter = ["status", "application_type", "created_at"]
    search_fields = ["tracking_number", "applicant_name", "company_name", "applicant_email"]
    
    # Base timestamp and read-only identity metrics
    base_readonly_fields = [
        "tracking_number", 
        "created_at", 
        "updated_at", 
        "submitted_at", 
        "reviewed_at"
    ]

    # ── Dynamic Control Overrides ─────────────────────────────────────────────
    
    def get_readonly_fields(self, request, obj=None):
        """
        Dynamically freezes the entire admin form if the application state 
        has already reached an immutable final outcome (Approved/Rejected).
        """
        if obj and obj.status in (ApplicationStatus.APPROVED, ApplicationStatus.REJECTED):
            # Return all model fields as read-only to lock down the record completely
            return [field.name for field in self.model._meta.fields]
        return self.base_readonly_fields

    def save_model(self, request, obj, form, change):
        """
        Safely captures our custom model full_clean() transition exceptions 
        and routes them as premium notification banners inside the admin workspace 
        instead of crashing out with a standard HTTP 500 track trace.
        """
        try:
            super().save_model(request, obj, form, change)
        except ValidationError as e:
            # Route model errors neatly to the client UI panel
            if hasattr(e, 'message_dict'):
                for field, errors in e.message_dict.items():
                    for error in errors:
                        self.message_user(request, f"Error on [{field}]: {error}", level=messages.ERROR)
            else:
                self.message_user(request, f"Workflow Restriction: {e.message}", level=messages.ERROR)