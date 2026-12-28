
from rest_framework import serializers

from .models import JobSeekerProfile
from .models import JobSeekerResume


class JobSeekerProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = JobSeekerProfile
        fields = [
            "id",
            "full_name",
            "email",
            "phone",
            "location",
            "linkedin_url",
            "github_url",
            "portfolio_url",
            "current_title",
            "years_of_experience",
            "skills",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]


class JobSeekerResumeSerializer(serializers.ModelSerializer):
    class Meta:
        model = JobSeekerResume
        fields = [
            "id",
            "file",
            "is_primary",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "is_primary",
            "created_at",
            "updated_at",
        ]
