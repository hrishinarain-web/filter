
from django.db import transaction

from apps.candidates.models import Candidate
from .response_parser import extract_uploaded_files


@transaction.atomic
def ingest_form_response(form_source, response):
    """
    Create or retrieve a candidate from one Google Forms response.

    A candidate is identified by:
    form_source + Google Forms responseId.
    """

    response_id = response.get("responseId")

    if not response_id:
        raise ValueError("Google Forms response ID is missing.")

    uploaded_files = extract_uploaded_files(response)

    if not uploaded_files:
        raise ValueError(
            f"No uploaded files found in response {response_id}."
        )

    candidate, created = Candidate.objects.get_or_create(
        form_source=form_source,
        source_response_id=response_id,
    )

    return {
        "candidate": candidate,
        "created": created,
        "uploaded_files": uploaded_files,
    }
