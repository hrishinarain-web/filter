from django.contrib.postgres.search import SearchVector
from django.db.models import F

from apps.resumes.models import ResumeChunk


from django.contrib.postgres.search import (
    SearchQuery,
    SearchRank,
)

from apps.resumes.models import ResumeChunk


from django.contrib.postgres.search import SearchVector
from django.db.models import F

from apps.resumes.models import ResumeChunk


def backfill_search_vectors():

    ResumeChunk.objects.filter(
        search_vector__isnull=True
    ).update(
        search_vector=SearchVector(
            F("content"),
            config="english"
        )
    )

def keyword_search(query, limit=100):

    search_query = SearchQuery(
        query,
        search_type="websearch",
        config="english"
    )

    results = (
        ResumeChunk.objects
        .filter(search_vector=search_query)
        .annotate(
            rank=SearchRank(
                "search_vector",
                search_query
            )
        )
        .order_by("-rank")[:limit]
    )

    return results

def update_search_vector(chunk_id):

    ResumeChunk.objects.filter(
        id=chunk_id
    ).update(
        search_vector=SearchVector(
            F("content"),
            config="english"
        )
    )