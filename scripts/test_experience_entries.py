
from pathlib import Path
import re
import pymupdf
from datetime import date,datetime


BASE_DIR = Path(__file__).resolve().parent.parent
PDF_PATH = BASE_DIR / "samples" / "sample_resume_2.pdf"
SECTION_HEADINGS = {
    "education",
    "professional skills",
    "experience",
    "academic projects",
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




def date_to_month_index(date_text):
    date_text = date_text.strip().lower()

    # Handle Present and Current
    if date_text in {"present", "current"}:
        today = date.today()
        return today.year * 12 + (today.month - 1)

    # Handle MM/YYYY
    if "/" in date_text:
        month, year = map(int, date_text.split("/"))
        return year * 12 + (month - 1)

    # Handle month name + year
    parts = date_text.split()

    if len(parts) == 2:
        month_name, year = parts

        month = datetime.strptime(
            month_name[:3].title(), "%b"
        ).month

        return int(year) * 12 + (month - 1)

    # Handle year only
    year = int(date_text)
    return year * 12







def calculate_period_duration(start_text, end_text):
    start_month = date_to_month_index(start_text)
    end_month = date_to_month_index(end_text)

    return end_month - start_month + 1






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
def calculate_total_experience(date_ranges):
    periods = []

    for date_range in date_ranges:
        start = date_to_month_index(date_range["start"])
        end = date_to_month_index(date_range["end"])

        if start > end:
            continue

        periods.append((start, end))

    # Sort periods by their start month
    periods.sort()

    if not periods:
        return 0

    total_months = 0
    current_start, current_end = periods[0]

    for start, end in periods[1:]:

        # Overlapping or consecutive periods
        if start <= current_end + 1:
            current_end = max(current_end, end)

        else:
            total_months += current_end - current_start + 1
            current_start, current_end = start, end

    # Add the final period
    total_months += current_end - current_start + 1

    return total_months

def extract_date_ranges(experience_lines):
    date_ranges = []

    for line_index, line in enumerate(experience_lines):
        matches = DATE_RANGE_PATTERN.finditer(line["text"])

        for match in matches:
            date_ranges.append({
                "start": match.group("start"),
                "end": match.group("end"),
                "text": match.group(0),
                "line_index": line_index,
                "line": line,
            })

    return date_ranges

def main():
    if not PDF_PATH.exists():
        raise FileNotFoundError(PDF_PATH)

    doc = pymupdf.open(PDF_PATH)

    for page_number, page in enumerate(doc, start=1):
        lines = extract_lines(page)
        experience_lines = get_experience_lines(lines)

        

        date_ranges = extract_date_ranges(experience_lines)
        total_months = calculate_total_experience(date_ranges)

        years = total_months // 12
        months = total_months % 12

        print("\nTOTAL PROFESSIONAL EXPERIENCE:")
        print(f"{total_months} months")
        print(f"{years} years and {months} months")

        print(f"\nPAGE {page_number}")
        print("=" * 80)

        print("DETECTED EMPLOYMENT DATE RANGES:")

        for date_range in date_ranges:
            start_month = date_to_month_index(date_range["start"])
            end_month = date_to_month_index(date_range["end"])

            duration = end_month - start_month + 1

            print(
                f"Start: {date_range['start']} | "
                f"End: {date_range['end']} | "
                f"Duration: {duration} months"
            )

if __name__ == "__main__":
    main()
