from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path("admin/", admin.site.urls),

    path(
        "api/integrations/",
        include("apps.integrations.urls"),
    ),
    path("api/", include("apps.candidates.urls")),
    path("api/", include("apps.jobs.urls")),
    path("api/auth/", include("apps.accounts.urls")),
    path("api/copilot/", include("apps.copilot.urls")),
]