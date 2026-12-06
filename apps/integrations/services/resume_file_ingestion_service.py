
import os

from django.core.files.base import ContentFile

from apps.resumes.models import Resume

from .drive_service import download_drive_file
from .response_ingestion_service import ingest_form_response


def ingest_response_resumes(form_source, response):
    """
    Process one Google Forms response:
    1. Create or retrieve its Candidate.
    2. Extract uploaded file information.
    3. Download each file from Google Drive.
    4. Save each file as a Resume.
    """

    result = ingest_form_response(form_source, response)

    candidate = result["candidate"]
    uploaded_files = result["uploaded_files"]

    processed_resumes = []

    for uploaded_file in uploaded_files:

        file_id = uploaded_file["file_id"]

        # Avoid downloading a file that we have already ingested.
        existing_resume = Resume.objects.filter(
            google_drive_file_id=file_id
        ).first()

        if existing_resume:
            processed_resumes.append(existing_resume)
            continue

        # Download the actual file using the HR's Google integration.
        file_bytes = download_drive_file(
            form_source.integration,
            file_id
        )

        file_name = uploaded_file.get("file_name") or f"{file_id}.pdf"
        file_name = os.path.basename(file_name)

        resume = Resume(
            candidate=candidate,
            google_drive_file_id=file_id,
            source_response_id=response.get("responseId"),
        )

        # Save the downloaded bytes into Django's configured file storage.
        resume.file.save(
            file_name,
            ContentFile(file_bytes),
            save=True
        )

        processed_resumes.append(resume)

    return {
        "candidate": candidate,
        "resumes": processed_resumes,
    }
