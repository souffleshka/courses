"""
CRUD операции

Содержит все операции для работы с базой данных.
"""

from .booking import cancel_booking, create_booking, get_booking, get_user_bookings
from .course import (
    cancel_course,
    create_course,
    get_course,
    get_course_participants_count,
    get_courses,
    get_courses_by_organizer,
    get_user_courses_with_status,
    is_course_booked_by_user,
)
from .user import (
    authenticate_user,
    create_user,
    get_user,
    get_user_by_email,
    get_user_by_username,
)

__all__ = [
    "get_user",
    "get_user_by_email",
    "get_user_by_username",
    "create_user",
    "authenticate_user",
    "get_courses",
    "get_course",
    "get_courses_by_organizer",
    "create_course",
    "cancel_course",
    "get_course_participants_count",
    "is_course_booked_by_user",
    "get_user_courses_with_status",
    "create_booking",
    "cancel_booking",
    "get_user_bookings",
    "get_booking",
]
