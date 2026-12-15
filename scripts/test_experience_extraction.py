
from pathlib import Path
import pymupdf



BASE_DIR = Path(__file__).resolve().parent.parent
PDF_PATH = BASE_DIR / "samples" / "sample_resume_2.pdf"

SECTION_HEADINGS = {
    "education": "Education",
    "skills": "Professional Skills",
    "experience": "Experience",
    "projects": "Academic Projects",
}


def extract_lines(page):
    lines = []

    blocks = page.get_text("dict")["blocks"]

    for block_number, block in enumerate(blocks):
        if "lines" not in block:
            continue

        for line_number, line in enumerate(block["lines"]):
            spans = line["spans"]

            text = "".join(span["text"] for span in spans).strip()

            if not text:
                continue

            lines.append({
                "text": text,
                "bbox": line["bbox"],
                "block_number": block_number,
                "line_number": line_number,
            })

    return sorted(lines, key=lambda x: (x["bbox"][1], x["bbox"][0]))


def extract_experience_section(lines):
    experience_lines = []
    inside_experience = False

    for line in lines:
        text = line["text"].strip().lower()

        # Detect section boundaries
        if text in [heading.lower() for heading in SECTION_HEADINGS.values()]:

            if text == SECTION_HEADINGS["experience"].lower():
                inside_experience = True
                continue

            elif inside_experience:
                break

        if inside_experience:
            experience_lines.append(line)

    return experience_lines


def main():
    if not PDF_PATH.exists():
        raise FileNotFoundError(f"Resume not found: {PDF_PATH}")

    doc = pymupdf.open(PDF_PATH)

    print(f"PDF: {PDF_PATH.name}")
    print(f"Total pages: {len(doc)}")

    for page_number, page in enumerate(doc, start=1):

        lines = extract_lines(page)
        experience_lines = extract_experience_section(lines)

        if not experience_lines:
            continue

        print(f"\n{'=' * 90}")
        print(f"EXPERIENCE SECTION - PAGE {page_number}")
        print(f"{'=' * 90}")

        for line in experience_lines:
            print(f"\n{line['text']}")
            print(f"  BBox: {line['bbox']}")
            print(
                f"  Source: "
                f"B{line['block_number']}.L{line['line_number']}"
            )


if __name__ == "__main__":
    main()
