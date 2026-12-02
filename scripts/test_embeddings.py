
# from pathlib import Path
# from io import BytesIO
# import sys


# from docling.datamodel.base_models import DocumentStream
# from docling.document_converter import DocumentConverter
# from docling.chunking import HybridChunker
# from sentence_transformers import SentenceTransformer




# BASE_DIR = Path(__file__).resolve().parent.parent
# PDF_PATH = BASE_DIR / "samples" / "sample_resume.pdf"


# import os
# import django
# import sys

# os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")

# sys.path.insert(0, str(BASE_DIR))
# django.setup()
# from apps.candidates.models import Candidate
# from apps.resumes.models import Resume
# from apps.resumes.services import save_resume_chunks











# def main():
#     if not PDF_PATH.exists():
#         raise FileNotFoundError(f"Resume not found: {PDF_PATH}")

#     # Read the pre-saved PDF into memory
#     pdf_bytes = PDF_PATH.read_bytes()

#     print(f"Loaded PDF: {len(pdf_bytes)} bytes")

#     # Wrap the in-memory bytes as a Docling document
#     stream = DocumentStream(
#         name="sample_resume.pdf",
#         stream=BytesIO(pdf_bytes)
#     )

#     # Initialize Docling
#     converter = DocumentConverter(show_progress=True)

#     # Parse the resume
#     result = converter.convert(stream)

#     print("\nConversion status:", result.status)

#     # Get structured document
#     doc = result.document

#     candidate = Candidate.objects.create(
#         name="Hrishi Test",
#         email="hrishi.test@example.com",
#         phone="9876543210"
#     )

#     resume = Resume.objects.create(
#         candidate=candidate,
#         file="resumes/sample_resume.pdf"
#     )

#     resume2 = Resume.objects.create(
#             candidate=candidate,
#             file="resumes/sample_resume_2.pdf"
#     )   

#     resume3 = Resume.objects.create(
#             candidate=candidate,
#             file="resumes/sample_resume_3.pdf"
#     )


#     resume4 = Resume.objects.create(
#             candidate=candidate,
#             file="resumes/sample_resume_4.pdf"
#     )


#     resume5= Resume.objects.create(
#             candidate=candidate,
#             file="resumes/sample_resume_5.pdf"
#     )

#     resume6 = Resume.objects.create(
#             candidate=candidate,
#             file="resumes/sample_resume_6.pdf"
#     )

#     resume7 = Resume.objects.create(
#             candidate=candidate,
#             file="resumes/sample_resume_7.pdf"
#     )



#     print("\n========== DOCUMENT STRUCTURE ==========")

#     for item, level in doc.iterate_items():
#         print(
#             "TYPE:", type(item).__name__,
#             "LABEL:", getattr(item, "label", None),
#             "TEXT:", getattr(item, "text", None),
#             "PROV:", getattr(item, "prov", None)
#         )

#     # Export parsed content as Markdown
#     markdown = doc.export_to_markdown()

#     print("\n========== PARSED RESUME ==========\n")
#     print(markdown)

#     # Save output for inspection
#     output_path = BASE_DIR / "samples" / "parsed_resume.md"
#     output_path.write_text(markdown, encoding="utf-8")

#     print(f"\nParsed output saved to: {output_path}")



#     chunker = HybridChunker(
#         max_tokens=256,
#         merge_peers=True
#     )

#     # Generate chunks
#     chunks = list(chunker.chunk(dl_doc=doc))

    

#     # Convert DocChunk objects into contextualized text
#     texts = [
#         chunker.contextualize(chunk)
#         for chunk in chunks
#     ]


#     embmodel = SentenceTransformer(
#             "sentence-transformers/all-MiniLM-L6-v2"
#         )


#     embeddings = embmodel.encode(
#             texts,
#             normalize_embeddings=True,
#             batch_size=32,
#             show_progress_bar=True
#         )


#     lembeddings = embeddings.tolist()

   

#     # Inspect chunks and their embeddings
#     for i, (chunk, embedding) in enumerate(zip(chunks, lembeddings)):

#         print("\n" + "=" * 60)

#         print("CHUNK:", i + 1)
#         print("HEADINGS:", chunk.meta.headings)
#         print("RAW CONTENT:", chunk.text)

#         print("\nCONTEXTUALIZED CONTENT:", texts[i])

#         print("\nEmbedding dimensions:", len(embedding))
#         print("First 10 values:", embedding[:10])



