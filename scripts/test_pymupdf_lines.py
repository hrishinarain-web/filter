
import pymupdf
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
PDF_PATH = BASE_DIR / "samples" / "sample_resume_2.pdf"


def extract_lines(pdf_path):
    doc = pymupdf.open(pdf_path)

    print(f"\nPDF: {pdf_path.name}")
    print(f"Total pages: {len(doc)}")

    for page_number, page in enumerate(doc, start=1):
        print(f"\n{'=' * 80}")
        print(f"PAGE {page_number}")
        print(f"{'=' * 80}")

        data = page.get_text("dict", sort=False)

        for block_number, block in enumerate(data["blocks"], start=1):
            if block.get("type") != 0:
                continue

            for line_number, line in enumerate(block["lines"], start=1):
                text = "".join(
                    span["text"] for span in line["spans"]
                ).strip()

                if not text:
                    continue

                x0, y0, x1, y1 = line["bbox"]

                print(
                    f"\nB{block_number}.L{line_number} "
                    f"| bbox=({x0:.1f}, {y0:.1f}, "
                    f"{x1:.1f}, {y1:.1f})"
                )
                print(text)


if __name__ == "__main__":
    if not PDF_PATH.exists():
        raise FileNotFoundError(PDF_PATH)

    extract_lines(PDF_PATH)
