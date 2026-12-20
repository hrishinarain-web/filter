from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from apps.integrations.models import FormSource
from apps.candidates.models import Candidate
from apps.integrations.services.forms_service import (
    fetch_form_response_details,
)
from apps.integrations.models import CSVImport


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def list_form_candidates(request, form_id):

    # 1. Find the form belonging to the logged-in user
    form_source = FormSource.objects.filter(
        id=form_id,
        integration__user=request.user,
        is_active=True,
    ).first()

    if not form_source:
        return Response(
            {"error": "Form not found."},
            status=status.HTTP_404_NOT_FOUND,
        )

    # 2. Fetch candidates who submitted this form
    candidates = Candidate.objects.filter(
        form_source=form_source
    ).prefetch_related("resumes").order_by("-created_at")

    # 3. Build the API response
    results = []

    for candidate in candidates:
        resumes = []

        for resume in candidate.resumes.all():
            resumes.append({
                "id": resume.id, 
                "file_name": "Resume PDF",
                "created_at": resume.created_at,
                "google_drive_file_id": resume.google_drive_file_id,
                "chunks_count": resume.chunks.count(),
            })

        results.append({
            "id": candidate.id,
            "name": candidate.name,
            "email": candidate.email,
            "phone": candidate.phone,
            "created_at": candidate.created_at,
            "resumes": resumes,
        })

    return Response({
        "form_id": str(form_source.id),
        "form_title": form_source.title,
        "total_candidates": len(results),
        "candidates": results,
    })



@api_view(["GET"])
@permission_classes([IsAuthenticated])
def candidate_details(request, form_id, candidate_id):

    candidate = Candidate.objects.filter(
        id=candidate_id,
        form_source_id=form_id,
        form_source__integration__user=request.user,
        form_source__is_active=True,
    ).select_related(
        "form_source",
        "form_source__integration",
    ).prefetch_related("resumes").first()

    if not candidate:
        return Response(
            {"error": "Candidate not found."},
            status=status.HTTP_404_NOT_FOUND,
        )

    if not candidate.source_response_id:
        return Response(
            {"error": "Original Google Form response is unavailable."},
            status=status.HTTP_404_NOT_FOUND,
        )

    try:
        response_details = fetch_form_response_details(
            candidate.form_source,
            candidate.source_response_id,
        )

        resumes = []

        for resume in candidate.resumes.all():
            resumes.append({
                "id": resume.id,
                "file_name": "Resume PDF",
                "google_drive_file_id": resume.google_drive_file_id,
            })

        return Response({
            "candidate": {
                "id": candidate.id,
                "name": candidate.name,
                "email": candidate.email,
                "phone": candidate.phone,
                "created_at": candidate.created_at,
            },
            "form_title": response_details["form_title"],
            "response": response_details["response"],
            "question_titles": response_details["question_titles"],
            "resumes": resumes,
        })

    except Exception:
        import logging
        logging.exception("Failed to retrieve candidate response")

        return Response(
            {"error": "Unable to retrieve this candidate's Google Form response."},
            status=status.HTTP_502_BAD_GATEWAY,
        )



@api_view(["GET"])
@permission_classes([IsAuthenticated])
def list_csv_candidates(request, import_id):

    

    csv_import = CSVImport.objects.filter(
        id=import_id,
        user=request.user,
    ).first()

    if not csv_import:
        return Response(
            {"error": "CSV import not found."},
            status=status.HTTP_404_NOT_FOUND,
        )

    candidates = Candidate.objects.filter(
        csv_import=csv_import
    ).prefetch_related("resumes").order_by("-created_at")

    results = []

    for candidate in candidates:
        resumes = []

        for resume in candidate.resumes.all():
            resumes.append({
                "id": resume.id,
                "file_name": "Resume PDF",
                "created_at": resume.created_at,
                "google_drive_file_id": resume.google_drive_file_id,
                "chunks_count": resume.chunks.count(),
            })

        results.append({
            "id": candidate.id,
            "name": candidate.name,
            "email": candidate.email,
            "phone": candidate.phone,
            "created_at": candidate.created_at,
            "resumes": resumes,
        })

    return Response({
        "import_id": str(csv_import.id),
        "filename": csv_import.original_filename,
        "total_candidates": len(results),
        "candidates": results,
    })


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def csv_candidate_details(request, import_id, candidate_id):

    

    csv_import = CSVImport.objects.filter(
        id=import_id,
        user=request.user,
    ).first()

    if not csv_import:
        return Response(
            {"error": "CSV import not found."},
            status=status.HTTP_404_NOT_FOUND,
        )

    candidate = Candidate.objects.filter(
        id=candidate_id,
        csv_import=csv_import,
    ).prefetch_related("resumes").first()

    if not candidate:
        return Response(
            {"error": "Candidate not found."},
            status=status.HTTP_404_NOT_FOUND,
        )

    resumes = []

    for resume in candidate.resumes.all():
        resumes.append({
            "id": resume.id,
            "file_name": "Resume PDF",
            "google_drive_file_id": resume.google_drive_file_id,
            "chunks_count": resume.chunks.count(),
        })

    response_data = candidate.source_response_data or {}

    return Response({
        "candidate": {
            "id": candidate.id,
            "name": candidate.name,
            "email": candidate.email,
            "phone": candidate.phone,
            "created_at": candidate.created_at,
        },
        "filename": csv_import.original_filename,
        "response": response_data,
        "question_titles": list(response_data.keys()),
        "resumes": resumes,
    })