#     # Get the Resume record from PostgreSQL.
#     resume = Resume.objects.get(id=1)

#     # Persist chunks and embeddings.
#     saved_count = save_resume_chunks(
#         resume=resume,
#         chunks=chunks,
#         texts=texts,
#         embeddings=lembeddings
#     )

#     print(f"Successfully saved {saved_count} chunks!")




# if __name__ == "__main__":
#     main()





from pathlib import Path
from io import BytesIO
import os
import sys

import django

from docling.datamodel.base_models import DocumentStream
from docling.document_converter import DocumentConverter
from docling.chunking import HybridChunker
from sentence_transformers import SentenceTransformer


# ==========================================
# PROJECT CONFIGURATION
# ==========================================

BASE_DIR = Path(__file__).resolve().parent.parent
SAMPLES_DIR = BASE_DIR / "samples"

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
sys.path.insert(0, str(BASE_DIR))

django.setup()

from apps.candidates.models import Candidate
from apps.resumes.models import Resume
from apps.resumes.services import save_resume_chunks


MODEL_NAME = "sentence-transformers/all-MiniLM-L6-v2"


# ==========================================
# MAIN PIPELINE
# ==========================================

def main():

    # Find all seven sample resumes
    pdf_files = sorted(SAMPLES_DIR.glob("sample_resume*.pdf"))

    if not pdf_files:
        raise FileNotFoundError("No sample resumes found!")

    print(f"Found {len(pdf_files)} resumes")

    # Initialize models only once
    converter = DocumentConverter(show_progress=True)

    chunker = HybridChunker(
        max_tokens=256,
        merge_peers=True
    )

    embmodel = SentenceTransformer(MODEL_NAME)

    # Process each resume independently
    for index, pdf_path in enumerate(pdf_files, start=1):

        print("\n" + "#" * 70)
        print(f"PROCESSING RESUME {index}: {pdf_path.name}")
        print("#" * 70)

        # ----------------------------------
        # 1. Read PDF
        # ----------------------------------

        pdf_bytes = pdf_path.read_bytes()

        stream = DocumentStream(
            name=pdf_path.name,
            stream=BytesIO(pdf_bytes)
        )

        # ----------------------------------
        # 2. Parse using Docling
        # ----------------------------------

        result = converter.convert(stream)

        print("Conversion status:", result.status)

        doc = result.document

        # ----------------------------------
        # 3. Export Markdown
        # ----------------------------------

        markdown = doc.export_to_markdown()

        output_path = SAMPLES_DIR / f"parsed_{pdf_path.stem}.md"

        output_path.write_text(
            markdown,
            encoding="utf-8"
        )

        print("Markdown saved:", output_path.name)

        # ----------------------------------
        # 4. Create Candidate and Resume
        # ----------------------------------

        candidate = Candidate.objects.create(
            name=f"Test Candidate {index}",
            email=f"test_candidate_{index}@example.com",
            phone=f"98765432{index:02d}"
        )

        resume = Resume.objects.create(
            candidate=candidate,
            file=f"resumes/{pdf_path.name}"
        )

        # ----------------------------------
        # 5. Generate chunks
        # ----------------------------------

        chunks = list(chunker.chunk(dl_doc=doc))

        texts = [
            chunker.contextualize(chunk)
            for chunk in chunks
        ]

        print(f"Generated {len(chunks)} chunks")

        if not texts:
            print("No chunks generated. Skipping embedding.")
            continue

        # ----------------------------------
        # 6. Generate embeddings
        # ----------------------------------

        embeddings = embmodel.encode(
            texts,
            normalize_embeddings=True,
            batch_size=32,
            show_progress_bar=False
        )

        lembeddings = embeddings.tolist()

        print("Embedding dimensions:", len(lembeddings[0]))

        # ----------------------------------
        # 7. Save chunks and embeddings
        # ----------------------------------

        saved_count = save_resume_chunks(
            resume=resume,
            chunks=chunks,
            texts=texts,
            embeddings=lembeddings
        )

        print(f"Candidate ID: {candidate.id}")
        print(f"Resume ID: {resume.id}")
        print(f"Chunks saved: {saved_count}")

    print("\n" + "=" * 70)
    print("ALL RESUMES PROCESSED SUCCESSFULLY!")
    print("=" * 70)


if __name__ == "__main__":
    main()


  