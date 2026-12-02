
from pathlib import Path
from io import BytesIO

from docling.datamodel.base_models import DocumentStream
from docling.document_converter import DocumentConverter
from docling.chunking import HybridChunker
from sentence_transformers import SentenceTransformer

BASE_DIR = Path(__file__).resolve().parent.parent
PDF_PATH = BASE_DIR / "samples" / "sample_resume.pdf"



# def generate_embedding(self, text: str):
#     embedding = self.model.encode(
#         text,
#         normalize_embeddings=True
#     )

#     return embedding.tolist()

# def generate_embeddings(self, texts: list[str]):
#     embeddings = self.model.encode(
#         texts,
#         normalize_embeddings=True,
#         batch_size=32,
#         show_progress_bar=True
#     )

#     return embeddings.tolist()



def main():
    if not PDF_PATH.exists():
        raise FileNotFoundError(f"Resume not found: {PDF_PATH}")

    # Read the pre-saved PDF into memory
    pdf_bytes = PDF_PATH.read_bytes()

    print(f"Loaded PDF: {len(pdf_bytes)} bytes")

    # Wrap the in-memory bytes as a Docling document
    stream = DocumentStream(
        name="sample_resume.pdf",
        stream=BytesIO(pdf_bytes)
    )

    # Initialize Docling
    converter = DocumentConverter(show_progress=True)

    # Parse the resume
    result = converter.convert(stream)

    print("\nConversion status:", result.status)

    # Get structured document
    doc = result.document

    # Export parsed content as Markdown
    markdown = doc.export_to_markdown()

    print("\n========== PARSED RESUME ==========\n")
    print(markdown)

    # Save output for inspection
    output_path = BASE_DIR / "samples" / "parsed_resume.md"
    output_path.write_text(markdown, encoding="utf-8")

    print(f"\nParsed output saved to: {output_path}")



    chunker = HybridChunker(
        max_tokens=256,
        merge_peers=True
    )

    # Generate chunks
    chunks = list(chunker.chunk(dl_doc=doc))

    # texts = [
    #     chunk["content"]
    #     for chunk in chunks
    # ]

    # Convert DocChunk objects into contextualized text
    texts = [
        chunker.contextualize(chunk)
        for chunk in chunks
    ]


    embmodel = SentenceTransformer(
            "sentence-transformers/all-MiniLM-L6-v2"
        )


    embeddings = embmodel.encode(
            texts,
            normalize_embeddings=True,
            batch_size=32,
            show_progress_bar=True
        )


    lembeddings = embeddings.tolist()

    # print(f"\nTotal chunks: {len(chunks)}")

    # for i, chunk in enumerate(chunks):
    #     print(f"\n========== CHUNK {i + 1} ==========")

    #     # Actual extracted text
    #     print("Raw text:", chunk.text)

    #     # Section headings
    #     print("Headings:", chunk.meta.headings)

    #     # Text enriched with heading context
    #     print("Embedding text:", chunker.contextualize(chunk))

    # # 4. Inspect embeddings
    # for chunk, embedding in zip(chunks, lembeddings):

    #     print("\n" + "=" * 60)

    #     print("CHUNK:", chunk["index"])
    #     print("HEADINGS:", chunk["headings"])
    #     print("CONTENT:", chunk["content"])

    #     print("\nEmbedding dimensions:", len(embedding))
    #     print("First 10 values:", embedding[:10])

    # Inspect chunks and their embeddings
    for i, (chunk, embedding) in enumerate(zip(chunks, lembeddings)):

        print("\n" + "=" * 60)

        print("CHUNK:", i + 1)
        print("HEADINGS:", chunk.meta.headings)
        print("RAW CONTENT:", chunk.text)

        print("\nCONTEXTUALIZED CONTENT:", texts[i])

        print("\nEmbedding dimensions:", len(embedding))
        print("First 10 values:", embedding[:10])




if __name__ == "__main__":
    main()


  