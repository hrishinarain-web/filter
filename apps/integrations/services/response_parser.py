
def extract_uploaded_files(response):
    """
    Extract uploaded file information from one Google Forms response.

    Returns a list of dictionaries containing:
    response_id, question_id, file_id, file_name, mime_type.
    """

    response_id = response.get("responseId")
    answers = response.get("answers", {})

    uploaded_files = []
    seen_file_ids = set()

    for question_id, answer in answers.items():
        file_upload_data = answer.get("fileUploadAnswers", {})
        files = file_upload_data.get("answers", [])

        for file_info in files:
            file_id = file_info.get("fileId")

            # Ignore malformed entries and duplicate file IDs.
            if not file_id or file_id in seen_file_ids:
                continue

            seen_file_ids.add(file_id)

            uploaded_files.append({
                "response_id": response_id,
                "question_id": question_id,
                "file_id": file_id,
                "file_name": file_info.get("fileName"),
                "mime_type": file_info.get("mimeType"),
            })

    return uploaded_files
