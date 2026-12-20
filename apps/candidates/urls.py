from django.urls import path

from . import views

urlpatterns = [
    path(
        "forms/<uuid:form_id>/candidates/",
        views.list_form_candidates,
        name="form-candidates",
    ),
    path(
        "forms/<uuid:form_id>/candidates/<int:candidate_id>/",
        views.candidate_details,
        name="candidate-details",
    ),
    path(
    "csv/imports/<int:import_id>/candidates/",
    views.list_csv_candidates,
    name="csv-candidate-list",
    ),
    path(
        "csv/imports/<int:import_id>/candidates/<int:candidate_id>/",
        views.csv_candidate_details,
        name="csv-candidate-details",
    ),
]