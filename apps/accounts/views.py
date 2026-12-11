from django.shortcuts import render


from django.contrib.auth import authenticate, login, logout, get_user_model
from django.middleware.csrf import get_token

from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

import secrets
import logging

from urllib.parse import urlencode

from django.conf import settings
from django.contrib.auth import get_user_model, login
from django.http import HttpResponseRedirect
from django.utils.crypto import constant_time_compare

from google_auth_oauthlib.flow import Flow
from googleapiclient.discovery import build

from .models import SocialAccount

User = get_user_model()


@api_view(["POST"])
@permission_classes([AllowAny])
def register(request):
    username = request.data.get("username", "").strip()
    email = request.data.get("email", "").strip().lower()
    password = request.data.get("password", "")

    if not username or not email or not password:
        return Response(
            {"error": "Username, email and password are required."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if User.objects.filter(username=username).exists():
        return Response(
            {"error": "Username already exists."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if User.objects.filter(email__iexact=email).exists():
        return Response(
            {"error": "Email already registered."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if len(password) < 8:
        return Response(
            {"error": "Password must contain at least 8 characters."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    user = User.objects.create_user(
        username=username,
        email=email,
        password=password,
    )

    return Response(
        {"message": "Account created successfully."},
        status=status.HTTP_201_CREATED,
    )


@api_view(["POST"])
@permission_classes([AllowAny])
def user_login(request):
    username = request.data.get("username", "").strip()
    password = request.data.get("password", "")

    user = authenticate(
        request,
        username=username,
        password=password,
    )

    if user is None:
        return Response(
            {"error": "Invalid username or password."},
            status=status.HTTP_401_UNAUTHORIZED,
        )

    login(request, user)

    return Response({
        "message": "Login successful.",
        "username": user.username,
        "email": user.email,
        "csrf_token": get_token(request),
    })


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def user_logout(request):
    logout(request)

    return Response({"message": "Logout successful."})


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def auth_status(request):
    return Response({
        "authenticated": True,
        "username": request.user.username,
        "email": request.user.email,
    })



logger = logging.getLogger(__name__)


def google_login(request):
    state = secrets.token_urlsafe(32)

    flow = Flow.from_client_config(
        {
            "web": {
                "client_id": settings.GOOGLE_CLIENT_ID,
                "client_secret": settings.GOOGLE_CLIENT_SECRET,
                "auth_uri": "https://accounts.google.com/o/oauth2/auth",
                "token_uri": "https://oauth2.googleapis.com/token",
            }
        },
        scopes=[
            "openid",
            "https://www.googleapis.com/auth/userinfo.email",
            "https://www.googleapis.com/auth/userinfo.profile",
        ],
        state=state,
    )

    flow.redirect_uri = settings.GOOGLE_LOGIN_REDIRECT_URI

    authorization_url, _ = flow.authorization_url(
        access_type="online",
        prompt="select_account",
    )

    request.session["google_login_state"] = state
    request.session["google_login_code_verifier"] = flow.code_verifier

    return HttpResponseRedirect(authorization_url)


def google_login_callback(request):
    error_url = settings.FRONTEND_URL + "/?auth=google-error"
    success_url = settings.FRONTEND_URL + "/?auth=google-success"

    if request.GET.get("error"):
        return HttpResponseRedirect(error_url)

    code = request.GET.get("code")
    received_state = request.GET.get("state")
    expected_state = request.session.pop("google_login_state", None)
    code_verifier = request.session.pop(
        "google_login_code_verifier", None
    )

    if (
        not code
        or not received_state
        or not expected_state
        or not code_verifier
        or not constant_time_compare(received_state, expected_state)
    ):
        return HttpResponseRedirect(error_url)

    try:
        flow = Flow.from_client_config(
            {
                "web": {
                    "client_id": settings.GOOGLE_CLIENT_ID,
                    "client_secret": settings.GOOGLE_CLIENT_SECRET,
                    "auth_uri": "https://accounts.google.com/o/oauth2/auth",
                    "token_uri": "https://oauth2.googleapis.com/token",
                }
            },
            scopes=[
                "openid",
                "https://www.googleapis.com/auth/userinfo.email",
                "https://www.googleapis.com/auth/userinfo.profile",
            ],
            state=received_state,
            code_verifier=code_verifier,
        )

        flow.redirect_uri = settings.GOOGLE_LOGIN_REDIRECT_URI
        flow.fetch_token(code=code)

        credentials = flow.credentials

        google_service = build(
            "oauth2",
            "v2",
            credentials=credentials,
            cache_discovery=False,
        )

        google_user = google_service.userinfo().get().execute()

        google_id = google_user["id"]
        email = google_user["email"].lower()

        if not google_user.get("verified_email"):
            return HttpResponseRedirect(error_url)

        User = get_user_model()

        social_account = SocialAccount.objects.select_related(
            "user"
        ).filter(
            provider="google",
            provider_user_id=google_id,
        ).first()

        if social_account:
            user = social_account.user

        else:
            user = User.objects.filter(
                email__iexact=email
            ).first()

            if user is None:
                username_base = email.split("@")[0]
                username = username_base
                counter = 1

                while User.objects.filter(username=username).exists():
                    username = f"{username_base}{counter}"
                    counter += 1

                user = User.objects.create_user(
                    username=username,
                    email=email,
                )

            SocialAccount.objects.create(
                user=user,
                provider="google",
                provider_user_id=google_id,
                email=email,
            )

        login(request, user)
        get_token(request)

        return HttpResponseRedirect(success_url)

    except Exception:
        logger.exception("Google login failed.")
        return HttpResponseRedirect(error_url)