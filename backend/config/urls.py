from django.contrib import admin
from django.urls import path
from tracker.api import api
from ninja import NinjaAPI
from tracker.apis import tracker_router

api = NinjaAPI(
    title="Workflow Tracker API", 
    version="1.0.0",
    description="Production-ready workflow processing engine for tracking application state entries."
)

api.add_router("/", tracker_router)

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', api.urls),
]