
# from functools import lru_cache
from pathlib import Path

# from sentence_transformers import SentenceTransformer

from apps.resumes.pymupdf_parser import parse_resume
from apps.resumes.chunking import build_section_chunks
from apps.resumes.services import save_resume_chunks
from apps.resumes.embedding_model import get_embedding_model

# MODEL_NAME = "sentence-transformers/all-MiniLM-L6-v2"


# Load expensive models only once per application process.
# @lru_cache(maxsize=1)
# def get_converter():
#     return DocumentConverter()


# @lru_cache(maxsize=1)
# def get_chunker():
#     return HybridChunker(
#         max_tokens=256,
#         merge_peers=True
#     )


# @lru_cache(maxsize=1)
# def get_embedding_model():
#     return SentenceTransformer(MODEL_NAME)


def process_resume(resume):
    """
    Parse a stored resume, generate chunks and embeddings,
    and persist them in the database.
    """

    if not resume.file:
        raise ValueError("Resume file is missing.")

    file_name = Path(resume.file.name).name

    if not file_name.lower().endswith(".pdf"):
        raise ValueError(
            f"Unsupported resume format: {file_name}. Only PDF is supported."
        )

    # 1. Read the PDF from Django storage.
    with resume.file.open("rb") as file:
        pdf_bytes = file.read()

    if not pdf_bytes:
        raise ValueError(f"Resume file is empty: {file_name}")

    # 2. Parse the PDF using Docling.
    # stream = DocumentStream(
    #     name=file_name,
    #     stream=BytesIO(pdf_bytes)
    # )

    # 2. Parse the PDF using PyMuPDF.
    result = parse_resume(pdf_bytes)
    sections = result["sections"]

    # result = get_converter().convert(stream)
    # doc = result.document

    # 3. Generate semantic chunks.
    # chunker = get_chunker()
    # chunks = list(chunker.chunk(dl_doc=doc))

    # if not chunks:
    #     raise ValueError(
    #         f"No content could be extracted from {file_name}."
    #     )

    model = get_embedding_model()

    chunks = build_section_chunks(
        sections,
        model.tokenizer
    )

    if not chunks:
        raise ValueError(
            f"No content could be extracted from {file_name}."
        )

    # texts = [
    #     chunker.contextualize(chunk)
    #     for chunk in chunks
    # ]

    # 4. Extract text from each chunk.
    texts = [
        chunk["text"]
        for chunk in chunks
    ]

    # 4. Generate embeddings.
    embeddings = model.encode(
        texts,
        normalize_embeddings=True,
        batch_size=32,
        show_progress_bar=False
    )

    # 5. Persist chunks and embeddings.
    saved_count = save_resume_chunks(
        resume=resume,
        chunks=chunks,
        texts=texts,
        embeddings=embeddings
    )

    return {
        "resume_id": resume.id,
        "file_name": file_name,
        "chunks_saved": saved_count,
    }
