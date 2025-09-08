"""
Pydantic схемы

Содержит все схемы для валидации и сериализации данных.
"""

from .auth import Token, TokenData
from .booking import Booking, BookingCreate, BookingResponse
from .post import (
    Course,
    CourseBooking,
    CourseBookingResponse,
    CourseCreate,
    CourseResponse,
    CourseWithStatus,
)
from .user import User, UserCreate, UserLogin, UserResponse, UserWithToken

__all__ = [
    "User",
    "UserCreate",
    "UserLogin",
    "UserResponse",
    "UserWithToken",
    "Course",
    "CourseCreate",
    "CourseResponse",
    "CourseBooking",
    "CourseBookingResponse",
    "CourseWithStatus",
    "Booking",
    "BookingCreate",
    "BookingResponse",
    "Token",
    "TokenData",
]
