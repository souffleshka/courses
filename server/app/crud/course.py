from datetime import datetime
from typing import List, Optional

from sqlalchemy import and_
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.booking import Booking
from app.models.course import Course, CourseStatus
from app.schemas.post import CourseCreate, CourseUpdate


def get_courses(db: Session, skip: int = 0, limit: int = 100) -> List[Course]:
    """Получение всех активных курсов"""
    # Сначала обновляем статусы завершенных курсов
    update_course_status_to_completed(db)

    return (
        db.query(Course)
        .filter(Course.status == CourseStatus.ACTIVE)
        .offset(skip)
        .limit(limit)
        .all()
    )


def get_course(db: Session, course_id: int) -> Optional[Course]:
    """Получение курса по ID"""
    # Сначала обновляем статусы завершенных курсов
    update_course_status_to_completed(db)

    return db.query(Course).filter(Course.course_id == course_id).first()


def get_courses_by_organizer(db: Session, organizer_id: int) -> List[Course]:
    """Получение всех курсов организатора"""
    # Сначала обновляем статусы завершенных курсов
    update_course_status_to_completed(db)

    return db.query(Course).filter(Course.organizer_id == organizer_id).all()


def create_course(db: Session, course: CourseCreate, organizer_id: int) -> Course:
    """Создание нового курса"""
    db_course = Course(
        title=course.title,
        description=course.description,
        image_url=course.image_url,
        price=course.price,
        datetime=course.datetime,
        end_datetime=course.end_datetime,
        organizer_id=organizer_id,
    )
    db.add(db_course)
    db.commit()
    db.refresh(db_course)
    return db_course


def cancel_course(db: Session, course_id: int) -> bool:
    """Отмена курса (изменение статуса на cancelled)"""
    course = db.query(Course).filter(Course.course_id == course_id).first()
    if not course:
        return False

    course.status = CourseStatus.CANCELLED
    db.commit()
    return True


def resume_course(db: Session, course_id: int) -> bool:
    """Возобновление курса (изменение статуса на active)"""
    course = db.query(Course).filter(Course.course_id == course_id).first()
    if not course:
        return False

    course.status = CourseStatus.ACTIVE
    db.commit()
    return True


def get_course_participants_count(db: Session, course_id: int) -> int:
    """Получение количества участников курса"""
    return db.query(Booking).filter(Booking.course_id == course_id).count()


def is_course_booked_by_user(db: Session, course_id: int, user_id: int) -> bool:
    """Проверка, забронирован ли курс пользователем"""
    booking = (
        db.query(Booking)
        .filter(and_(Booking.course_id == course_id, Booking.user_id == user_id))
        .first()
    )
    return booking is not None


def update_course(
    db: Session, course_id: int, course_update: CourseUpdate, organizer_id: int
) -> Optional[Course]:
    """Обновление курса"""
    course = (
        db.query(Course)
        .filter(
            and_(Course.course_id == course_id, Course.organizer_id == organizer_id)
        )
        .first()
    )

    if not course:
        return None

    # Обновляем только переданные поля
    update_data = course_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(course, field, value)

    db.commit()
    db.refresh(course)
    return course


def delete_course(db: Session, course_id: int, organizer_id: int) -> bool:
    """Удаление курса"""
    course = (
        db.query(Course)
        .filter(
            and_(Course.course_id == course_id, Course.organizer_id == organizer_id)
        )
        .first()
    )

    if not course:
        return False

    # Удаляем все бронирования этого курса
    db.query(Booking).filter(Booking.course_id == course_id).delete()

    # Удаляем сам курс
    db.delete(course)
    db.commit()
    return True


def update_course_status_to_completed(db: Session) -> int:
    """Автоматическое обновление статуса завершенных курсов"""
    current_time = datetime.now(settings.timezone)

    # Находим все активные курсы, время окончания которых прошло
    expired_courses = (
        db.query(Course)
        .filter(
            and_(
                Course.status == CourseStatus.ACTIVE, Course.end_datetime < current_time
            )
        )
        .all()
    )

    # Обновляем статус на COMPLETED
    updated_count = 0
    for course in expired_courses:
        course.status = CourseStatus.COMPLETED
        updated_count += 1

    if updated_count > 0:
        db.commit()

    return updated_count


def get_user_courses_with_status(db: Session, user_id: int) -> List[dict]:
    """Получение курсов пользователя со статусами"""
    # Сначала обновляем статусы завершенных курсов
    update_course_status_to_completed(db)

    bookings = (
        db.query(Booking, Course).join(Course).filter(Booking.user_id == user_id).all()
    )

    result = []
    # Используем московское время
    current_time = datetime.now(settings.timezone)

    for booking, course in bookings:
        # Определяем статус курса для пользователя
        if course.status == CourseStatus.CANCELLED:
            user_status = "отменен"
        elif (
            course.status == CourseStatus.COMPLETED
            or course.end_datetime < current_time
        ):
            user_status = "завершен"
        else:
            user_status = "предстоит"

        participants_count = get_course_participants_count(db, course.course_id)

        course_data = {
            "course_id": course.course_id,
            "title": course.title,
            "description": course.description,
            "image_url": course.image_url,
            "price": course.price,
            "datetime": course.datetime,
            "end_datetime": course.end_datetime,
            "status": course.status,
            "created_at": course.created_at,
            "organizer_id": course.organizer_id,
            "participants_count": participants_count,
            "user_status": user_status,
            "booking_id": booking.booking_id,
            "booked_at": booking.booked_at,
        }
        result.append(course_data)

    return result
