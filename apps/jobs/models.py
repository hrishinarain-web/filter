
from django.db import models


class Job(models.Model):

    title = models.CharField(max_length=255)

    description = models.TextField()

    required_skills = models.JSONField(default=list)

    preferred_skills = models.JSONField(default=list)

    minimum_experience = models.FloatField(default=0)

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.title


