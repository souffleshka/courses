from datetime import datetime
from typing import Optional

from pydantic import BaseModel, validator

from app.core.config import settings
from app.models.course import CourseStatus


class CourseBase(BaseModel):
    title: str
    description: str
    image_url: Optional[str] = None
    price: int
    datetime: datetime
    end_datetime: datetime


class CourseCreate(CourseBase):
    @validator("datetime")
    def validate_datetime(cls, v):
        # Разрешаем создавать курсы начиная с текущего времени
        now = datetime.now(settings.timezone)
        if v < now:
            raise ValueError("Дата и время начала курса не могут быть в прошлом")
        return v

    @validator("end_datetime")
    def validate_end_datetime(cls, v, values):
        if "datetime" in values and v <= values["datetime"]:
            raise ValueError("Время окончания должно быть позже времени начала")
        return v


class CourseUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    image_url: Optional[str] = None

    def __init__(self, **data):
        filtered_data = {
            k: v for k, v in data.items() if k in ["title", "description", "image_url"]
        }
        super().__init__(**filtered_data)


class Course(CourseBase):
    course_id: int
    status: CourseStatus
    created_at: datetime
    organizer_id: int

    class Config:
        from_attributes = True


class CourseResponse(Course):
    participants_count: int = 0
    is_booked_by_user: bool = False


class CourseBooking(BaseModel):
    course_id: int


class CourseBookingResponse(BaseModel):
    course_id: int
    user_id: int

    class Config:
        from_attributes = True


class CourseWithStatus(Course):
    """Курс с информацией о статусе для пользователя"""

    user_status: str  # "предстоит", "отменен", "завершен"


class PostBase(BaseModel):
    title: str
    text: str
    tags: Optional[str] = None
    image_url: Optional[str] = None
    courses_limit: int = 100


class PostCreate(PostBase):
    pass


class Post(PostBase):
    post_id: int
    views_count: int = 0
    created_at: datetime

    class Config:
        from_attributes = True


class PostResponse(Post):
    courses_available: int = 0
    courses_booked: int = 0
    is_available: bool = True
    is_booked_by_user: bool = False
