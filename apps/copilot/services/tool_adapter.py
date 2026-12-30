
from apps.copilot.tools.definitions import TOOL_DEFINITIONS


def get_openrouter_tools():
    """
    Convert our internal tool definitions into
    OpenAI-compatible tool definitions for OpenRouter.
    """

    tools = []

    for definition in TOOL_DEFINITIONS:
        tools.append({
            "type": "function",
            "function": {
                "name": definition["name"],
                "description": definition["description"],
                "parameters": definition["input_schema"],
            },
        })

    return tools
