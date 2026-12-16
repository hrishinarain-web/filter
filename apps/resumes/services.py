
# from django.db import transaction

# from apps.resumes.models import Resume, ResumeChunk


# @transaction.atomic
# def save_resume_chunks(
#     resume: Resume,
#     chunks: list,
#     texts: list[str],
#     embeddings: list
# ):
#     """
#     Persist generated resume chunks and their embeddings.
#     """

#     if not (len(chunks) == len(texts) == len(embeddings)):
#         raise ValueError(
#             "Chunks, texts and embeddings must have equal lengths."
#         )

#     chunk_objects = []

#     # Support reprocessing an existing resume.
#     resume.chunks.all().delete()

#     for index, (chunk, text, embedding) in enumerate(
#         zip(chunks, texts, embeddings)
#     ):

#         embedding = embedding.tolist() if hasattr(
#             embedding, "tolist"
#         ) else list(embedding)

#         if len(embedding) != 384:
#             raise ValueError(
#                 f"Expected 384-dimensional embedding, got {len(embedding)}"
#             )

#         headings = chunk.meta.headings or []

#         metadata = {
#             "headings": headings,
#             "raw_content": chunk.text,
#         }

#         chunk_objects.append(
#             ResumeChunk(
#                 resume=resume,
#                 chunk_index=index,
#                 content=text,
#                 chunk_type=ResumeChunk.ChunkType.OTHER,
#                 embedding=embedding,
#                 metadata=metadata,
#             )
#         )

#     ResumeChunk.objects.bulk_create(
#         chunk_objects,
#         batch_size=100
#     )

#     return len(chunk_objects)





from django.db import transaction

from apps.resumes.models import Resume, ResumeChunk


@transaction.atomic
def save_resume_chunks(
    resume: Resume,
    chunks: list,
    texts: list[str],
    embeddings: list
):
    """
    Persist generated resume chunks and their embeddings.
    """

    if not (len(chunks) == len(texts) == len(embeddings)):
        raise ValueError(
            "Chunks, texts and embeddings must have equal lengths."
        )

    chunk_objects = []

    # Support reprocessing an existing resume.
    resume.chunks.all().delete()

    for index, (chunk, text, embedding) in enumerate(
        zip(chunks, texts, embeddings)
    ):

        embedding = embedding.tolist() if hasattr(
            embedding, "tolist"
        ) else list(embedding)

        if len(embedding) != 384:
            raise ValueError(
                f"Expected 384-dimensional embedding, got {len(embedding)}"
            )

        section_name = chunk.get("section", "Other")

        metadata = {
            "headings": [section_name],
            "raw_content": chunk["text"],
            "page_numbers": chunk.get("page_numbers", []),
        }

        chunk_objects.append(
            ResumeChunk(
                resume=resume,
                chunk_index=index,
                content=text,
                chunk_type=section_name,
                embedding=embedding,
                metadata=metadata,
            )
        )

    ResumeChunk.objects.bulk_create(
        chunk_objects,
        batch_size=100
    )

    return len(chunk_objects)
