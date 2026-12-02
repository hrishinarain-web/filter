
from pathlib import Path
from sentence_transformers import SentenceTransformer

BASE_DIR = Path(__file__).resolve().parent.parent
JD_PATH = BASE_DIR / "samples" / "jd.txt"

MODEL_NAME = "sentence-transformers/all-MiniLM-L6-v2"


def generate_jd_embedding():
    # Read complete job description
    jd_text = JD_PATH.read_text(encoding="utf-8").strip()

    if not jd_text:
        raise ValueError("Job description is empty")

    # Load the same model used for resume embeddings
    model = SentenceTransformer(MODEL_NAME)

    # Generate a single embedding for the entire JD
    jd_embedding = model.encode(
        jd_text,
        normalize_embeddings=True
    )

    print("JD embedding generated successfully!")
    print("Embedding dimensions:", jd_embedding.shape)
    print("First 10 values:", jd_embedding[:10])

    return jd_embedding


if __name__ == "__main__":
    generate_jd_embedding()
