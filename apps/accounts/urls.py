
from django.urls import path
from . import views

urlpatterns = [
    path("register/", views.register),
    path("login/", views.user_login),
    path("logout/", views.user_logout),
    path("me/", views.auth_status),
    path("google/", views.google_login),
    path("google/callback/", views.google_login_callback),
]
