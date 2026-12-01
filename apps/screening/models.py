# from django.db import models


# class ScreeningResult(models.Model):

#     application = models.ForeignKey(
#         Application,
#         on_delete=models.CASCADE,
#         related_name="screening_results"
#     )

#     retrieval_score = models.FloatField()

#     retrieval_rank = models.PositiveIntegerField(
#         null=True,
#         blank=True
#     )

#     matched_skills = models.JSONField(default=list)

#     missing_skills = models.JSONField(default=list)

#     explanation = models.TextField(blank=True)

#     created_at = models.DateTimeField(auto_now_add=True)

#     def __str__(self):
#         return f"Screening result {self.id}"





from django.db import models


class ScreeningResult(models.Model):

    application = models.ForeignKey(
        "jobs.Application",
        on_delete=models.CASCADE,
        related_name="screening_results"
    )

    retrieval_score = models.FloatField()

    retrieval_rank = models.PositiveIntegerField(
        null=True,
        blank=True
    )

    matched_skills = models.JSONField(default=list)

    missing_skills = models.JSONField(default=list)

    explanation = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Screening result {self.id}"
