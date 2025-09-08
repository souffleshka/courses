from typing import Optional

from sqlalchemy import and_
from sqlalchemy.orm import Session

from app.models.booking import Booking
from app.models.course import Course, CourseStatus
from app.schemas.booking import BookingCreate


def create_booking(
    db: Session, booking: BookingCreate, user_id: int
) -> Optional[Booking]:
    """Создание бронирования курса"""
    # Проверяем, что курс существует и активен
    course = (
        db.query(Course)
        .filter(
            and_(
                Course.course_id == booking.course_id,
                Course.status == CourseStatus.ACTIVE,
            )
        )
        .first()
    )

    if not course:
        return None

    # Проверяем, что пользователь еще не забронировал этот курс
    existing_booking = (
        db.query(Booking)
        .filter(
            and_(Booking.course_id == booking.course_id, Booking.user_id == user_id)
        )
        .first()
    )

    if existing_booking:
        return None

    # Создаем новое бронирование
    db_booking = Booking(course_id=booking.course_id, user_id=user_id)
    db.add(db_booking)
    db.commit()
    db.refresh(db_booking)
    return db_booking


def cancel_booking(db: Session, course_id: int, user_id: int) -> bool:
    """Отмена бронирования курса"""
    booking = (
        db.query(Booking)
        .filter(and_(Booking.course_id == course_id, Booking.user_id == user_id))
        .first()
    )

    if not booking:
        return False

    db.delete(booking)
    db.commit()
    return True


def get_user_bookings(db: Session, user_id: int) -> list:
    """Получение всех бронирований пользователя"""
    return db.query(Booking).filter(Booking.user_id == user_id).all()


def get_booking(db: Session, course_id: int, user_id: int) -> Optional[Booking]:
    """Получение конкретного бронирования"""
    return (
        db.query(Booking)
        .filter(and_(Booking.course_id == course_id, Booking.user_id == user_id))
        .first()
    )
