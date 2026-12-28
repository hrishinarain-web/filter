from django.contrib import admin

# Register your models here.

from django.contrib import admin

from .models import JobSeekerProfile, JobSeekerResume


@admin.register(JobSeekerProfile)
class JobSeekerProfileAdmin(admin.ModelAdmin):
    list_display = (
        "full_name",
        "email",
        "current_title",
        "location",
        "years_of_experience",
    )
    search_fields = ("full_name", "email", "location")


@admin.register(JobSeekerResume)
class JobSeekerResumeAdmin(admin.ModelAdmin):
    list_display = (
        "profile",
        "is_primary",
        "created_at",
    )
    list_filter = ("is_primary",)

