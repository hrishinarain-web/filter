
from pathlib import Path

from apps.resumes.pymupdf_parser import parse_resume


BASE_DIR = Path(__file__).resolve().parent.parent
PDF_PATH = BASE_DIR / "samples" / "sample_resume_2.pdf"


def main():
    if not PDF_PATH.exists():
        raise FileNotFoundError(PDF_PATH)

    with open(PDF_PATH, "rb") as pdf_file:
        result = parse_resume(pdf_file.read())

    print("\nEXTRACTED SECTIONS")
    print("=" * 80)

    for section in result["sections"]:
        print(f"\nSECTION: {section['name']}")

        if section["heading"]:
            print(f"Heading: {section['heading']['text']}")

        for line in section["content"]:
            print(
                f"Page {line['page_number']} | "
                f"{line['text']} | "
                f"BBox: {line['bbox']}"
            )

    experience = result["experience"]

    print("\nTOTAL PROFESSIONAL EXPERIENCE")
    print("=" * 80)

    print(f"Detected date ranges: {len(experience['date_ranges'])}")

    for item in experience["date_ranges"]:
        print(
            f"{item['start']} - {item['end']} "
            f"(Page {item['page_number']})"
        )

    print(f"\nTotal months: {experience['total_months']}")
    print(
        f"Total YOE: {experience['years']} years "
        f"and {experience['months']} months"
    )


if __name__ == "__main__":
    main()
