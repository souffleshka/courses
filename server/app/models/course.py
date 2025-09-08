import enum

from sqlalchemy import Column, DateTime, Enum, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.database import Base


class CourseStatus(enum.Enum):
    ACTIVE = "active"
    CANCELLED = "cancelled"
    COMPLETED = "completed"


class Course(Base):
    __tablename__ = "courses"

    course_id = Column(Integer, primary_key=True, index=True)
    title = Column(String(100), nullable=False)
    description = Column(Text, nullable=False)
    image_url = Column(String(300), nullable=True)
    price = Column(Integer, nullable=False)  # Цена курса
    datetime = Column(DateTime(timezone=True), nullable=False)  # Дата и время начала
    end_datetime = Column(
        DateTime(timezone=True), nullable=False
    )  # Дата и время окончания
    status = Column(Enum(CourseStatus), default=CourseStatus.ACTIVE, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Foreign key to user (organizer)
    organizer_id = Column(Integer, ForeignKey("users.user_id"), nullable=False)

    # Relationships
    organizer = relationship("User", back_populates="courses")
    bookings = relationship("Booking", back_populates="course")


# Alias for backward compatibility
Post = Course
