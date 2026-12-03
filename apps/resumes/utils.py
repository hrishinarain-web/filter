from django.contrib.postgres.search import SearchVector
from django.db.models import F
from pgvector.django import CosineDistance
from apps.resumes.models import ResumeChunk


from django.contrib.postgres.search import (
    SearchQuery,
    SearchRank,
)

from apps.resumes.models import ResumeChunk


from django.contrib.postgres.search import SearchVector
from django.db.models import F

from apps.resumes.models import ResumeChunk



from sentence_transformers import SentenceTransformer

embedding_model = SentenceTransformer(
    "sentence-transformers/all-MiniLM-L6-v2"
)


def backfill_search_vectors():

    ResumeChunk.objects.filter(
        search_vector__isnull=True
    ).update(
        search_vector=SearchVector(
            F("content"),
            config="english"
        )
    )

# def keyword_search(query, limit=100):

#     search_query = SearchQuery(
#         query,
#         search_type="websearch",
#         config="english"
#     )

#     results = (
#         ResumeChunk.objects
#         .filter(search_vector=search_query)
#         .annotate(
#             rank=SearchRank(
#                 "search_vector",
#                 search_query
#             )
#         )
#         .order_by("-rank")[:limit]
#     )

#     return results





def keyword_search(query, limit=100):

    terms = query.split()

    if not terms:
        return ResumeChunk.objects.none()

    # Construct OR-based tsquery
    search_query_string = " | ".join(
        f"'{term}'"
        for term in terms
    )

    search_query = SearchQuery(
        search_query_string,
        search_type="raw",
        config="english"
    )

    results = (
        ResumeChunk.objects
        .filter(search_vector=search_query)
        .annotate(
            rank=SearchRank(
                F("search_vector"),
                search_query
            )
        )
        .order_by("-rank")[:limit]
    )

    return results





def semantic_search(query, limit=100):

    # Generate JD embedding
    query_embedding = embedding_model.encode(query).tolist()

    results = (
        ResumeChunk.objects
        .exclude(embedding__isnull=True)
        .annotate(
            distance=CosineDistance(
                "embedding",
                query_embedding
            )
        )
        .order_by("distance")[:limit]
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