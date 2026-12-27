from django.shortcuts import render


import json

from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_POST

from .services.llm_analyzer import analyze_page, LLMAnalyzerError


@csrf_exempt
@require_POST
def analyze_page_view(request):
    try:
        page_data = json.loads(request.body)

    except (json.JSONDecodeError, UnicodeDecodeError):
        return JsonResponse(
            {"error": "Invalid JSON request body."},
            status=400,
        )

    if not isinstance(page_data, dict):
        return JsonResponse(
            {"error": "Request body must be a JSON object."},
            status=400,
        )

    try:
        analysis = analyze_page(page_data)

        return JsonResponse({
            "success": True,
            "data": analysis,
        })

    except LLMAnalyzerError as exc:
        return JsonResponse(
            {
                "success": False,
                "error": str(exc),
            },
            status=502,
        )

    except Exception:
        return JsonResponse(
            {
                "success": False,
                "error": "An unexpected error occurred during page analysis.",
            },
            status=500,
        )
