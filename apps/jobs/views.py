
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.jobs.models import Job
from apps.integrations.models import FormSource


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def create_job(request):
    title = request.data.get("title", "").strip()
    description = request.data.get("description", "").strip()
    form_id = request.data.get("form_id")

    if not title or not description or not form_id:
        return Response(
            {"error": "title, description and form_id are required."},
            status=status.HTTP_400_BAD_REQUEST,
        )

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

    job = Job.objects.create(
        title=title,
        description=description,
        form_source=form_source,
        required_skills=request.data.get("required_skills", []),
        preferred_skills=request.data.get("preferred_skills", []),
        minimum_experience=request.data.get("minimum_experience", 0),
    )

    return Response(
        {
            "message": "Job created successfully.",
            "job_id": job.id,
            "title": job.title,
            "form_id": str(form_source.id),
        },
        status=status.HTTP_201_CREATED,
    )
