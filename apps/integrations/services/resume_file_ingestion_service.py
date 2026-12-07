
import os

from django.core.files.base import ContentFile

from apps.resumes.models import Resume
from apps.resumes.processing_service import process_resume

from .drive_service import download_drive_file
from .response_ingestion_service import ingest_form_response


def ingest_response_resumes(form_source, response):
    """
    Process one Google Forms response:
    1. Create or retrieve its Candidate.
    2. Extract uploaded file information.
    3. Download each file from Google Drive.
    4. Save each file as a Resume.
    5. Generate chunks and embeddings.
    """

    result = ingest_form_response(form_source, response)

    candidate = result["candidate"]
    uploaded_files = result["uploaded_files"]

    processed_resumes = []
    processing_results = []

    for uploaded_file in uploaded_files:

        file_id = uploaded_file["file_id"]

        # Check whether this Drive file was already ingested.
        existing_resume = Resume.objects.filter(
            google_drive_file_id=file_id
        ).first()

        if existing_resume:
            resume = existing_resume

            # Resume exists, but may not have been processed successfully.
            if resume.chunks.exists():
                processed_resumes.append(resume)
                continue

        else:
            # Download the PDF from Google Drive.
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

            # Save PDF into Django file storage.
            resume.file.save(
                file_name,
                ContentFile(file_bytes),
                save=True
            )

        # Generate chunks and embeddings.
        processing_result = process_resume(resume)

        processing_results.append(processing_result)
        processed_resumes.append(resume)

    return {
        "candidate": candidate,
        "resumes": processed_resumes,
        "processing_results": processing_results,
    }
