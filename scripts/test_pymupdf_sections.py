
import pymupdf
import re
from pathlib import Path
from collections import OrderedDict

BASE_DIR = Path(__file__).resolve().parent.parent
PDF_PATH = BASE_DIR / "samples" / "sample_resume_2.pdf"

# Initial heading dictionary.
# We can expand this after testing more resumes.
SECTION_HEADINGS = {
    "education": "Education",
    "professional skills": "Skills",
    "skills": "Skills",
    "technical skills": "Skills",
    "experience": "Experience",
    "work experience": "Experience",
    "professional experience": "Experience",
    "academic projects": "Projects",
    "projects": "Projects",
    "personal projects": "Projects",
    "certifications": "Certifications",
    "achievements": "Achievements",
    "publications": "Publications",
    "summary": "Summary",
    "professional summary": "Summary",
}


def normalize_text(text):
    text = text.lower().strip()
    text = re.sub(r"[^a-z0-9 ]", "", text)
    return " ".join(text.split())


def identify_section_heading(text):
    normalized = normalize_text(text)
    return SECTION_HEADINGS.get(normalized)


def extract_lines(page):
    page_data = page.get_text("dict", sort=False)
    lines = []

    for block_number, block in enumerate(page_data["blocks"], start=1):
        if block.get("type") != 0:
            continue

        for line_number, line in enumerate(block["lines"], start=1):
            text = "".join(
                span["text"] for span in line["spans"]
            ).strip()

            if not text:
                continue

            lines.append({
                "text": text,
                "bbox": line["bbox"],
                "block_number": block_number,
                "line_number": line_number,
            })

    return lines


def split_into_sections(lines):
    sections = OrderedDict()
    current_section = "Header / Unclassified"

    sections[current_section] = []

    for line in lines:
        heading = identify_section_heading(line["text"])

        if heading:
            current_section = heading

            # Keep the heading's original text and coordinates.
            sections.setdefault(current_section, {
                "heading": line,
                "content": []
            })

            # If this section already exists, start a new occurrence.
            if isinstance(sections[current_section], dict):
                sections[current_section]["heading"] = line

            continue

        if current_section == "Header / Unclassified":
            sections[current_section].append(line)
        else:
            sections[current_section]["content"].append(line)

    return sections


def print_sections(sections):
    for section_name, section_data in sections.items():
        print(f"\n{'=' * 80}")
        print(f"SECTION: {section_name}")
        print(f"{'=' * 80}")

        if section_name == "Header / Unclassified":
            lines = section_data
        else:
            heading = section_data["heading"]
            print(f"Heading: {heading['text']}")
            print(f"Heading bbox: {heading['bbox']}")
            lines = section_data["content"]

        for line in lines:
            print(f"\n{line['text']}")
            print(f"  bbox: {line['bbox']}")
            print(
                f"  source: B{line['block_number']}"
                f".L{line['line_number']}"
            )


def main():
    if not PDF_PATH.exists():
        raise FileNotFoundError(f"Resume not found: {PDF_PATH}")

    doc = pymupdf.open(PDF_PATH)

    print(f"PDF: {PDF_PATH.name}")
    print(f"Total pages: {len(doc)}")

    for page_number, page in enumerate(doc, start=1):
        print(f"\n\n######## PAGE {page_number} ########")

        lines = extract_lines(page)
        sections = split_into_sections(lines)

        print_sections(sections)


if __name__ == "__main__":
    main()
