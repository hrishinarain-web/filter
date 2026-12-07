
from googleapiclient.discovery import build

from .oauth_service import refresh_google_access_token


def fetch_form_responses(form_source, page_size=100):
    """
    Fetch all responses from a Google Form.

    Handles pagination automatically and yields one response
    at a time instead of loading every response into memory.
    """

    integration = form_source.integration

    if not integration.is_active:
        raise ValueError("Google integration is inactive.")

    if not integration.refresh_token_encrypted:
        raise ValueError("Google refresh token is missing.")

    if not form_source.google_form_id:
        raise ValueError("Google Form ID is missing.")

    credentials = refresh_google_access_token(
        integration.refresh_token_encrypted
    )

    forms_service = build(
        "forms",
        "v1",
        credentials=credentials,
        cache_discovery=False,
    )

    page_token = None

    while True:
        response = forms_service.forms().responses().list(
            formId=form_source.google_form_id,
            pageSize=page_size,
            pageToken=page_token,
        ).execute()

        responses = response.get("responses", [])

        for form_response in responses:
            yield form_response

        page_token = response.get("nextPageToken")

        if not page_token:
            break
