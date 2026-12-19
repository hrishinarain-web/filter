
# from django.db import models
# from apps.integrations.models import FormSource


# class Candidate(models.Model):



#     name = models.CharField(
#         max_length=255,
#         blank=True,
#         null=True
#     )

#     email = models.EmailField(
#         blank=True,
#         null=True
#     )

#     phone = models.CharField(
#         max_length=20,
#         blank=True,
#         null=True
#     )

#     # Google Form from which this application originated
#     form_source = models.ForeignKey(
#         FormSource,
#         on_delete=models.PROTECT,
#         related_name="candidates",
#         null=True,
#         blank=True
#     )

#     # Unique response identifier provided by Google Forms
#     source_response_id = models.CharField(
#         max_length=255,
#         null=True,
#         blank=True
#     )

#     created_at = models.DateTimeField(auto_now_add=True)

#     updated_at = models.DateTimeField(auto_now=True)

#     class Meta:
#         constraints = [
#             models.UniqueConstraint(
#                 fields=["form_source", "source_response_id"],
#                 name="unique_form_candidate_response"
#             )
#         ]

#     def __str__(self):
#         return self.name or f"Candidate {self.pk}"



from django.db import models
from apps.integrations.models import FormSource, CSVImport


class Candidate(models.Model):

    name = models.CharField(
        max_length=255,
        blank=True,
        null=True
    )

    email = models.EmailField(
        blank=True,
        null=True
    )

    phone = models.CharField(
        max_length=20,
        blank=True,
        null=True
    )

    # Google Form source (null for CSV candidates)
    form_source = models.ForeignKey(
        FormSource,
        on_delete=models.PROTECT,
        related_name="candidates",
        null=True,
        blank=True
    )

    # CSV import source (null for Google Form candidates)
    csv_import = models.ForeignKey(
        CSVImport,
        on_delete=models.PROTECT,
        related_name="candidates",
        null=True,
        blank=True
    )

    # Response identifier within the original source
    source_response_id = models.CharField(
        max_length=255,
        null=True,
        blank=True
    )

    # Original question-answer data, especially for CSV responses
    source_response_data = models.JSONField(
        default=dict,
        blank=True
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["form_source", "source_response_id"],
                name="unique_form_candidate_response"
            ),
            models.UniqueConstraint(
                fields=["csv_import", "source_response_id"],
                name="unique_csv_candidate_response"
            ),
        ]

    def __str__(self):
        return self.name or f"Candidate {self.pk}"
