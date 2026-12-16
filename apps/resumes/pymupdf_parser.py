
import re
from datetime import date, datetime

import pymupdf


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


MONTH_PATTERN = (
    r"Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|"
    r"May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|"
    r"Sep(?:t(?:ember)?)?|Oct(?:ober)?|"
    r"Nov(?:ember)?|Dec(?:ember)?"
)

DATE_TOKEN = (
    rf"(?:"
    rf"(?:{MONTH_PATTERN})\s+\d{{4}}"
    rf"|\d{{1,2}}/\d{{4}}"
    rf"|\d{{4}}"
    rf")"
)

DATE_RANGE_PATTERN = re.compile(
    rf"(?P<start>{DATE_TOKEN})"
    rf"\s*[-–—]\s*"
    rf"(?P<end>{DATE_TOKEN}|Present|Current)\b",
    re.IGNORECASE,
)


def normalize_text(text):
    text = text.lower().strip()
    text = re.sub(r"[^a-z0-9 ]", "", text)
    return " ".join(text.split())


def identify_section_heading(text):
    return SECTION_HEADINGS.get(normalize_text(text))


def extract_lines(page, page_number):
    """
    Extract text lines while preserving their positional information.
    """

    page_data = page.get_text("dict", sort=False)
    lines = []

    for block_number, block in enumerate(
        page_data["blocks"], start=1
    ):
        if block.get("type") != 0:
            continue

        for line_number, line in enumerate(
            block["lines"], start=1
        ):
            text = "".join(
                span["text"] for span in line["spans"]
            ).strip()

            if not text:
                continue

            lines.append({
                "text": text,
                "bbox": line["bbox"],
                "page_number": page_number,
                "block_number": block_number,
                "line_number": line_number,
            })

    # Preserve the reading order used in our experiments.
    return sorted(
        lines,
        key=lambda item: (
            item["bbox"][1],
            item["bbox"][0]
        )
    )


def extract_sections(doc):
    """
    Extract sections across the entire document.

    Section state is preserved between pages, so an Experience
    section can continue onto the next page.
    """

    sections = []
    current_section = {
        "name": "Header / Unclassified",
        "heading": None,
        "content": [],
    }

    sections.append(current_section)

    for page_number, page in enumerate(doc, start=1):
        lines = extract_lines(page, page_number)

        for line in lines:
            heading = identify_section_heading(line["text"])

            if heading:
                current_section = {
                    "name": heading,
                    "heading": line,
                    "content": [],
                }

                sections.append(current_section)
                continue

            current_section["content"].append(line)

    return sections


def date_to_month_index(date_text):
    date_text = date_text.strip().lower()

    if date_text in {"present", "current"}:
        today = date.today()
        return today.year * 12 + (today.month - 1)

    if "/" in date_text:
        month, year = map(int, date_text.split("/"))

        if not 1 <= month <= 12:
            raise ValueError(f"Invalid month: {date_text}")

        return year * 12 + (month - 1)

    parts = date_text.split()

    if len(parts) == 2:
        month_name, year = parts

        month = datetime.strptime(
            month_name[:3].title(), "%b"
        ).month

        return int(year) * 12 + (month - 1)

    year = int(date_text)
    return year * 12


def extract_experience_date_ranges(experience_sections):
    """
    Extract employment date ranges from all Experience sections.
    """

    date_ranges = []

    for section in experience_sections:
        for line in section["content"]:
            for match in DATE_RANGE_PATTERN.finditer(
                line["text"]
            ):
                date_ranges.append({
                    "start": match.group("start"),
                    "end": match.group("end"),
                    "text": match.group(0),
                    "page_number": line["page_number"],
                    "line": line,
                })

    return date_ranges


def calculate_total_experience(date_ranges):
    """
    Calculate inclusive calendar months, merging overlapping
    and consecutive employment periods.
    """

    periods = []

    for date_range in date_ranges:
        try:
            start = date_to_month_index(date_range["start"])
            end = date_to_month_index(date_range["end"])
        except (ValueError, TypeError):
            continue

        if start <= end:
            periods.append((start, end))

    if not periods:
        return 0

    periods.sort()

    total_months = 0
    current_start, current_end = periods[0]

    for start, end in periods[1:]:
        if start <= current_end + 1:
            current_end = max(current_end, end)
        else:
            total_months += current_end - current_start + 1
            current_start, current_end = start, end

    total_months += current_end - current_start + 1

    return total_months


def parse_resume(pdf_bytes):
    """
    Main entry point.

    Accepts PDF bytes and returns extracted sections and
    total professional experience.
    """

    doc = pymupdf.open(
        stream=pdf_bytes,
        filetype="pdf"
    )

    try:
        sections = extract_sections(doc)

        experience_sections = [
            section
            for section in sections
            if section["name"] == "Experience"
        ]

        date_ranges = extract_experience_date_ranges(
            experience_sections
        )

        total_months = calculate_total_experience(
            date_ranges
        )

        return {
            "sections": sections,
            "experience": {
                "date_ranges": date_ranges,
                "total_months": total_months,
                "years": total_months // 12,
                "months": total_months % 12,
            },
        }

    finally:
        doc.close()
