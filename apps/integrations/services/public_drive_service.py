
import re

import requests


MAX_FILE_SIZE = 20 * 1024 * 1024  # 20 MB


def download_public_drive_file(file_id):
    """
    Download a publicly accessible Google Drive PDF
    without requiring Google OAuth.
    """

    if not file_id or not re.fullmatch(r"[a-zA-Z0-9_-]+", file_id):
        raise ValueError("Invalid Google Drive file ID.")

    url = "https://drive.google.com/uc"

    session = requests.Session()

    response = session.get(
        url,
        params={
            "export": "download",
            "id": file_id,
        },
        stream=True,
        timeout=(10, 60),
    )

    response.raise_for_status()

    # Handle Google's large-file confirmation cookie.
    for cookie_name, cookie_value in session.cookies.items():
        if cookie_name.startswith("download_warning"):
            response.close()

            response = session.get(
                url,
                params={
                    "export": "download",
                    "id": file_id,
                    "confirm": cookie_value,
                },
                stream=True,
                timeout=(10, 60),
            )

            response.raise_for_status()
            break

    content_type = response.headers.get("Content-Type", "")

    if "text/html" in content_type.lower():
        response.close()
        raise ValueError(
            "Google Drive did not provide the PDF. "
            "Check whether the file is publicly accessible."
        )

    content = bytearray()

    try:
        for chunk in response.iter_content(chunk_size=64 * 1024):
            if not chunk:
                continue

            content.extend(chunk)

            if len(content) > MAX_FILE_SIZE:
                raise ValueError("Resume exceeds the 20 MB limit.")
    finally:
        response.close()

    # Verify that the downloaded content is actually a PDF.
    if not content.startswith(b"%PDF-"):
        raise ValueError(
            "The downloaded file is not a valid PDF."
        )

    return bytes(content)
