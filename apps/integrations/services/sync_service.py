
# from pathlib import Path

# from django.core.files.base import ContentFile
# from django.utils import timezone

# from apps.candidates.models import Candidate
# from apps.resumes.models import Resume
# from apps.resumes.processing_service import process_resume

# from .forms_service import fetch_form_responses
# from .response_parser import extract_uploaded_files
# from .drive_service import download_drive_file


# def sync_form_responses(form_source):
#     """
#     Fetch Google Form responses, download uploaded PDF resumes,
#     create candidate/resume records, and process the resumes.

#     Candidate identity:
#         (form_source, source_response_id)

#     Resume identity:
#         google_drive_file_id
#     """

#     if not form_source.is_active:
#         raise ValueError("This Google Form integration is inactive.")

#     form_source.sync_status = form_source.SyncStatus.SYNCING
#     form_source.last_sync_error = None
#     form_source.save(
#         update_fields=["sync_status", "last_sync_error", "updated_at"]
#     )

#     stats = {
#         "responses_seen": 0,
#         "candidates_created": 0,
#         "resumes_processed": 0,
#         "resumes_skipped": 0,
#     }

#     try:
#         for response in fetch_form_responses(form_source):
#             stats["responses_seen"] += 1

#             response_id = response.get("responseId")

#             if not response_id:
#                 continue

#             uploaded_files = extract_uploaded_files(response)

#             # MVP supports PDF resumes only.
#             pdf_files = [
#                 item
#                 for item in uploaded_files
#                 if (
#                     item.get("mime_type") == "application/pdf"
#                     or (item.get("file_name") or "").lower().endswith(".pdf")
#                 )
#             ]

#             if not pdf_files:
#                 continue

#             candidate, created = Candidate.objects.get_or_create(
#                 form_source=form_source,
#                 source_response_id=response_id,
#             )

#             if created:
#                 stats["candidates_created"] += 1

#             for uploaded_file in pdf_files:
#                 file_id = uploaded_file.get("file_id")

#                 if not file_id:
#                     continue

#                 # Drive file IDs are globally unique in our Resume model.
#                 resume = Resume.objects.filter(
#                     google_drive_file_id=file_id
#                 ).first()

#                 if resume:
#                     # Never silently associate an existing resume
#                     # with a different candidate.
#                     if resume.candidate_id != candidate.id:
#                         raise ValueError(
#                             f"Google Drive file {file_id} is already "
#                             "associated with a different candidate."
#                         )

#                     # Already ingested and processed.
#                     if resume.chunks.exists():
#                         stats["resumes_skipped"] += 1
#                         continue

#                 else:
#                     file_bytes = download_drive_file(
#                         form_source.integration,
#                         file_id,
#                     )

#                     if not file_bytes:
#                         raise ValueError(
#                             f"Downloaded resume file is empty: {file_id}"
#                         )

#                     filename = Path(
#                         uploaded_file.get("file_name") or f"{file_id}.pdf"
#                     ).name

#                     resume = Resume(
#                         candidate=candidate,
#                         google_drive_file_id=file_id,
#                         source_response_id=response_id,
#                     )

#                     resume.file.save(
#                         filename,
#                         ContentFile(file_bytes),
#                         save=True,
#                     )

#                 # If a previous attempt saved the PDF but failed during
#                 # processing, this retries processing the existing file.
#                 process_resume(resume)

#                 stats["resumes_processed"] += 1

#         form_source.sync_status = form_source.SyncStatus.COMPLETED
#         form_source.last_synced_at = timezone.now()
#         form_source.last_sync_error = None

#         form_source.save(
#             update_fields=[
#                 "sync_status",
#                 "last_synced_at",
#                 "last_sync_error",
#                 "updated_at",
#             ]
#         )

#         return stats

#     except Exception as exc:
#         form_source.sync_status = form_source.SyncStatus.FAILED
#         form_source.last_sync_error = str(exc)

#         form_source.save(
#             update_fields=[
#                 "sync_status",
#                 "last_sync_error",
#                 "updated_at",
#             ]
#         )

#         raise




from pathlib import Path

from django.core.files.base import ContentFile
from django.utils import timezone

from apps.candidates.models import Candidate
from apps.resumes.models import Resume
from apps.resumes.processing_service import process_resume

from .forms_service import fetch_form_responses
from .response_parser import extract_uploaded_files
from .drive_service import download_drive_file

