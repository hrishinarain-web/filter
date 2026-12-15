
import fitz
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
PDF_PATH = BASE_DIR / "samples" / "sample_resume_2.pdf"


def extract_blocks(pdf_path):

    doc = fitz.open(pdf_path)

    print(f"\nPDF: {pdf_path.name}")
    print(f"Total pages: {len(doc)}")

    for page_number, page in enumerate(doc, start=1):

        print(f"\n{'=' * 80}")
        print(f"PAGE {page_number}")
        print(f"{'=' * 80}")

        blocks = page.get_text("blocks", sort=False)

        for block_number, block in enumerate(blocks, start=1):

            x0, y0, x1, y1, text = block[:5]
            block_type = block[6] if len(block) > 6 else None

            text = text.strip()

            if not text:
                continue

            print(f"\n--- BLOCK {block_number} ---")
            print(f"Bounding box: ({x0:.2f}, {y0:.2f}, {x1:.2f}, {y1:.2f})")
            print(f"Block type: {block_type}")
            print(f"Text:\n{text}")


def main():

    if not PDF_PATH.exists():
        raise FileNotFoundError(
            f"Resume not found: {PDF_PATH}"
        )

    extract_blocks(PDF_PATH)


if __name__ == "__main__":
    main()
