from django.urls import path
from .views import analyze_page_view,job_seeker_profile_view,job_seeker_resumes_view,make_primary_resume_view
    


urlpatterns = [
    path("analyze-page/",
        analyze_page_view,
        name="analyze-page"
    ),
    path(
        "profile/",
        job_seeker_profile_view,
        name="job-seeker-profile",
    ),
    path("resumes/", job_seeker_resumes_view, name="job-seeker-resumes"),
    path(
        "resumes/<int:resume_id>/make-primary/",
        make_primary_resume_view,
        name="make-primary-resume",
    ),
]