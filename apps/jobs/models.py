
# from django.db import models





# class Job(models.Model):

#     form_source = models.ForeignKey(
#         "integrations.FormSource",
#         on_delete=models.PROTECT,
#         related_name="jobs"
#     )

#     title = models.CharField(max_length=255)

#     description = models.TextField()

#     required_skills = models.JSONField(default=list)

#     preferred_skills = models.JSONField(default=list)

#     minimum_experience = models.FloatField(default=0)

#     is_active = models.BooleanField(default=True)

#     created_at = models.DateTimeField(auto_now_add=True)

#     updated_at = models.DateTimeField(auto_now=True)

#     def __str__(self):
#         return self.title





# class JobCandidateMatch(models.Model):

#     job = models.ForeignKey(
#         Job,
#         on_delete=models.CASCADE,
#         related_name="candidate_matches"
#     )

#     candidate = models.ForeignKey(
#         "candidates.Candidate",
#         on_delete=models.PROTECT,
#         related_name="job_matches"
#     )

#     rank = models.PositiveIntegerField()

#     relevance_score = models.FloatField()

#     # Preserve candidate details as they appeared during this search.
#     candidate_name = models.CharField(
#         max_length=255,
#         null=True,
#         blank=True
#     )

#     candidate_email = models.EmailField(
#         null=True,
#         blank=True
#     )

#     candidate_phone = models.CharField(
#         max_length=20,
#         null=True,
#         blank=True
#     )

#     created_at = models.DateTimeField(auto_now_add=True)

#     class Meta:
#         ordering = ["rank"]
#         constraints = [
#             models.UniqueConstraint(
#                 fields=["job", "candidate"],
#                 name="unique_candidate_per_job_search"
#             ),
#             models.UniqueConstraint(
#                 fields=["job", "rank"],
#                 name="unique_rank_per_job_search"
#             ),
#         ]

#     def __str__(self):
#         return f"{self.job.title} - Rank {self.rank}"




# class Application(models.Model):

#     class Status(models.TextChoices):
#         APPLIED = "APPLIED", "Applied"
#         SCREENING = "SCREENING", "Screening"
#         SHORTLISTED = "SHORTLISTED", "Shortlisted"
#         REJECTED = "REJECTED", "Rejected"

#     candidate = models.ForeignKey(
#         "candidates.Candidate",
#         on_delete=models.CASCADE,
#         related_name="applications"
#     )

#     job = models.ForeignKey(
#         Job,
#         on_delete=models.CASCADE,
#         related_name="applications"
#     )

#     resume = models.ForeignKey(
#         "resumes.Resume",
#         on_delete=models.CASCADE,
#         related_name="applications"
#     )

#     status = models.CharField(
#         max_length=20,
#         choices=Status.choices,
#         default=Status.APPLIED
#     )

#     created_at = models.DateTimeField(auto_now_add=True)

#     def __str__(self):
#         return f"{self.candidate.name} - {self.job.title}"




from django.db import models
from django.db.models import Q


class Job(models.Model):

    form_source = models.ForeignKey(
        "integrations.FormSource",
        on_delete=models.PROTECT,
        related_name="jobs",
        null=True,
        blank=True
    )

    csv_import = models.ForeignKey(
        "integrations.CSVImport",
        on_delete=models.PROTECT,
        related_name="jobs",
        null=True,
        blank=True
    )

    title = models.CharField(max_length=255)

    description = models.TextField()

    required_skills = models.JSONField(default=list)

    preferred_skills = models.JSONField(default=list)

    minimum_experience = models.FloatField(default=0)

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [
            models.CheckConstraint(
                condition=(
                    Q(form_source__isnull=False, csv_import__isnull=True)
                    | Q(form_source__isnull=True, csv_import__isnull=False)
                ),
                name="job_has_exactly_one_source"
            )
        ]

    def __str__(self):
        return self.title


class JobCandidateMatch(models.Model):

    job = models.ForeignKey(
        Job,
        on_delete=models.CASCADE,
        related_name="candidate_matches"
    )

    candidate = models.ForeignKey(
        "candidates.Candidate",
        on_delete=models.PROTECT,
        related_name="job_matches"
    )

    rank = models.PositiveIntegerField()

    relevance_score = models.FloatField()

    # Preserve candidate details as they appeared during this search.
    candidate_name = models.CharField(
        max_length=255,
        null=True,
        blank=True
    )

    candidate_email = models.EmailField(
        null=True,
        blank=True
    )

    candidate_phone = models.CharField(
        max_length=20,
        null=True,
        blank=True
    )

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["rank"]
        constraints = [
            models.UniqueConstraint(
                fields=["job", "candidate"],
                name="unique_candidate_per_job_search"
            ),
            models.UniqueConstraint(
                fields=["job", "rank"],
                name="unique_rank_per_job_search"
            ),
        ]

    def __str__(self):
        return f"{self.job.title} - Rank {self.rank}"


class Application(models.Model):

    class Status(models.TextChoices):
        APPLIED = "APPLIED", "Applied"
        SCREENING = "SCREENING", "Screening"
        SHORTLISTED = "SHORTLISTED", "Shortlisted"
        REJECTED = "REJECTED", "Rejected"

    candidate = models.ForeignKey(
        "candidates.Candidate",
        on_delete=models.CASCADE,
        related_name="applications"
    )

    job = models.ForeignKey(
        Job,
        on_delete=models.CASCADE,
        related_name="applications"
    )

    resume = models.ForeignKey(
        "resumes.Resume",
        on_delete=models.CASCADE,
        related_name="applications"
    )

    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.APPLIED
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.candidate.name} - {self.job.title}"
