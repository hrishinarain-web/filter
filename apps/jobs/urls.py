
from django.urls import path
from . import views

urlpatterns = [
    path("jobs/", views.create_job, name="create-job"),

    path(
        "forms/<uuid:form_id>/jobs/recent/",
        views.recent_job_searches,
        name="recent-job-searches",
    ),

    path(
        "forms/<uuid:form_id>/jobs/history/",
        views.job_search_history,
        name="job-search-history",
    ),
    # CSV job history
    path(
        "csv-imports/<int:import_id>/jobs/recent/",
        views.recent_csv_job_searches,
        name="recent-csv-job-searches",
    ),

    path(
        "csv-imports/<int:import_id>/jobs/history/",
        views.csv_job_search_history,
        name="csv-job-search-history",
    ),

    path(
        "jobs/<int:job_id>/results/",
        views.historical_job_results,
        name="historical-job-results",
    ),
]
