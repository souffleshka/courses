import os
import shutil
from typing import List

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.crud.booking import cancel_booking, create_booking
from app.crud.course import (
    cancel_course,
    create_course,
    delete_course,
    get_course,
    get_course_participants_count,
    get_courses,
    get_courses_by_organizer,
    is_course_booked_by_user,
    resume_course,
    update_course,
)
from app.database import get_db
from app.models.user import User
from app.schemas.post import (
    CourseBooking,
    CourseBookingResponse,
    CourseCreate,
    CourseResponse,
    CourseUpdate,
)

router = APIRouter()


@router.get("/", response_model=List[CourseResponse])
def get_all_courses(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """Получение всех активных курсов (доступно всем)"""
    courses = get_courses(db, skip=skip, limit=limit)
    result = []

    for course in courses:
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
            "is_booked_by_user": False,  # Для неавторизованных всегда False
        }
        result.append(course_data)

    return result


@router.get("/auth/", response_model=List[CourseResponse])
def get_all_courses_auth(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Получение всех активных курсов для авторизованных пользователей"""
    courses = get_courses(db, skip=skip, limit=limit)
    result = []

    for course in courses:
        participants_count = get_course_participants_count(db, course.course_id)
        is_booked = is_course_booked_by_user(db, course.course_id, current_user.user_id)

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
            "is_booked_by_user": is_booked,
        }
        result.append(course_data)

    return result


@router.get("/{course_id}", response_model=CourseResponse)
def get_one_course(course_id: int, db: Session = Depends(get_db)):
    """Получение конкретного курса (доступно всем)"""
    course = get_course(db, course_id)
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")

    participants_count = get_course_participants_count(db, course_id)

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
        "is_booked_by_user": False,  # Для неавторизованных всегда False
    }

    return course_data


@router.get("/auth/{course_id}", response_model=CourseResponse)
def get_one_course_auth(
    course_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Получение конкретного курса для авторизованных пользователей"""
    course = get_course(db, course_id)
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")

    participants_count = get_course_participants_count(db, course_id)
    is_booked = is_course_booked_by_user(db, course_id, current_user.user_id)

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
        "is_booked_by_user": is_booked,
    }

    return course_data


