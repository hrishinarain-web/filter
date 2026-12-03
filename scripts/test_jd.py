
from pathlib import Path
from collections import defaultdict
import os
import sys

import django
from sentence_transformers import SentenceTransformer
from pgvector.django import CosineDistance


# ==========================================
# CONFIGURATION
# ==========================================

BASE_DIR = Path(__file__).resolve().parent.parent

JD_PATH = BASE_DIR / "samples" / "jd3.txt"

MODEL_NAME = "sentence-transformers/all-MiniLM-L6-v2"

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
sys.path.insert(0, str(BASE_DIR))

django.setup()

from apps.resumes.models import ResumeChunk


# ==========================================
# GENERATE JD EMBEDDING
# ==========================================

def generate_jd_embedding():

    jd_text = JD_PATH.read_text(encoding="utf-8").strip()

    if not jd_text:
        raise ValueError("JD is empty!")

    model = SentenceTransformer(MODEL_NAME)

    embedding = model.encode(
        jd_text,
        normalize_embeddings=True
    )

    return embedding.tolist()


# ==========================================
# RETRIEVE AND RANK CANDIDATES
# ==========================================

def rank_candidates(jd_embedding):

    # Calculate cosine distance inside PostgreSQL
    queryset = (
        ResumeChunk.objects
        .annotate(
            distance=CosineDistance(
                "embedding",
                jd_embedding
            )
        )
        .values(
            "resume__candidate_id",
            "resume__candidate__name",
            "content",
            "distance"
        )
        .order_by("distance")
    )

    # Group chunks by candidate
    candidate_chunks = defaultdict(list)

    for row in queryset:

        similarity = 1 - float(row["distance"])

        candidate_id = row["resume__candidate_id"]
        candidate_name = row["resume__candidate__name"]

        candidate_chunks[candidate_id].append({
            "name": candidate_name,
            "content": row["content"],
            "similarity": similarity
        })

    # ======================================
    # TOP 3 CHUNKS + AVERAGE SCORE
    # ======================================

    candidate_results = []

    for candidate_id, chunks in candidate_chunks.items():

        # Sort chunks by similarity (highest first)
        chunks.sort(
            key=lambda x: x["similarity"],
            reverse=True
        )

        # Select top 3 relevant chunks
        top_chunks = chunks[:3]

        # Calculate average similarity
        average_score = sum(
            chunk["similarity"]
            for chunk in top_chunks
        ) / len(top_chunks)

        candidate_results.append({
            "candidate_id": candidate_id,
            "name": top_chunks[0]["name"],
            "score": average_score,
            "top_chunks": top_chunks
        })

    # ======================================
    # FINAL RANKING
    # ======================================

    candidate_results.sort(
        key=lambda x: x["score"],
        reverse=True
    )

    return candidate_results


# ==========================================
# MAIN
# ==========================================

def main():

    print("\nGenerating JD embedding...")

    jd_embedding = generate_jd_embedding()

    print("JD embedding dimensions:", len(jd_embedding))

    print("\nComparing JD against resume chunks...")

    results = rank_candidates(jd_embedding)

    print("\n" + "=" * 75)
    print("FINAL CANDIDATE RANKING")
    print("=" * 75)

    for rank, candidate in enumerate(results, start=1):

        print(f"\nRANK: {rank}")
        print(f"Candidate: {candidate['name']}")
        print(f"Candidate ID: {candidate['candidate_id']}")

        print(
            f"Match Score: {candidate['score'] * 100:.2f}%"
        )

        print("\nTop 3 matching chunks:")

        for index, chunk in enumerate(
            candidate["top_chunks"],
            start=1
        ):

            print(
                f"\n  Chunk {index}: "
                f"{chunk['similarity'] * 100:.2f}%"
            )

            print(
                "  Content:",
                chunk["content"][:200].replace("\n", " ")
            )

        print("-" * 75)


if __name__ == "__main__":
    main()
