from pgvector.django import VectorField
from django.db import models
from django.contrib.postgres.search import SearchVectorField
from django.contrib.postgres.indexes import GinIndex



# class Resume(models.Model):
#     candidate = models.ForeignKey(
#         "candidates.Candidate",
#         on_delete=models.CASCADE,
#         related_name="resumes"
#     )
#     file = models.FileField(upload_to="resumes/")
#     created_at = models.DateTimeField(auto_now_add=True)

#     def __str__(self):
#         return f"Resume {self.id} - Candidate {self.candidate_id}"





class Resume(models.Model):
    candidate = models.ForeignKey(
        "candidates.Candidate",
        on_delete=models.CASCADE,
        related_name="resumes"
    )

    file = models.FileField(upload_to="resumes/")

    # Google Drive source tracking
    google_drive_file_id = models.CharField(
        max_length=255,
        null=True,
        blank=True
    )

    source_response_id = models.CharField(
        max_length=255,
        null=True,
        blank=True
    )

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["candidate","google_drive_file_id"],
                condition=models.Q(google_drive_file_id__isnull=False),
                name="unique_candidate_google_drive_resume"
            )
        ]

    def __str__(self):
        return f"Resume {self.id} - Candidate {self.candidate_id}"



class ResumeChunk(models.Model):
    

    class ChunkType(models.TextChoices):
        SUMMARY = "SUMMARY", "Summary"
        SKILLS = "SKILLS", "Skills"
        EXPERIENCE = "EXPERIENCE", "Experience"
        PROJECTS = "PROJECTS", "Projects"
        EDUCATION = "EDUCATION", "Education"
        OTHER = "OTHER", "Other"

    resume = models.ForeignKey(
        "resumes.Resume",
        on_delete=models.CASCADE,
        related_name="chunks"
    )


    class Meta:
        ordering = ["chunk_index"]
        constraints = [
            models.UniqueConstraint(
                fields=["resume", "chunk_index"],
                name="unique_resume_chunk_index"
            )
        ]

        indexes = [
            GinIndex(
                fields=["search_vector"],
                name="resume_chunk_search_gin"
            )
        ]

    content = models.TextField()

    chunk_index = models.PositiveIntegerField()


    search_vector = SearchVectorField(
        null=True,
        blank=True
    )

    # chunk_type = models.CharField(
    #     max_length=20,
    #     choices=ChunkType.choices,
    #     default=ChunkType.OTHER
    # )

    chunk_type = models.CharField(
        max_length=100,
        default="Other"
    )

    embedding = VectorField(dimensions=384)

    created_at = models.DateTimeField(auto_now_add=True)

    metadata = models.JSONField(default=dict, blank=True)

    def __str__(self):
        return f"Chunk {self.id} - Resume {self.resume_id}"


