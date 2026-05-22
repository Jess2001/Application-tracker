from ninja.errors import HttpError
from tracker.models import Application, ApplicationType

class WorkflowService:
    @staticmethod
    def validate_application_type(app_type: str) -> None:
        """Validates that a string matches permitted ApplicationType enum choices."""
        valid_choices = [c.value for c in ApplicationType]
        if app_type not in valid_choices:
            raise HttpError(422, f"Invalid application_type. Choose from: {valid_choices}")

    @classmethod
    def update_draft_data(cls, application: Application, data: dict) -> Application:
        """Applies patch state mutations to editable workflow records dynamically."""
        if not application.can_edit:
            raise HttpError(
                400,
                f"Application with status '{application.status}' cannot be edited. "
                "Only Draft or Need More Information applications are editable.",
            )
        
        if "application_type" in data:
            cls.validate_application_type(data["application_type"])
            
        for field, value in data.items():
            setattr(application, field, value)
            
        application.save()
        return application