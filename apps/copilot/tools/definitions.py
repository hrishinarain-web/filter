
TOOL_DEFINITIONS = [
    {
        "name": "fill_text",
        "description": (
            "Enter text into a text input, email input, telephone input, "
            "or textarea."
        ),
        "input_schema": {
            "type": "object",
            "properties": {
                "element_id": {
                    "type": "string",
                    "description": "Unique ID of the target DOM element.",
                },
                "value": {
                    "type": "string",
                    "description": "Text to enter into the element.",
                },
            },
            "required": ["element_id", "value"],
            "additionalProperties": False,
        },
    },
    {
        "name": "select_option",
        "description": "Select an option from a standard HTML select element.",
        "input_schema": {
            "type": "object",
            "properties": {
                "element_id": {
                    "type": "string",
                    "description": "Unique ID of the select element.",
                },
                "value": {
                    "type": "string",
                    "description": "Value of the option to select.",
                },
            },
            "required": ["element_id", "value"],
            "additionalProperties": False,
        },
    },
    {
        "name": "set_checkbox",
        "description": "Set a checkbox to checked or unchecked.",
        "input_schema": {
            "type": "object",
            "properties": {
                "element_id": {
                    "type": "string",
                    "description": "Unique ID of the checkbox.",
                },
                "checked": {
                    "type": "boolean",
                    "description": "Whether the checkbox should be checked.",
                },
            },
            "required": ["element_id", "checked"],
            "additionalProperties": False,
        },
    },
    {
        "name": "select_radio",
        "description": "Select a specific radio button option.",
        "input_schema": {
            "type": "object",
            "properties": {
                "element_id": {
                    "type": "string",
                    "description": "Unique ID of the specific radio option.",
                },
            },
            "required": ["element_id"],
            "additionalProperties": False,
        },
    },
    {
        "name": "click_element",
        "description": (
            "Click a safe interactive element, such as a button, link, "
            "or expandable section. Never submit an application or perform "
            "a sensitive or irreversible action."
        ),
        "input_schema": {
            "type": "object",
            "properties": {
                "element_id": {
                    "type": "string",
                    "description": "Unique ID of the target element.",
                },
            },
            "required": ["element_id"],
            "additionalProperties": False,
        },
    },
    {
        "name": "upload_file",
        "description": (
            "Upload a file explicitly authorized by the user, such as "
            "their resume."
        ),
        "input_schema": {
            "type": "object",
            "properties": {
                "element_id": {
                    "type": "string",
                    "description": "Unique ID of the file input element.",
                },
                "file_reference": {
                    "type": "string",
                    "enum": ["resume"],
                    "description": "Reference to the authorized resume.",
                },
            },
            "required": ["element_id", "file_reference"],
            "additionalProperties": False,
        },
    },
]
