from django.contrib.postgres.search import SearchVector
from django.db.models import F
from pgvector.django import CosineDistance
from apps.resumes.models import ResumeChunk
from collections import defaultdict

from django.contrib.postgres.search import (
    SearchQuery,
    SearchRank,
)

from apps.resumes.models import ResumeChunk


from django.contrib.postgres.search import SearchVector
from django.db.models import F

from apps.resumes.models import ResumeChunk



# from sentence_transformers import SentenceTransformer

# embedding_model = SentenceTransformer(
#     "sentence-transformers/all-MiniLM-L6-v2"
# )


from apps.resumes.embedding_model import get_embedding_model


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





# def keyword_search(query, limit=100):

#     terms = query.split()

#     if not terms:
#         return ResumeChunk.objects.none()

#     # Construct OR-based tsquery
#     search_query_string = " | ".join(
#         f"'{term}'"
#         for term in terms
#     )

#     search_query = SearchQuery(
#         search_query_string,
#         search_type="raw",
#         config="english"
#     )

#     results = (
#         ResumeChunk.objects
#         .filter(search_vector=search_query)
#         .annotate(
#             rank=SearchRank(
#                 F("search_vector"),
#                 search_query
#             )
#         )
#         .order_by("-rank")[:limit]
#     )

#     return results




# def keyword_search(query, limit=100, form_source_id=None):
#     terms = query.split()

#     if not terms:
#         return ResumeChunk.objects.none()

#     search_query_string = " | ".join(
#         f"'{term}'" for term in terms
#     )

#     search_query = SearchQuery(
#         search_query_string,
#         search_type="raw",
#         config="english"
#     )

#     results = ResumeChunk.objects.filter(
#         search_vector=search_query
#     )

#     if form_source_id is not None:
#         results = results.filter(
#             resume__candidate__form_source_id=form_source_id
#         )

#     return (
#         results
#         .annotate(
#             rank=SearchRank(F("search_vector"), search_query)
#         )
#         .order_by("-rank")[:limit]
#     )


def keyword_search(
    query,
    limit=100,
    form_source_id=None,
    csv_import_id=None,
):
    terms = query.split()

    if not terms:
        return ResumeChunk.objects.none()

    search_query_string = " | ".join(
        f"'{term}'" for term in terms
    )

    search_query = SearchQuery(
        search_query_string,
        search_type="raw",
        config="english"
    )

    results = ResumeChunk.objects.filter(
        search_vector=search_query
    )

    if form_source_id is not None:
        results = results.filter(
            resume__candidate__form_source_id=form_source_id
        )

    if csv_import_id is not None:
        results = results.filter(
            resume__candidate__csv_import_id=csv_import_id
        )

    return (
        results
        .annotate(
            rank=SearchRank(F("search_vector"), search_query)
        )
        .order_by("-rank")[:limit]
    )


def semantic_search(
    query,
    limit=100,
    form_source_id=None,
    csv_import_id=None,
):
    model = get_embedding_model()
    query_embedding = model.encode(query).tolist()

    results = ResumeChunk.objects.exclude(
        embedding__isnull=True
    )

    if form_source_id is not None:
        results = results.filter(
            resume__candidate__form_source_id=form_source_id
        )

    if csv_import_id is not None:
        results = results.filter(
            resume__candidate__csv_import_id=csv_import_id
        )

    return (
        results
        .annotate(
            distance=CosineDistance("embedding", query_embedding)
        )
        .order_by("distance")[:limit]
    )


def search_candidates(
    query,
    limit=100,
    form_source_id=None,
    csv_import_id=None,
):
    semantic_results = list(
        semantic_search(
            query,
            limit=100,
            form_source_id=form_source_id,
            csv_import_id=csv_import_id,
        )
    )

    keyword_results = list(
        keyword_search(
            query,
            limit=100,
            form_source_id=form_source_id,
            csv_import_id=csv_import_id,
        )
    )

    fused_results = reciprocal_rank_fusion(
        semantic_results,
        keyword_results
    )

    candidate_results = aggregate_candidate_scores(
        fused_results,
        top_chunks=3
    )

    return candidate_results[:limit]



# def semantic_search(query, limit=100):

