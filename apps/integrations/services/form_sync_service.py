
from django.utils import timezone

from .forms_service import fetch_form_responses
from .response_parser import extract_uploaded_files
from .resume_file_ingestion_service import ingest_response_resumes


def sync_form_responses(form_source):
    """
    Fetch all responses from a Google Form and ingest
    the uploaded resumes.
    """

    form_source.sync_status = "SYNCING"
    form_source.last_sync_error = ""
    form_source.save(
        update_fields=["sync_status", "last_sync_error"]
    )

    stats = {
        "total_responses": 0,
        "processed_responses": 0,
        "skipped_responses": 0,
        "processed_resumes": 0,
    }

    try:
        for response in fetch_form_responses(form_source):
            stats["total_responses"] += 1

            # Skip responses that don't contain uploaded files.
            uploaded_files = extract_uploaded_files(response)

            if not uploaded_files:
                stats["skipped_responses"] += 1
                continue

            result = ingest_response_resumes(
                form_source,
                response,
            )

            stats["processed_responses"] += 1
            stats["processed_resumes"] += len(result["resumes"])

        form_source.sync_status = "COMPLETED"
        form_source.last_synced_at = timezone.now()
        form_source.last_sync_error = ""

    except Exception as exc:
        form_source.sync_status = "FAILED"
        form_source.last_sync_error = str(exc)
        raise

    finally:
        form_source.save(
            update_fields=[
                "sync_status",
                "last_synced_at",
                "last_sync_error",
            ]
        )

    return stats
