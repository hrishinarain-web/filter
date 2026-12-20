
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.jobs.models import Job, JobCandidateMatch
from apps.integrations.models import FormSource, CSVImport
from django.shortcuts import get_object_or_404

from apps.candidates.models import Candidate
from apps.resumes.utils import search_candidates
from django.db.models import Q



@api_view(["POST"])
@permission_classes([IsAuthenticated])
def create_job(request):
    title = request.data.get("title", "").strip()
    description = request.data.get("job_description", "").strip()
    form_id = request.data.get("form_id")
    csv_import_id = request.data.get("csv_import_id")

    if not title or not description :
        return Response(
            {
                "error": "title, job_description  are required."
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    if bool(form_id) == bool(csv_import_id):
        return Response(
            {
                "error": "Provide either form_id or csv_import_id, not both."
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    form_source = None
    csv_import = None

    if form_id:

        form_source = FormSource.objects.filter(
            id=form_id,
            integration__user=request.user,
            is_active=True,
        ).first()

        if not form_source:
            return Response(
                {"error": "Active Google Form not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

    else:
        csv_import = CSVImport.objects.filter(
            id=csv_import_id,
            user=request.user,
            status=CSVImport.Status.COMPLETED,
        ).first()

        if not csv_import:
            return Response(
                {"error": "Completed CSV import not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

    # Create the job only once.
    job = Job.objects.create(
        title=title,
        description=description,
        form_source=form_source,
        csv_import=csv_import,
        required_skills=request.data.get("required_skills", []),
        preferred_skills=request.data.get("preferred_skills", []),
        minimum_experience=request.data.get("minimum_experience", 0),
    )

    # Search candidates belonging only to this Google Form.
    ranked_candidates = search_candidates(
        description,
        limit=100,
        form_source_id=form_source.id if form_source else None,
        csv_import_id=csv_import.id if csv_import else None,
    )

    candidate_ids = [
        candidate_id for candidate_id, score in ranked_candidates
    ]
    candidate_filter = (
        {"form_source_id": form_source.id}
        if form_source
        else {"csv_import_id": csv_import.id}
    )

    candidates = Candidate.objects.filter(
        id__in=candidate_ids,
        **candidate_filter
    )

    candidates_map = {
        candidate.id: candidate for candidate in candidates
    }

    results = []

    for candidate_id, score in ranked_candidates:
        candidate = candidates_map.get(candidate_id)

        if candidate is None:
            continue

        results.append({
            "candidate_id": candidate.id,
            "name": candidate.name,
            "email": candidate.email,
            "phone": candidate.phone,
            "relevance_score": round(float(score), 6),
        })



    # Save the original ranking as a historical snapshot.
    JobCandidateMatch.objects.bulk_create([
        JobCandidateMatch(
            job=job,
            candidate=candidates_map[result["candidate_id"]],
            rank=rank,
            relevance_score=result["relevance_score"],
            candidate_name=result["name"],
            candidate_email=result["email"],
            candidate_phone=result["phone"],
        )
        for rank, result in enumerate(results, start=1)
    ])
    response_data = {
        "message": "Job created and candidates ranked successfully.",
        "job_id": job.id,
        "title": job.title,
        "total_candidates": len(results),
        "candidates": results,
    }

    if form_source:
        response_data["form_id"] = str(form_source.id)
    else:
        response_data["csv_import_id"] = csv_import.id

    return Response(
        response_data,
        status=status.HTTP_201_CREATED,
    )



        







# @api_view(["GET"])
# @permission_classes([IsAuthenticated])
# def recent_job_searches(request, form_id):
#     form_source = get_object_or_404(
#         FormSource,
#         id=form_id,
#         integration__user=request.user,
#     )

#     jobs = (
#         Job.objects
#         .filter(form_source=form_source)
#         .order_by("-created_at")[:2]
#     )

#     data = [
#         {
#             "job_id": job.id,
#             "title": job.title,
#             "created_at": job.created_at,
#             "total_candidates": job.candidate_matches.count(),
#         }
#         for job in jobs
#     ]

#     return Response({"searches": data})


# @api_view(["GET"])
# @permission_classes([IsAuthenticated])
# def job_search_history(request, form_id):
#     form_source = get_object_or_404(
#         FormSource,
#         id=form_id,
#         integration__user=request.user,
#     )

#     jobs = (
#         Job.objects
#         .filter(form_source=form_source)
#         .order_by("-created_at")
#     )

#     data = [
#         {
#             "job_id": job.id,
#             "title": job.title,
#             "created_at": job.created_at,
#             "total_candidates": job.candidate_matches.count(),
#         }
#         for job in jobs
#     ]

#     return Response({"searches": data})


# @api_view(["GET"])
# @permission_classes([IsAuthenticated])
# def historical_job_results(request, job_id):
#     job = get_object_or_404(
#         Job.objects.select_related("form_source__integration"),
#         id=job_id,
#         form_source__integration__user=request.user,
#     )

#     matches = (
#         JobCandidateMatch.objects
#         .filter(job=job)
#         .order_by("rank")
#     )

#     candidates = [
#         {
#             "candidate_id": match.candidate_id,
#             "name": match.candidate_name,
#             "email": match.candidate_email,
#             "phone": match.candidate_phone,
#             "relevance_score": match.relevance_score,
#             "rank": match.rank,
#         }
#         for match in matches
#     ]

#     return Response({
#         "job_id": job.id,
#         "title": job.title,
#         "job_description": job.description,
#         "form_id": str(job.form_source_id),
#         "created_at": job.created_at,
#         "total_candidates": len(candidates),
#         "candidates": candidates,
#     })



@api_view(["GET"])
@permission_classes([IsAuthenticated])
def recent_job_searches(request, form_id):
    form_source = get_object_or_404(
        FormSource,
        id=form_id,
        integration__user=request.user,
    )

    jobs = (
        Job.objects
        .filter(form_source=form_source)
        .order_by("-created_at")[:2]
    )

    data = [
        {
            "job_id": job.id,
            "title": job.title,
            "created_at": job.created_at,
            "total_candidates": job.candidate_matches.count(),
        }
        for job in jobs
    ]

    return Response({"searches": data})


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def job_search_history(request, form_id):
    form_source = get_object_or_404(
        FormSource,
        id=form_id,
        integration__user=request.user,
    )

    jobs = (
        Job.objects
        .filter(form_source=form_source)
        .order_by("-created_at")
    )

    data = [
        {
            "job_id": job.id,
            "title": job.title,
            "created_at": job.created_at,
            "total_candidates": job.candidate_matches.count(),
        }
        for job in jobs
    ]

    return Response({"searches": data})


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def recent_csv_job_searches(request, import_id):
    csv_import = get_object_or_404(
        CSVImport,
        id=import_id,
        user=request.user,
        status=CSVImport.Status.COMPLETED,
    )

    jobs = (
        Job.objects
        .filter(csv_import=csv_import)
        .order_by("-created_at")[:2]
    )

    data = [
        {
            "job_id": job.id,
            "title": job.title,
            "created_at": job.created_at,
            "total_candidates": job.candidate_matches.count(),
        }
        for job in jobs
    ]

    return Response({"searches": data})


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def csv_job_search_history(request, import_id):
    csv_import = get_object_or_404(
        CSVImport,
        id=import_id,
        user=request.user,
        status=CSVImport.Status.COMPLETED,
    )

    jobs = (
        Job.objects
        .filter(csv_import=csv_import)
        .order_by("-created_at")
    )

    data = [
        {
            "job_id": job.id,
            "title": job.title,
            "created_at": job.created_at,
            "total_candidates": job.candidate_matches.count(),
        }
        for job in jobs
    ]

    return Response({"searches": data})


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def historical_job_results(request, job_id):
    job = get_object_or_404(
        Job.objects.select_related(
            "form_source__integration",
            "csv_import",
        ).filter(
            Q(form_source__integration__user=request.user)
            | Q(csv_import__user=request.user)
        ),
        id=job_id,
    )

    matches = (
        JobCandidateMatch.objects
        .filter(job=job)
        .order_by("rank")
    )

    candidates = [
        {
            "candidate_id": match.candidate_id,
            "name": match.candidate_name,
            "email": match.candidate_email,
            "phone": match.candidate_phone,
            "relevance_score": match.relevance_score,
            "rank": match.rank,
        }
        for match in matches
    ]

    response_data = {
        "job_id": job.id,
        "title": job.title,
        "job_description": job.description,
        "created_at": job.created_at,
        "total_candidates": len(candidates),
        "candidates": candidates,
    }

    if job.form_source_id:
        response_data["form_id"] = str(job.form_source_id)
    else:
        response_data["csv_import_id"] = job.csv_import_id

    return Response(response_data)
