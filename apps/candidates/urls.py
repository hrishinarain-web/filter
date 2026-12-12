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
]