
import uuid

from django.conf import settings
from django.db import models


class GoogleIntegration(models.Model):

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="google_integrations"
    )

    google_email = models.EmailField()

    google_account_id = models.CharField(max_length=255)

    refresh_token_encrypted = models.TextField(
        blank=True,
        null=True
    )

    scopes = models.JSONField(default=list)

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["user", "google_account_id"],
                name="unique_user_google_account"
            )
        ]

    def __str__(self):
        return f"{self.google_email} - {self.user_id}"


class FormSource(models.Model):

    class SyncStatus(models.TextChoices):
        PENDING = "PENDING", "Pending"
        SYNCING = "SYNCING", "Syncing"
        COMPLETED = "COMPLETED", "Completed"
        FAILED = "FAILED", "Failed"

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    integration = models.ForeignKey(
        GoogleIntegration,
        on_delete=models.PROTECT,
        related_name="forms"
    )

    field_mapping = models.JSONField(
        default=dict,
        blank=True
    )

    google_form_id = models.CharField(max_length=255)

    title = models.CharField(max_length=255)

    sync_status = models.CharField(
        max_length=20,
        choices=SyncStatus.choices,
        default=SyncStatus.PENDING
    )
    sync_total = models.PositiveIntegerField(default=0)
    sync_processed = models.PositiveIntegerField(default=0)
    sync_skipped = models.PositiveIntegerField(default=0)
    sync_stage = models.CharField(max_length=50, blank=True, default="")

    last_synced_at = models.DateTimeField(
        null=True,
        blank=True
    )

    last_sync_error = models.TextField(
        blank=True,
        null=True
    )

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["integration", "google_form_id"],
                name="unique_form_per_google_integration"
            )
        ]

    def __str__(self):
        return self.title





class CSVImport(models.Model):

    class Status(models.TextChoices):
        PENDING = "PENDING", "Pending"
        PROCESSING = "PROCESSING", "Processing"
        COMPLETED = "COMPLETED", "Completed"
        FAILED = "FAILED", "Failed"

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="csv_imports"
    )

    original_filename = models.CharField(max_length=255)

    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING
    )

    total_rows = models.PositiveIntegerField(default=0)
    processed_rows = models.PositiveIntegerField(default=0)
    skipped_rows = models.PositiveIntegerField(default=0)

    last_error = models.TextField(blank=True, null=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.original_filename} - {self.user_id}"
