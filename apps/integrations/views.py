
import logging
import secrets
from django.conf import settings
from django.shortcuts import redirect
from urllib.parse import urlencode
from google.auth.exceptions import RefreshError
from django.utils.crypto import constant_time_compare

from rest_framework import status
from rest_framework.decorators import (
    api_view,
    permission_classes,
)
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from .services.oauth_service import refresh_google_access_token


from .services.sync_service import sync_form_responses
from .models import GoogleIntegration, FormSource
from .services.forms_service import fetch_form_metadata
import re
from .services.oauth_service import (
    build_google_authorization_url,
    exchange_authorization_code,
)
from .services.token_encryption import encrypt_token





from .models import CSVImport


from rest_framework.decorators import parser_classes
from rest_framework.parsers import MultiPartParser, FormParser

from .models import CSVImport
from .services.csv_import_service import import_csv_responses

logger = logging.getLogger(__name__)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def google_connect(request):
    """
    Start Google OAuth for the authenticated user.
    """

    # authorization_url, state = build_google_authorization_url()

    # # Bind OAuth state to the authenticated user's session.
    # request.session["google_oauth_state"] = state
    # request.session.modified = True


    authorization_url, state, code_verifier = (
        build_google_authorization_url()
    )

    request.session["google_oauth_state"] = state
    request.session["google_code_verifier"] = code_verifier

    request.session.modified = True

    return Response({
        "authorization_url": authorization_url
    })


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def google_callback(request):
    """
    Handle Google's OAuth callback.
    """

    error = request.query_params.get("error")

    if error:
        request.session.pop("google_oauth_state", None)

        return Response(
            {"error": "Google authorization was denied."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    code = request.query_params.get("code")
    received_state = request.query_params.get("state")
    expected_state = request.session.get("google_oauth_state")
    code_verifier = request.session.get("google_code_verifier")

    if not code or not received_state or not expected_state:
        return Response(
            {"error": "Missing OAuth code or state."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if not constant_time_compare(received_state, expected_state):
        return Response(
            {"error": "Invalid OAuth state."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    # OAuth state is single-use.
    request.session.pop("google_oauth_state", None)
    request.session.pop("google_code_verifier", None)

    try:
        result = exchange_authorization_code(
            code=code,
            state=received_state,
            code_verifier=code_verifier
        )

        credentials = result["credentials"]

        existing_integration = GoogleIntegration.objects.filter(
            user=request.user,
            google_account_id=result["google_account_id"],
        ).first()

        refresh_token = credentials.refresh_token

        if refresh_token:
            encrypted_refresh_token = encrypt_token(refresh_token)

        elif existing_integration:
            encrypted_refresh_token = (
                existing_integration.refresh_token_encrypted
            )

        else:
            return Response(
                {
                    "error": (
                        "Google did not provide a refresh token. "
                        "Please reconnect and grant offline access."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        integration, created = GoogleIntegration.objects.update_or_create(
            user=request.user,
            google_account_id=result["google_account_id"],
            defaults={
                "google_email": result["google_email"],
                "refresh_token_encrypted": encrypted_refresh_token,
                "scopes": result["scopes"],
                "is_active": True,
            },
        )

        frontend_url = settings.FRONTEND_URL.rstrip("/")

        query = urlencode({
            "google_connected": "true",
        })

        return redirect(f"{frontend_url}/?{query}")

    except Exception:
        logger.exception("Google OAuth callback failed.")

        return Response(
            {"error": "Unable to complete Google authorization."},
            status=status.HTTP_400_BAD_REQUEST,
        )




@api_view(["POST"])
@permission_classes([IsAuthenticated])
def register_google_form(request):
    """
    Register a Google Form for resume ingestion.
    """

    google_form_url = request.data.get("google_form_url", "").strip()

    if not google_form_url:
        return Response(
            {"error": "Google Form URL is required."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    # Extract the form ID from the Google Forms URL.
    match = re.match(
        r"^https://docs\.google\.com/forms/d/([^/]+)/(?:edit|viewform)",
        google_form_url,
    )

    if not match:
        return Response(
            {"error": "Invalid Google Forms URL."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    google_form_id = match.group(1)

    # Find the authenticated user's active Google integration.
    # integration = GoogleIntegration.objects.filter(
    #     user=request.user,
    #     is_active=True,
    # ).first()

    integration = GoogleIntegration.objects.filter(
        user=request.user,
        is_active=True
    ).order_by("-updated_at").first()

    if not integration:
        return Response(
            {"error": "Please connect your Google account first."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    try:
        # Check whether this form is already registered.
        existing_form = FormSource.objects.filter(
            integration=integration,
            google_form_id=google_form_id,
        ).first()

        if existing_form:
            return Response(
                {
                    "message": "Form is already registered.",
                    "form_id": str(existing_form.id),
                    "title": existing_form.title,
                },
                status=status.HTTP_200_OK,
            )

        # Fetch and validate metadata using Google Drive.
        metadata = fetch_form_metadata(
            integration,
            google_form_id,
        )

        # Create the FormSource record.
        form_source = FormSource.objects.create(
            integration=integration,
            google_form_id=metadata["google_form_id"],
            title=metadata["title"],
        )

        return Response(
            {
                "message": "Google Form registered successfully.",
                "form_id": str(form_source.id),
                "google_form_id": form_source.google_form_id,
                "title": form_source.title,
                "sync_status": form_source.sync_status,
            },
            status=status.HTTP_201_CREATED,
        )

    except Exception:
        logger.exception("Google Form registration failed.")

        return Response(
            {"error": "Unable to register Google Form. Check access and permissions."},
            status=status.HTTP_400_BAD_REQUEST,
        )





@api_view(["POST"])
@permission_classes([IsAuthenticated])
def sync_google_form(request, form_id):
    """
    Trigger resume synchronization for a registered Google Form.
    """

    # Only allow the owner of the Google integration to sync this form.
    form_source = FormSource.objects.filter(
        id=form_id,
        integration__user=request.user,
    ).select_related("integration").first()

    if not form_source:
        return Response(
            {"error": "Google Form not found."},
            status=status.HTTP_404_NOT_FOUND,
        )

    if not form_source.is_active:
        return Response(
            {"error": "This Google Form is inactive."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if form_source.sync_status == FormSource.SyncStatus.SYNCING:
        return Response(
            {"error": "This Google Form is already syncing."},
            status=status.HTTP_409_CONFLICT,
        )

    try:
        stats = sync_form_responses(form_source)

        return Response(
            {
                "message": "Google Form synchronization completed.",
                "form_id": str(form_source.id),
                "sync_status": form_source.sync_status,
                "stats": stats,
            },
            status=status.HTTP_200_OK,
        )

    except RefreshError as exc:
        logger.exception(
            "Google Form synchronization failed. Form ID: %s",
            form_id,
        )

        if "invalid_grant" in str(exc).lower():
            return Response(
                {
                    "error": "Google authorization has expired or been revoked.",
                    "reauthorization_required": True,
                    "sync_status": FormSource.SyncStatus.FAILED,
                },
                status=status.HTTP_401_UNAUTHORIZED,
            )

        return Response(
            {
                "error": "Google Form synchronization failed.",
                "sync_status": FormSource.SyncStatus.FAILED,
            },
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )

    except Exception:
        logger.exception(
            "Google Form synchronization failed. Form ID: %s",
            form_id,
        )

        return Response(
            {
                "error": "Google Form synchronization failed.",
                "sync_status": FormSource.SyncStatus.FAILED,
            },
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )  


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def google_form_sync_progress(request, form_id):
    """
    Return the current synchronization progress for a Google Form.
    """

    form_source = FormSource.objects.filter(
        id=form_id,
        integration__user=request.user,
    ).first()

    if not form_source:
        return Response(
            {"error": "Google Form not found."},
            status=status.HTTP_404_NOT_FOUND,
        )

    return Response({
        "form_id": str(form_source.id),
        "sync_status": form_source.sync_status,
        "sync_stage": form_source.sync_stage,
        "sync_total": form_source.sync_total,
        "sync_processed": form_source.sync_processed,
        "sync_skipped": form_source.sync_skipped,
        "sync_error": form_source.last_sync_error,
    })

# @api_view(["GET"])
# @permission_classes([IsAuthenticated])
# def list_google_forms(request):
#     """
#     Return all Google Forms registered by the authenticated user.
#     """

#     forms = FormSource.objects.filter(
#         integration__user=request.user
#     ).select_related("integration").order_by("-created_at")

#     data = []

#     for form in forms:
#         data.append({
#             "form_id": str(form.id),
#             "title": form.title,
#             "is_active": form.is_active,
#             "sync_status": form.sync_status,
#             "last_synced_at": form.last_synced_at,
#             "created_at": form.created_at,
#         })

#     return Response({
#         "total_forms": len(data),
#         "forms": data,
#     })



@api_view(["GET"])
@permission_classes([IsAuthenticated])
def list_google_forms(request):
    """
    Return the user's registered Google Forms and Google account status.
    """

    integration = GoogleIntegration.objects.filter(
        user=request.user,
        is_active=True,
    ).exclude(
        refresh_token_encrypted__isnull=True,
    ).exclude(
        refresh_token_encrypted="",
    ).order_by("-updated_at").first()

    forms = FormSource.objects.filter(
        integration__user=request.user
    ).select_related("integration").order_by("-created_at")

    data = []

    for form in forms:
        data.append({
            "form_id": str(form.id),
            "title": form.title,
            "is_active": form.is_active,
            "sync_status": form.sync_status,
            "last_synced_at": form.last_synced_at,
            "created_at": form.created_at,
        })

    return Response({
        "google_account": {
            "connected": integration is not None,
            "email": integration.google_email if integration else None,
        },
        "total_forms": len(data),
        "forms": data,
    })







@api_view(["GET"])
@permission_classes([IsAuthenticated])
def google_picker_token(request):
    integration = GoogleIntegration.objects.filter(
        user=request.user,
        is_active=True
    ).order_by("-updated_at").first()

    if not integration or not integration.refresh_token_encrypted:
        return Response(
            {"error": "Google account is not connected."},
            status=status.HTTP_400_BAD_REQUEST
        )

    try:
        credentials = refresh_google_access_token(
            integration.refresh_token_encrypted
        )

        return Response({
            "access_token": credentials.token,
            "expires_at": credentials.expiry.isoformat()
            if credentials.expiry else None
        })

    except RefreshError as exc:
        if "invalid_grant" in str(exc).lower():
            logger.warning(
                "Google refresh token is no longer valid for user %s",
                request.user.id,
            )

            return Response(
                {
                    "error": "Google authorization has expired or been revoked.",
                    "reauthorization_required": True,
                },
                status=status.HTTP_401_UNAUTHORIZED,
            )

        logger.exception("Google token refresh failed.")

        return Response(
            {"error": "Unable to generate Google access token."},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )

    except Exception:
        logger.exception("Unexpected Google Picker token error.")

        return Response(
            {"error": "Unable to generate Google access token."},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
   
        )







@api_view(["POST"])
@permission_classes([IsAuthenticated])
@parser_classes([MultiPartParser, FormParser])
def upload_csv_import(request):
    uploaded_file = request.FILES.get("file")

    if not uploaded_file:
        return Response(
            {"error": "Please upload a CSV file."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if not uploaded_file.name.lower().endswith(".csv"):
        return Response(
            {"error": "Only CSV files are allowed."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if uploaded_file.size > 5 * 1024 * 1024:
        return Response(
            {"error": "CSV file cannot exceed 5 MB."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    csv_import = CSVImport.objects.create(
        user=request.user,
        original_filename=uploaded_file.name,
    )

    try:
        stats = import_csv_responses(csv_import, uploaded_file)

        return Response(
            {
                "import_id": str(csv_import.id),
                "status": csv_import.status,
                "filename": csv_import.original_filename,
                "stats": stats,
            },
            status=status.HTTP_200_OK,
        )

    except Exception as exc:
        return Response(
            {
                "import_id": str(csv_import.id),
                "status": csv_import.status,
                "error": str(exc),
            },
            status=status.HTTP_400_BAD_REQUEST,
        )



@api_view(["GET"])
@permission_classes([IsAuthenticated])
def list_csv_imports(request):
    imports = CSVImport.objects.filter(
        user=request.user
    ).order_by("-created_at")

    data = [
        {
            "import_id": str(csv_import.id),
            "filename": csv_import.original_filename,
            "status": csv_import.status,
            "total_rows": csv_import.total_rows,
            "processed_rows": csv_import.processed_rows,
            "skipped_rows": csv_import.skipped_rows,
            "created_at": csv_import.created_at,
            "updated_at": csv_import.updated_at,
        }
        for csv_import in imports
    ]

    return Response({
        "total_imports": len(data),
        "imports": data,
    })