"""
Sync Google Form responses and process uploaded PDF resumes.

Candidate identity:
    (form_source, source_response_id)

Resume identity:
    (candidate, google_drive_file_id)

Once processing succeeds, the local PDF is deleted.
Chunks and embeddings remain in the database.
"""
def sync_form_responses(form_source):
    """
    Sync Google Form responses and process uploaded PDF resumes.

    Candidate identity:
        (form_source, source_response_id)

    Resume identity:
        google_drive_file_id

    Once processing succeeds, the local PDF is deleted.
    Chunks and embeddings remain in the database.
    """
    stats = {
        "responses_seen": 0,
        "candidates_created": 0,
        "resumes_processed": 0,
        "resumes_skipped": 0,
    }

    if not form_source.is_active:
        raise ValueError("This Google Form integration is inactive.")

    form_source.sync_status = form_source.SyncStatus.SYNCING
    form_source.last_sync_error = None
    form_source.sync_total = 0
    form_source.sync_processed = 0
    form_source.sync_skipped = 0
    form_source.sync_stage = "FETCHING_RESPONSES"

    form_source.save(
        update_fields=[
            "sync_status",
            "last_sync_error",
            "sync_total",
            "sync_processed",
            "sync_skipped",
            "sync_stage",
            "updated_at",
        ]
    )

    try:
        for response in fetch_form_responses(form_source):
            stats["responses_seen"] += 1

            response_id = response.get("responseId")

            if not response_id:
                continue

            uploaded_files = extract_uploaded_files(response)

            pdf_files = [
                item
                for item in uploaded_files
                if (
                    item.get("mime_type") == "application/pdf"
                    or (item.get("file_name") or "").lower().endswith(".pdf")
                )
            ]

            if not pdf_files:
                continue

            candidate, created = Candidate.objects.get_or_create(
                form_source=form_source,
                source_response_id=response_id,
            )

            if created:
                stats["candidates_created"] += 1

            for uploaded_file in pdf_files:
                file_id = uploaded_file.get("file_id")

                if not file_id:
                    continue

                # resume = Resume.objects.filter(
                #     google_drive_file_id=file_id
                # ).first()
                resume = Resume.objects.filter(
                    candidate=candidate,
                    google_drive_file_id=file_id,
                ).first()

                if resume:
                    if resume.candidate_id != candidate.id:
                        raise ValueError(
                            f"Google Drive file {file_id} is already "
                            "associated with a different candidate."
                        )

                    # Already processed: ensure no local PDF is retained.
                    if resume.chunks.exists():
                        if resume.file:
                            resume.file.delete(save=True)

                        stats["resumes_skipped"] += 1

                        form_source.sync_processed += 1
                        form_source.sync_skipped += 1
                        form_source.sync_stage = "PROCESSING_RESUMES"

                        form_source.save(
                            update_fields=[
                                "sync_processed",
                                "sync_skipped",
                                "sync_stage",
                                "updated_at",
                            ]
                        )
                        continue

                    # An earlier attempt may have failed during processing.
                    # Reuse the local PDF if it still exists.
                    file_exists = (
                        bool(resume.file)
                        and resume.file.storage.exists(resume.file.name)
                    )

                    if not file_exists:
                        resume.file = None
                        resume.save(update_fields=["file"])

                        file_bytes = download_drive_file(
                            form_source.integration,
                            file_id,
                        )

                        if not file_bytes:
                            raise ValueError(
                                f"Downloaded resume file is empty: {file_id}"
                            )

                        filename = Path(
                            uploaded_file.get("file_name") or f"{file_id}.pdf"
                        ).name

                        resume.file.save(
                            filename,
                            ContentFile(file_bytes),
                            save=True,
                        )

                else:
                    file_bytes = download_drive_file(
                        form_source.integration,
                        file_id,
                    )

                    if not file_bytes:
                        raise ValueError(
                            f"Downloaded resume file is empty: {file_id}"
                        )

                    filename = Path(
                        uploaded_file.get("file_name") or f"{file_id}.pdf"
                    ).name

                    resume = Resume(
                        candidate=candidate,
                        google_drive_file_id=file_id,
                        source_response_id=response_id,
                    )

                    resume.file.save(
                        filename,
                        ContentFile(file_bytes),
                        save=True,
                    )

                # Process the PDF and save chunks + embeddings.
                # If this raises an exception, the local PDF is retained.
                process_resume(resume)

                # Delete the local PDF only after successful processing.
                resume.file.delete(save=True)

                stats["resumes_processed"] += 1

                form_source.sync_processed += 1
                form_source.sync_stage = "PROCESSING_RESUMES"

                form_source.save(
                    update_fields=[
                        "sync_processed",
                        "sync_stage",
                        "updated_at",
                    ]
                )

        form_source.sync_status = form_source.SyncStatus.COMPLETED
        form_source.last_synced_at = timezone.now()
        form_source.last_sync_error = None
        form_source.sync_stage = "COMPLETED"

        form_source.save(
            update_fields=[
                "sync_status",
                "last_synced_at",
                "last_sync_error",
                "updated_at",
            ]
        )

        return stats

    except Exception as exc:
        form_source.sync_status = form_source.SyncStatus.FAILED
        form_source.last_sync_error = str(exc)
        form_source.sync_stage = "FAILED"

        form_source.save(
            update_fields=[
                "sync_status",
                "last_sync_error",
                "updated_at",
            ]
        )

        raise