#     # Generate JD embedding
#     # query_embedding = embedding_model.encode(query).tolist()

#     model = get_embedding_model()
#     query_embedding = model.encode(query).tolist()

#     results = (
#         ResumeChunk.objects
#         .exclude(embedding__isnull=True)
#         .annotate(
#             distance=CosineDistance(
#                 "embedding",
#                 query_embedding
#             )
#         )
#         .order_by("distance")[:limit]
#     )

#     return results




# def semantic_search(query, limit=100, form_source_id=None):
#     model = get_embedding_model()
#     query_embedding = model.encode(query).tolist()

#     results = ResumeChunk.objects.exclude(
#         embedding__isnull=True
#     )

#     if form_source_id is not None:
#         results = results.filter(
#             resume__candidate__form_source_id=form_source_id
#         )

#     return (
#         results
#         .annotate(
#             distance=CosineDistance("embedding", query_embedding)
#         )
#         .order_by("distance")[:limit]
#     )





def reciprocal_rank_fusion(
    semantic_results,
    keyword_results,
    k=60
):
    """
    Combines semantic and keyword rankings
    using Reciprocal Rank Fusion.
    """

    fused_scores = {}
    chunk_objects = {}

    # Process semantic rankings
    for rank, chunk in enumerate(semantic_results, start=1):

        chunk_id = chunk.id

        fused_scores[chunk_id] = (
            fused_scores.get(chunk_id, 0)
            + 1 / (k + rank)
        )

        chunk_objects[chunk_id] = chunk

    # Process keyword rankings
    for rank, chunk in enumerate(keyword_results, start=1):

        chunk_id = chunk.id

        fused_scores[chunk_id] = (
            fused_scores.get(chunk_id, 0)
            + 1 / (k + rank)
        )

        chunk_objects[chunk_id] = chunk

    # Sort chunks by fused score
    ranked_chunks = sorted(
        fused_scores.items(),
        key=lambda x: x[1],
        reverse=True
    )

    return [
        {
            "chunk": chunk_objects[chunk_id],
            "score": score
        }
        for chunk_id, score in ranked_chunks
    ]






def aggregate_candidate_scores(
    fused_results,
    top_chunks=3
):
    candidate_chunks = defaultdict(list)

    for result in fused_results:

        chunk = result["chunk"]

        candidate_id = chunk.resume.candidate_id

        candidate_chunks[candidate_id].append(
            result["score"]
        )

    candidate_scores = {}

    for candidate_id, scores in candidate_chunks.items():

        top_scores = sorted(
            scores,
            reverse=True
        )[:top_chunks]

        candidate_scores[candidate_id] = sum(top_scores)

    return sorted(
        candidate_scores.items(),
        key=lambda x: x[1],
        reverse=True
    )





# def search_candidates(query, limit=100):

#     # 1. Semantic retrieval
#     semantic_results = list(
#         semantic_search(query, limit=100)
#     )

#     # 2. Keyword retrieval
#     keyword_results = list(
#         keyword_search(query, limit=100)
#     )

#     # 3. Reciprocal Rank Fusion
#     fused_results = reciprocal_rank_fusion(
#         semantic_results,
#         keyword_results
#     )

#     # 4. Aggregate chunk scores by candidate
#     candidate_results = aggregate_candidate_scores(
#         fused_results,
#         top_chunks=3
#     )

#     return candidate_results[:limit]




# def search_candidates(query, limit=100, form_source_id=None):

#     semantic_results = list(
#         semantic_search(
#             query,
#             limit=100,
#             form_source_id=form_source_id
#         )
#     )

#     keyword_results = list(
#         keyword_search(
#             query,
#             limit=100,
#             form_source_id=form_source_id
#         )
#     )

#     fused_results = reciprocal_rank_fusion(
#         semantic_results,
#         keyword_results
#     )

#     candidate_results = aggregate_candidate_scores(
#         fused_results,
#         top_chunks=3
#     )

#     return candidate_results[:limit]


def update_search_vector(chunk_id):

    ResumeChunk.objects.filter(
        id=chunk_id
    ).update(
        search_vector=SearchVector(
            F("content"),
            config="english"
        )
    )

