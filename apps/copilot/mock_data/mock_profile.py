from copy import deepcopy

MOCK_PROFILE = {
    "personal": {
        "first_name": "Hrishi",
        "last_name": "Raj",
        "middle_name": None,
        "email": None,
        "mobile": None,
        "gender": None,
        "current_location": None,
    },

    "professional": {
        "experience_years": None,
        "experience_months": None,
        "current_salary": None,
        "expected_salary": None,
        "available_to_join_days": None,
        "skills": [],
        "experience_details": [],
        "education": [
            {
                "institution": "NIT Patna",
                "degree": "B.Tech",
                "field_of_study": "Electrical Engineering",
                "graduation_year": 2026,
                "cgpa": 7.18,
            }
        ],
    },

    "documents": {
        "primary_resume": None,
        "additional_documents": [],
    },
}


def get_mock_profile():
    return deepcopy(MOCK_PROFILE)