
from pathlib import Path
import re
import pymupdf


BASE_DIR = Path(__file__).resolve().parent.parent
PDF_PATH = BASE_DIR / "samples" / "sample_resume_2.pdf"
SECTION_HEADINGS = {
    "education",
    "professional skills",
    "experience",
    "academic projects",
}

DATE_PATTERN = re.compile(
    r"\b("
    r"jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|"
    r"may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|"
    r"sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?"
    r")\s+\d{4}\s*[-–—]\s*"
    r"("
    r"jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|"
    r"may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|"
    r"sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?"
    r")?\s*\d{0,4}|"
    r"\b\d{1,2}/\d{4}\s*[-–—]\s*(?:\d{1,2}/\d{4}|present|current)"
    r"|\b(?:present|current)\b",
    re.IGNORECASE,
)


def extract_lines(page):
    result = []

    blocks = page.get_text("dict")["blocks"]

    for block_number, block in enumerate(blocks):
        if "lines" not in block:
            continue

        for line_number, line in enumerate(block["lines"]):
            text = "".join(
                span["text"] for span in line["spans"]
            ).strip()

            if not text:
                continue

            result.append({
                "text": text,
                "bbox": line["bbox"],
                "block_number": block_number,
                "line_number": line_number,
            })

    return sorted(
        result,
        key=lambda item: (item["bbox"][1], item["bbox"][0])
    )


def get_experience_lines(lines):
    inside_experience = False
    result = []

    for line in lines:
        text = line["text"].strip().lower()

        if text == "experience":
            inside_experience = True
            continue

        if inside_experience and text in SECTION_HEADINGS - {"experience"}:
            break

        if inside_experience:
            result.append(line)

    return result


def is_date_line(text):
    return bool(DATE_PATTERN.search(text))


def extract_entries(lines):
    date_indices = [
        i for i, line in enumerate(lines)
        if is_date_line(line["text"])
    ]

    entries = []

    for date_index in date_indices:
        date_line = lines[date_index]

        # Find the preceding designation and company lines.
        designation = None
        company = None

        for i in range(date_index - 1, -1, -1):
            candidate = lines[i]

            if company is None and designation is None:
                designation = candidate
            elif company is None:
                company = candidate
                break

        if company is None or designation is None:
            continue

        # Responsibilities begin after the date line.
        next_entry_start = None

        for i in range(date_index + 1, len(lines)):
            if i in date_indices:
                # The next date identifies another entry.
                next_entry_start = i - 2
                break

        end = next_entry_start if next_entry_start is not None else len(lines)

        responsibilities = lines[date_index + 1:end]

        entries.append({
            "company": company,
            "designation": designation,
            "dates": date_line,
            "responsibilities": responsibilities,
        })

    return entries


def main():
    if not PDF_PATH.exists():
        raise FileNotFoundError(PDF_PATH)

    doc = pymupdf.open(PDF_PATH)

    for page_number, page in enumerate(doc, start=1):
        lines = extract_lines(page)
        experience_lines = get_experience_lines(lines)

        if not experience_lines:
            continue

        entries = extract_entries(experience_lines)

        print(f"\nPAGE {page_number}")
        print("=" * 80)

        for index, entry in enumerate(entries, start=1):
            print(f"\nEXPERIENCE ENTRY {index}")
            print("-" * 80)

            print("Company:", entry["company"]["text"])
            print("Designation:", entry["designation"]["text"])
            print("Dates:", entry["dates"]["text"])

            print("Responsibilities:")

            for responsibility in entry["responsibilities"]:
                print("  -", responsibility["text"])


if __name__ == "__main__":
    main()
