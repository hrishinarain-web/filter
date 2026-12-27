from django.urls import path
from .views import analyze_page_view

urlpatterns = [
    path("analyze-page/", analyze_page_view, name="analyze-page"),
]