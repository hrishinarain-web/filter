
# def build_section_chunks(sections, tokenizer, max_tokens=256):
#     """
#     Convert PyMuPDF sections into token-limited chunks.

#     Each chunk belongs to exactly one resume section.
#     Page numbers and source lines are retained as metadata.
#     """

#     chunks = []

#     for section in sections:
#         section_name = section["name"]
#         lines = section["content"]

#         if not lines:
#             continue

#         current_lines = []
#         current_text = []
#         current_tokens = 0

#         def save_chunk():
#             if not current_lines:
#                 return

#             text = "\n".join(current_text)

#             chunks.append({
#                 "text": text,
#                 "section": section_name,
#                 "page_numbers": sorted({
#                     line["page_number"]
#                     for line in current_lines
#                 }),
#                 "source_lines": current_lines.copy(),
#             })

#         for line in lines:
#             line_text = line["text"].strip()

#             if not line_text:
#                 continue

#             line_tokens = tokenizer.encode(
#                 line_text,
#                 add_special_tokens=False
#             )

#             # Split unusually long individual lines.
#             if len(line_tokens) > max_tokens:
#                 save_chunk()

#                 current_lines = []
#                 current_text = []
#                 current_tokens = 0

#                 for start in range(0, len(line_tokens), max_tokens):
#                     token_part = line_tokens[
#                         start:start + max_tokens
#                     ]

#                     chunks.append({
#                         "text": tokenizer.decode(token_part),
#                         "section": section_name,
#                         "page_numbers": [line["page_number"]],
#                         "source_lines": [line],
#                     })

#                 continue

#             # Start a new chunk when the token limit is reached.
#             if current_tokens + len(line_tokens) > max_tokens:
#                 save_chunk()

#                 current_lines = []
#                 current_text = []
#                 current_tokens = 0

#             current_lines.append(line)
#             current_text.append(line_text)
#             current_tokens += len(line_tokens)

#         save_chunk()

#     return chunks






def build_section_chunks(sections, tokenizer, max_tokens=256):
    """
    Convert PyMuPDF sections into token-limited chunks.

    Each chunk belongs to exactly one resume section.
    The token limit includes special tokens added by the tokenizer.
    """

    chunks = []

    def count_tokens(text):
        return len(
            tokenizer.encode(text, add_special_tokens=True)
        )

    for section in sections:
        section_name = section["name"]
        lines = section["content"]

        if not lines:
            continue

        current_lines = []
        current_text = []

        def save_chunk():
            if not current_lines:
                return

            text = "\n".join(current_text)

            chunks.append({
                "text": text,
                "section": section_name,
                "page_numbers": sorted({
                    line["page_number"]
                    for line in current_lines
                }),
                "source_lines": current_lines.copy(),
            })

        def split_long_line(line, line_text):
            """
            Split a single line that exceeds the model's token limit.
            Each resulting piece is checked with special tokens included.
            """

            token_ids = tokenizer.encode(
                line_text,
                add_special_tokens=False
            )

            start = 0

            while start < len(token_ids):
                end = min(start + max_tokens, len(token_ids))

                while end > start:
                    token_part = token_ids[start:end]
                    text_part = tokenizer.decode(token_part)

                    if count_tokens(text_part) <= max_tokens:
                        break

                    end -= 1

                if end == start:
                    raise ValueError(
                        "Unable to split line within token budget."
                    )

                chunks.append({
                    "text": text_part,
                    "section": section_name,
                    "page_numbers": [line["page_number"]],
                    "source_lines": [line],
                })

                start = end

        for line in lines:
            line_text = line["text"].strip()

            if not line_text:
                continue

            # Check the complete line, including special tokens.
            if count_tokens(line_text) > max_tokens:
                save_chunk()

                current_lines = []
                current_text = []

                split_long_line(line, line_text)
                continue

            # Check the complete prospective chunk.
            candidate_text = "\n".join(
                current_text + [line_text]
            )

            if count_tokens(candidate_text) > max_tokens:
                save_chunk()

                current_lines = []
                current_text = []

            current_lines.append(line)
            current_text.append(line_text)

        # Save the remaining lines in this section.
        save_chunk()

    return chunks
