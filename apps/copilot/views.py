from django.shortcuts import render


import json

from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_POST

# from .services.llm_analyzer import analyze_page, LLMAnalyzerError
from .services.llm_analyzer import analyze_page_with_tools, LLMAnalyzerError



from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .models import JobSeekerProfile
from .serializers import JobSeekerProfileSerializer



from pathlib import Path

from django.db import transaction
from rest_framework.parsers import MultiPartParser, FormParser

from .models import JobSeekerResume
from .serializers import JobSeekerResumeSerializer
from apps.resumes.pymupdf_parser import parse_resume


@csrf_exempt
@require_POST
def analyze_page_view(request):
    try:
        page_data = json.loads(request.body)

    except (json.JSONDecodeError, UnicodeDecodeError):
        return JsonResponse(
            {"success": False, "error": "Invalid JSON request body."},
            status=400,
        )

    if not isinstance(page_data, dict):
        return JsonResponse(
            {"success": False, "error": "Request body must be a JSON object."},
            status=400,
        )

    try:
        # result = analyze_page_with_tools(page_data)

        conversation_history = page_data.get(
            "conversation_history", []
        )

        if not isinstance(conversation_history, list):
            return JsonResponse(
                {
                    "success": False,
                    "error": "conversation_history must be a list.",
                },
                status=400,
            )

        result = analyze_page_with_tools(
            page_data,
            conversation_history=conversation_history,
        )

        return JsonResponse({
            "success": True,
            "data": result,
        })

    except LLMAnalyzerError as exc:
        return JsonResponse(
            {
                "success": False,
                "error": str(exc),
            },
            status=502,
        )

    except Exception:
        return JsonResponse(
            {
                "success": False,
                "error": "An unexpected error occurred during JD Copilot analysis.",
            },
            status=500,
        )


@api_view(["GET", "PUT", "PATCH"])
@permission_classes([IsAuthenticated])
def job_seeker_profile_view(request):
    profile, created = JobSeekerProfile.objects.get_or_create(
        user=request.user,
        defaults={
            "email": request.user.email or "",
        },
    )

    if request.method == "GET":
        serializer = JobSeekerProfileSerializer(profile)
        return Response({
            "success": True,
            "data": serializer.data,
        })

    serializer = JobSeekerProfileSerializer(
        profile,
        data=request.data,
        partial=(request.method == "PATCH"),
    )

    if serializer.is_valid():
        serializer.save()

        return Response({
            "success": True,
            "data": serializer.data,
        })

    return Response({
        "success": False,
        "errors": serializer.errors,
    }, status=400)



@api_view(["GET", "POST"])
@permission_classes([IsAuthenticated])
def job_seeker_resumes_view(request):

    profile, _ = JobSeekerProfile.objects.get_or_create(
        user=request.user,
        defaults={
            "email": request.user.email or "",
        },
    )

    if request.method == "GET":
        resumes = profile.resumes.all()

        serializer = JobSeekerResumeSerializer(
            resumes,
            many=True,
            context={"request": request},
        )

        return Response({
            "success": True,
            "data": serializer.data,
        })

    uploaded_file = request.FILES.get("file")

    if not uploaded_file:
        return Response(
            {"error": "Please upload a resume using the 'file' field."},
            status=400,
        )

    if Path(uploaded_file.name).suffix.lower() != ".pdf":
        return Response(
            {"error": "Only PDF resumes are supported currently."},
            status=400,
        )

    # Extract text using our existing PyMuPDF parser.
    try:
        parsed_resume = parse_resume(uploaded_file.read())

        extracted_text = []

        for section in parsed_resume["sections"]:
            if section["name"] != "Header / Unclassified":
                extracted_text.append(section["name"])

            for line in section["content"]:
                extracted_text.append(line["text"])

        extracted_text = "\n".join(extracted_text)

    except Exception:
        return Response(
            {"error": "Unable to read this PDF. Please upload a valid PDF resume."},
            status=400,
        )

    uploaded_file.seek(0)

    # The first uploaded resume becomes the primary resume.
    with transaction.atomic():
        profile = JobSeekerProfile.objects.select_for_update().get(
            pk=profile.pk
        )

        is_first_resume = not profile.resumes.exists()

        resume = JobSeekerResume.objects.create(
            profile=profile,
            file=uploaded_file,
            extracted_text=extracted_text,
            is_primary=is_first_resume,
        )

    serializer = JobSeekerResumeSerializer(
        resume,
        context={"request": request},
    )

    return Response({
        "success": True,
        "message": "Resume uploaded successfully.",
        "data": serializer.data,
    }, status=201)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def make_primary_resume_view(request, resume_id):

    profile = JobSeekerProfile.objects.filter(
        user=request.user
    ).first()

    if not profile:
        return Response(
            {"error": "Job seeker profile not found."},
            status=404,
        )

    with transaction.atomic():
        profile = JobSeekerProfile.objects.select_for_update().get(
            pk=profile.pk
        )

        resume = JobSeekerResume.objects.filter(
            profile=profile,
            pk=resume_id,
        ).first()

        if not resume:
            return Response(
                {"error": "Resume not found."},
                status=404,
            )

        # Remove the primary status from other resumes first.
        profile.resumes.exclude(pk=resume.pk).update(
            is_primary=False
        )

        resume.is_primary = True
        resume.save(update_fields=["is_primary", "updated_at"])

    serializer = JobSeekerResumeSerializer(
        resume,
        context={"request": request},
    )

    return Response({
        "success": True,
        "message": "Primary resume updated successfully.",
        "data": serializer.data,
    })
