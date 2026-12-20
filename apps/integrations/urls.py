from django.urls import path

from . import views

urlpatterns = [
    path(
        "google/connect/",
        views.google_connect,
        name="google-connect",
    ),
    path(
        "google/callback/",
        views.google_callback,
        name="google-callback",
    ),
    path(
        "google/forms/register/",
        views.register_google_form,
        name="google-form-register",
    ),
    path(
        "google/forms/<uuid:form_id>/sync/",
        views.sync_google_form,
        name="google-form-sync",
    ),
    path(
        "google/forms/",
        views.list_google_forms,
        name="google-forms-list",
    ),
    path(
        "google/picker/token/",
        views.google_picker_token,
        name="google-picker-token"
    ),
    path(
        "google/forms/<uuid:form_id>/progress/",
        views.google_form_sync_progress,
        name="google-form-sync-progress",
    ),
    path(
        "csv/import/",
        views.upload_csv_import,
        name="csv-import-upload",
    ),
    path(
        "csv/imports/",
        views.list_csv_imports, 
        name="csv-import-list",
    ),


]