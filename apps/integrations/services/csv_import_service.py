
import csv
import io
import re
from pathlib import Path
from urllib.parse import urlparse, parse_qs

import requests

from django.core.files.base import ContentFile
from django.utils import timezone

from apps.integrations.models import CSVImport
from apps.candidates.models import Candidate
from apps.resumes.models import Resume
from apps.resumes.processing_service import process_resume


MAX_RESUME_SIZE = 20 * 1024 * 1024


def extract_drive_file_id(url):
    """Extract a Google Drive file ID from a sharing URL."""

    parsed = urlparse(url.strip())

    if parsed.hostname not in (
        "drive.google.com",
        "www.drive.google.com",
        "docs.google.com",
    ):
        return None

    match = re.search(r"/file/d/([a-zA-Z0-9_-]+)", parsed.path)

    if match:
        return match.group(1)

    file_id = parse_qs(parsed.query).get("id", [None])[0]

    if file_id and re.fullmatch(r"[a-zA-Z0-9_-]+", file_id):
        return file_id

    return None


def download_public_drive_file(file_id):
    """Download a publicly shared Google Drive PDF."""

    url = "https://drive.google.com/uc"

    response = requests.get(
        url,
        params={
            "export": "download",
            "id": file_id,
        },
        stream=True,
        timeout=60,
    )

    response.raise_for_status()

    # Google sometimes shows a confirmation page for larger files.
    if "text/html" in response.headers.get("Content-Type", ""):
        token = None

        for key, value in response.cookies.items():
            if key.startswith("download_warning"):
                token = value
                break

        if not token:
            raise ValueError(
                "Google Drive did not provide a downloadable file. "
                "Check that the file is publicly accessible."
            )

        response.close()

        response = requests.get(
            url,
            params={
                "export": "download",
                "id": file_id,
                "confirm": token,
            },
            stream=True,
            timeout=60,
        )

        response.raise_for_status()

    file_bytes = bytearray()

    for chunk in response.iter_content(chunk_size=1024 * 1024):
        if not chunk:
            continue

        file_bytes.extend(chunk)

        if len(file_bytes) > MAX_RESUME_SIZE:
            response.close()
            raise ValueError("Resume exceeds the 20 MB size limit.")

    response.close()

    if not file_bytes.startswith(b"%PDF"):
        raise ValueError(
            "The Google Drive link did not return a valid PDF file."
        )

    return bytes(file_bytes)


def find_resume_column(row):
    """Find the CSV field containing a Google Drive resume URL."""

    for column, value in row.items():
        if not value:
            continue

        if extract_drive_file_id(value):
            return column, value.strip()

    return None, None


def get_candidate_field(row, possible_names):
    """Find a candidate field using common CSV question names."""

    for column, value in row.items():
        normalized = column.strip().lower()

        if normalized in possible_names and value:
            return value.strip()

    return None


def import_csv_responses(csv_import, uploaded_file):
    """
    Process CSV responses as candidates and ingest their PDF resumes.

    Each CSV row represents one response.
    """

    stats = {
        "rows_seen": 0,
        "candidates_created": 0,
        "resumes_processed": 0,
        "rows_skipped": 0,
        "errors": [],
    }

    csv_import.status = CSVImport.Status.PROCESSING
    csv_import.last_error = None
    csv_import.save(
        update_fields=["status", "last_error", "updated_at"]
    )

    try:
        raw_content = uploaded_file.read()

        try:
            decoded_content = raw_content.decode("utf-8-sig")
        except UnicodeDecodeError:
            decoded_content = raw_content.decode("latin-1")

        reader = csv.DictReader(io.StringIO(decoded_content))

        if not reader.fieldnames:
            raise ValueError("The uploaded CSV file is empty.")

        if not any(field.strip() for field in reader.fieldnames if field):
            raise ValueError("The CSV file does not contain valid headers.")

        for row_number, row in enumerate(reader, start=1):
            stats["rows_seen"] += 1

            try:
                resume_column, resume_url = find_resume_column(row)

                if not resume_url:
                    stats["rows_skipped"] += 1
                    continue

                file_id = extract_drive_file_id(resume_url)

                if not file_id:
                    stats["rows_skipped"] += 1
                    continue

                response_data = {
                    str(key): str(value or "")
                    for key, value in row.items()
                    if key is not None
                }

                candidate, created = Candidate.objects.get_or_create(
                    csv_import=csv_import,
                    source_response_id=str(row_number),
                    defaults={
                        "name": get_candidate_field(
                            row,
                            {"name", "full name", "candidate name"},
                        ),
                        "email": get_candidate_field(
                            row,
                            {"email", "email address", "e-mail"},
                        ) or None,
                        "phone": get_candidate_field(
                            row,
                            {"phone", "phone number", "mobile", "mobile number"},
                        ),
                        "source_response_data": response_data,
                    },
                )

                if created:
                    stats["candidates_created"] += 1

                else:
                    candidate.source_response_data = response_data
                    candidate.save(update_fields=["source_response_data"])

                resume = Resume.objects.filter(
                    candidate=candidate,
                    google_drive_file_id=file_id,
                ).first()

                if resume and resume.chunks.exists():
                    if resume.file:
                        resume.file.delete(save=True)

                    continue

                file_bytes = download_public_drive_file(file_id)

                filename = Path(
                    row.get(resume_column, "") or f"{file_id}.pdf"
                ).name

                if not filename.lower().endswith(".pdf"):
                    filename = f"{file_id}.pdf"

                if not resume:
                    resume = Resume(
                        candidate=candidate,
                        google_drive_file_id=file_id,
                        source_response_id=str(row_number),
                    )

                resume.file.save(
                    filename,
                    ContentFile(file_bytes),
                    save=True,
                )

                process_resume(resume)

                # Delete the local PDF after successful processing.
                resume.file.delete(save=True)

                stats["resumes_processed"] += 1

            except Exception as exc:
                stats["rows_skipped"] += 1
                stats["errors"].append({
                    "row": row_number,
                    "error": str(exc),
                })

        csv_import.total_rows = stats["rows_seen"]
        csv_import.processed_rows = stats["resumes_processed"]
        csv_import.skipped_rows = stats["rows_skipped"]
        csv_import.status = CSVImport.Status.COMPLETED
        csv_import.last_error = None
        csv_import.save(
            update_fields=[
                "total_rows",
                "processed_rows",
                "skipped_rows",
                "status",
                "last_error",
                "updated_at",
            ]
        )

        return stats

    except Exception as exc:
        csv_import.status = CSVImport.Status.FAILED
        csv_import.last_error = str(exc)
        csv_import.save(
            update_fields=["status", "last_error", "updated_at"]
        )

        raise
