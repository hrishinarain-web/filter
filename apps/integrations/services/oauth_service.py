
from django.conf import settings

from google_auth_oauthlib.flow import Flow
from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build

from .token_encryption import decrypt_token


# def get_google_oauth_flow(state=None):
#     """
#     Create a Google OAuth flow.
#     """

#     client_config = {
#         "web": {
#             "client_id": settings.GOOGLE_CLIENT_ID,
#             "client_secret": settings.GOOGLE_CLIENT_SECRET,
#             "auth_uri": "https://accounts.google.com/o/oauth2/auth",
#             "token_uri": "https://oauth2.googleapis.com/token",
#             "redirect_uris": [
#                 settings.GOOGLE_REDIRECT_URI
#             ],
#         }
#     }

#     flow = Flow.from_client_config(
#         client_config,
#         scopes=settings.GOOGLE_SCOPES,
#         state=state,
#     )

#     flow.redirect_uri = settings.GOOGLE_REDIRECT_URI

#     return flow



def get_google_oauth_flow(
    state=None,
    code_verifier=None,
    autogenerate_code_verifier=False,
):
    """
    Create a Google OAuth flow.
    """

    client_config = {
        "web": {
            "client_id": settings.GOOGLE_CLIENT_ID,
            "client_secret": settings.GOOGLE_CLIENT_SECRET,
            "auth_uri": "https://accounts.google.com/o/oauth2/auth",
            "token_uri": "https://oauth2.googleapis.com/token",
            "redirect_uris": [
                settings.GOOGLE_REDIRECT_URI
            ],
        }
    }

    flow = Flow.from_client_config(
        client_config,
        scopes=settings.GOOGLE_SCOPES,
        state=state,
        code_verifier=code_verifier,
        autogenerate_code_verifier=autogenerate_code_verifier,
    )

    flow.redirect_uri = settings.GOOGLE_REDIRECT_URI

    return flow


# def build_google_authorization_url():
#     """
#     Generate Google authorization URL.
#     """

#     flow = get_google_oauth_flow()

#     authorization_url, state = flow.authorization_url(
#         access_type="offline",
#         include_granted_scopes="true",
#         prompt="consent",
#     )

#     return authorization_url, state


def build_google_authorization_url():
    """
    Generate Google authorization URL and PKCE verifier.
    """

    flow = get_google_oauth_flow(
        autogenerate_code_verifier=True,
    )

    authorization_url, state = flow.authorization_url(
        access_type="offline",
        include_granted_scopes="true",
        prompt="consent",
    )

    return authorization_url, state, flow.code_verifier



# def exchange_authorization_code(code, state):
#     """
#     Exchange authorization code for Google credentials.
#     """

#     flow = get_google_oauth_flow(state=state)

#     flow.fetch_token(code=code)

#     credentials = flow.credentials

#     # if not credentials.refresh_token:
#     #     raise ValueError(
#     #         "Google did not provide a refresh token. "
#     #         "Please reconnect your Google account."
#     #     )

#     # Retrieve the Google account identity.
#     oauth_service = build(
#         "oauth2",
#         "v2",
#         credentials=credentials,
#         cache_discovery=False,
#     )

#     user_info = oauth_service.userinfo().get().execute()

#     return {
#         "credentials": credentials,
#         "google_email": user_info["email"],
#         "google_account_id": user_info["id"],
#         "scopes": credentials.scopes or settings.GOOGLE_SCOPES,
#     }




def exchange_authorization_code(code, state, code_verifier):
    """
    Exchange authorization code for Google credentials.
    """

    flow = get_google_oauth_flow(
        state=state,
        code_verifier=code_verifier,
    )

    flow.fetch_token(code=code)

    credentials = flow.credentials

    oauth_service = build(
        "oauth2",
        "v2",
        credentials=credentials,
        cache_discovery=False,
    )

    user_info = oauth_service.userinfo().get().execute()

    return {
        "credentials": credentials,
        "google_email": user_info["email"],
        "google_account_id": user_info["id"],
        "scopes": credentials.scopes or settings.GOOGLE_SCOPES,
    }



def refresh_google_access_token(encrypted_refresh_token):
    """
    Generate a fresh access token using the stored refresh token.
    """

    refresh_token = decrypt_token(encrypted_refresh_token)

    credentials = Credentials(
        token=None,
        refresh_token=refresh_token,
        token_uri="https://oauth2.googleapis.com/token",
        client_id=settings.GOOGLE_CLIENT_ID,
        client_secret=settings.GOOGLE_CLIENT_SECRET,
        scopes=settings.GOOGLE_SCOPES,
    )

    credentials.refresh(Request())

    return credentials
