
from googleapiclient.discovery import build
from googleapiclient.http import MediaIoBaseDownload

import io

from .oauth_service import refresh_google_access_token


def download_drive_file(integration, file_id):
    """
    Download a file from Google Drive using an HR's integration.
    """

    if not integration.is_active:
        raise ValueError("Google integration is inactive.")

    if not integration.refresh_token_encrypted:
        raise ValueError("Google refresh token is missing.")

    credentials = refresh_google_access_token(
        integration.refresh_token_encrypted
    )

    drive_service = build(
        "drive",
        "v3",
        credentials=credentials,
        cache_discovery=False,
    )

    request = drive_service.files().get_media(
        fileId=file_id
    )

    file_buffer = io.BytesIO()

    downloader = MediaIoBaseDownload(
        file_buffer,
        request
    )

    done = False

    while not done:
        _, done = downloader.next_chunk()

    return file_buffer.getvalue()