@router.post("/", response_model=CourseResponse)
def create_course_endpoint(
    course: CourseCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Создание нового курса (для всех пользователей)"""
    db_course = create_course(db, course, current_user.user_id)

    course_data = {
        "course_id": db_course.course_id,
        "title": db_course.title,
        "description": db_course.description,
        "image_url": db_course.image_url,
        "price": db_course.price,
        "datetime": db_course.datetime,
        "end_datetime": db_course.end_datetime,
        "status": db_course.status,
        "created_at": db_course.created_at,
        "organizer_id": db_course.organizer_id,
        "participants_count": 0,
        "is_booked_by_user": False,
    }

    return course_data


@router.put("/{course_id}", response_model=CourseResponse)
def update_course_endpoint(
    course_id: int,
    course_update: CourseUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Обновление курса (только создатель)"""
    try:
        # Логирование для отладки
        print(f"🔍 Обновление курса {course_id}")
        print(f"🔍 Данные для обновления: {course_update.dict()}")
        print(f"🔍 Пользователь: {current_user.user_id}")
    except Exception as e:
        print(f"❌ Ошибка при логировании: {e}")
        print(f"🔍 course_update: {course_update}")
        print(f"🔍 course_update type: {type(course_update)}")

    # Сначала получаем курс для проверки
    course = get_course(db, course_id)
    if not course:
        print(f"❌ Курс {course_id} не найден")
        raise HTTPException(status_code=404, detail="Course not found")

    if course.organizer_id != current_user.user_id:
        print(
            f"❌ Пользователь {current_user.user_id} не может редактировать курс {course_id}"
        )
        raise HTTPException(
            status_code=403, detail="Not authorized to update this course"
        )

    # Проверяем, что курс можно редактировать (только если он в будущем)
    from datetime import datetime

    from app.core.config import settings

    current_time = datetime.now(settings.timezone)
    print(f"🔍 Текущее время: {current_time}")
    print(f"🔍 Время курса: {course.datetime}")

    if course.datetime <= current_time:
        print(f"❌ Курс {course_id} уже начался или закончился")
        raise HTTPException(
            status_code=400,
            detail="Cannot edit course that has already started or finished",
        )

    print(f"✅ Курс {course_id} можно редактировать, обновляем...")
    updated_course = update_course(db, course_id, course_update, current_user.user_id)
    if not updated_course:
        print(f"❌ Не удалось обновить курс {course_id}")
        raise HTTPException(
            status_code=404,
            detail="Course not found or you don't have permission to update it",
        )

    print(f"✅ Курс {course_id} успешно обновлен")

    course_data = {
        "course_id": updated_course.course_id,
        "title": updated_course.title,
        "description": updated_course.description,
        "image_url": updated_course.image_url,
        "price": updated_course.price,
        "datetime": updated_course.datetime,
        "end_datetime": updated_course.end_datetime,
        "status": updated_course.status,
        "created_at": updated_course.created_at,
        "organizer_id": updated_course.organizer_id,
        "participants_count": get_course_participants_count(
            db, updated_course.course_id
        ),
        "is_booked_by_user": False,
    }

    return course_data


@router.delete("/{course_id}")
def delete_course_endpoint(
    course_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Удаление курса (только создатель)"""
    success = delete_course(db, course_id, current_user.user_id)
    if not success:
        raise HTTPException(
            status_code=404,
            detail="Course not found or you don't have permission to delete it",
        )

    return {"message": "Course deleted successfully"}


@router.patch("/{course_id}/cancel")
def cancel_course_endpoint(
    course_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Отмена курса (только создатель курса)"""
    # Проверяем, что курс принадлежит текущему пользователю
    course = get_course(db, course_id)
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")

    if course.organizer_id != current_user.user_id:
        raise HTTPException(
            status_code=403, detail="Not authorized to cancel this course"
        )

    success = cancel_course(db, course_id)
    if not success:
        raise HTTPException(status_code=400, detail="Failed to cancel course")

    return {"message": "Course cancelled successfully"}


@router.patch("/{course_id}/resume")
def resume_course_endpoint(
    course_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Возобновление курса (только создатель курса)"""
    # Проверяем, что курс принадлежит текущему пользователю
    course = get_course(db, course_id)
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")

    if course.organizer_id != current_user.user_id:
        raise HTTPException(
            status_code=403, detail="Not authorized to resume this course"
        )

    success = resume_course(db, course_id)
    if not success:
        raise HTTPException(status_code=400, detail="Failed to resume course")

    return {"message": "Course resumed successfully"}


@router.get("/my-created-courses/", response_model=List[CourseResponse])
def get_my_created_courses(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Получение курсов, созданных текущим пользователем"""
    courses = get_courses_by_organizer(db, current_user.user_id)
    result = []

    for course in courses:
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
            "is_booked_by_user": False,
        }
        result.append(course_data)

    return result


@router.post("/book/", response_model=CourseBookingResponse)
def book_course_endpoint(
    booking: CourseBooking,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Бронирование курса пользователем"""
    # Проверяем, что курс существует
    course = get_course(db, booking.course_id)
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")

    # Создаем бронирование
    db_booking = create_booking(db, booking, current_user.user_id)
    if not db_booking:
        raise HTTPException(
            status_code=400, detail="Course already booked or not available"
        )

    return CourseBookingResponse(
        course_id=booking.course_id, user_id=current_user.user_id
    )


@router.delete("/book/{course_id}")
def cancel_booking_endpoint(
    course_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Отмена бронирования курса пользователем"""
    success = cancel_booking(db, course_id, current_user.user_id)
    if not success:
        raise HTTPException(status_code=404, detail="Booking not found")

    return {"message": "Booking cancelled successfully"}


@router.get("/my-courses/", response_model=List[dict])
def get_my_courses(
    current_user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    """Получение курсов текущего пользователя со статусами"""
    from app.crud.course import get_user_courses_with_status

    courses = get_user_courses_with_status(db, current_user.user_id)
    return courses


@router.post("/upload")
def upload_file(file: UploadFile = File(...)):
    """Загрузка файла"""
    # Create uploads directory if it doesn't exist
    os.makedirs("uploads", exist_ok=True)

    # Save uploaded file
    file_path = f"uploads/{file.filename}"
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    return {"url": f"/uploads/{file.filename}"}
