import uuid
from django.db import models
from django.core.exceptions import ValidationError
from django.utils import timezone

class ApplicationType(models.TextChoices):
    RECORDATION = "Recordation", "Recordation"
    RENEWAL = "Renewal", "Renewal"
    CHANGE_OF_OWNERSHIP = "Change of Ownership", "Change of Ownership"
    CHANGE_OF_NAME = "Change of Name", "Change of Name"
    DISCONTINUATION = "Discontinuation", "Discontinuation"


class ApplicationStatus(models.TextChoices):
    DRAFT = "Draft", "Draft"
    SUBMITTED = "Submitted", "Submitted"
    UNDER_REVIEW = "Under Review", "Under Review"
    NEED_MORE_INFORMATION = "Need More Information", "Need More Information"
    APPROVED = "Approved", "Approved"
    REJECTED = "Rejected", "Rejected"


def generate_tracking_number():
    """Generate a unique tracking number with standard corporate prefix layout."""
    uid = uuid.uuid4().hex[:8].upper()
    return f"APP-{uid}"


class Application(models.Model):
    tracking_number = models.CharField(
        max_length=20, unique=True, default=generate_tracking_number, editable=False
    )
    applicant_name = models.CharField(max_length=255)
    applicant_email = models.EmailField()
    company_name = models.CharField(max_length=255)
    application_type = models.CharField(max_length=50, choices=ApplicationType.choices)
    description = models.TextField(blank=True)
    status = models.CharField(
        max_length=30, choices=ApplicationStatus.choices, default=ApplicationStatus.DRAFT
    )
    reviewer_comment = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    submitted_at = models.DateTimeField(null=True, blank=True)
    reviewed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.tracking_number} — {self.applicant_name} ({self.status})"

    def clean(self):
        """
        Enforce strict model-level constraints. This automatically protects the application
        from database mutations via forms, the Django admin portal, and scripts.
        """
        super().clean()
        
        # Guardrail: Rejection or Info request MUST have a comment
        if self.status in (ApplicationStatus.REJECTED, ApplicationStatus.NEED_MORE_INFORMATION):
            if not self.reviewer_comment or not self.reviewer_comment.strip():
                raise ValidationError({
                    'reviewer_comment': "A reviewer comment is mandatory when rejecting or requesting more information."
                })

        # Guardrail: State Machine Rules for Modifications
        if self.pk:
            original = Application.objects.get(pk=self.pk)
            
            # 1. Approved and Rejected files are strictly immutable frozen artifacts
            if original.status in (ApplicationStatus.APPROVED, ApplicationStatus.REJECTED):
                raise ValidationError(f"Cannot modify application. It has already been finalized as '{original.status}'.")
            
            # 2. Prevent arbitrary status updates that don't pass through workflow paths
            if original.status != self.status:
                self._validate_state_transition(original.status, self.status)

    def save(self, *args, **kwargs):
        """Override save to trigger full data cleaning and validation protocols."""
        self.full_clean()  # Forces clean() to run before data touches the database
        super().save(*args, **kwargs)

    def _validate_state_transition(self, from_state, to_state):
        """Enforces workflow transition rules safely inside the persistence engine layer."""
        allowed_transitions = {
            ApplicationStatus.DRAFT: [ApplicationStatus.SUBMITTED],
            ApplicationStatus.SUBMITTED: [ApplicationStatus.UNDER_REVIEW],
            ApplicationStatus.UNDER_REVIEW: [
                ApplicationStatus.APPROVED, 
                ApplicationStatus.REJECTED, 
                ApplicationStatus.NEED_MORE_INFORMATION
            ],
            ApplicationStatus.NEED_MORE_INFORMATION: [ApplicationStatus.SUBMITTED],
        }
        
        valid_targets = allowed_transitions.get(from_state, [])
        if to_state not in valid_targets:
            raise ValidationError(
                f"Invalid workflow state transition: Cannot move directly from '{from_state}' to '{to_state}'."
            )

    # ── Workflow State Properties ─────────────────────────────────────────────

    @property
    def can_edit(self):
        return self.status in (ApplicationStatus.DRAFT, ApplicationStatus.NEED_MORE_INFORMATION)

    @property
    def can_submit(self):
        return self.status in (ApplicationStatus.DRAFT, ApplicationStatus.NEED_MORE_INFORMATION)

    @property
    def can_start_review(self):
        return self.status == ApplicationStatus.SUBMITTED

    @property
    def can_decide(self):
        return self.status == ApplicationStatus.UNDER_REVIEW

    # ── Workflow State Transition Actuators ───────────────────────────────────

    def submit(self):
        if not self.can_submit:
            raise ValueError(f"Cannot submit application with status '{self.status}'.")
        self.status = ApplicationStatus.SUBMITTED
        self.submitted_at = timezone.now()
        self.save()

    def start_review(self):
        if not self.can_start_review:
            raise ValueError(f"Cannot start review for application with status '{self.status}'.")
        self.status = ApplicationStatus.UNDER_REVIEW
        self.save()

    def record_decision(self, decision: str, comment: str = ""):
        if not self.can_decide:
            raise ValueError(f"Cannot record decision for application with status '{self.status}'.")
        
        # Delegate string logic safely to full_clean validation context
        self.status = decision
        self.reviewer_comment = comment
        if decision in (ApplicationStatus.APPROVED, ApplicationStatus.REJECTED, ApplicationStatus.NEED_MORE_INFORMATION):
            self.reviewed_at = timezone.now()
            
        try:
            self.save()
        except ValidationError as e:
            # Re-raise as ValueError to keep compatibility with your API endpoints catch-blocks
            raise ValueError(list(e.message_dict.values())[0][0] if hasattr(e, 'message_dict') else str(e))