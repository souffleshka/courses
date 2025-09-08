import os
import shutil
from typing import List

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.crud.course_crud import (
    book_course,
    cancel_course,
    get_courses_availability,
    get_last_tags,
    get_post,
    get_posts_by_tag,
    get_posts_with_availability,
    get_user_courses,
    increment_post_views,
)
from app.database import get_db
from app.models.user import User
from app.schemas.post import CourseBooking, CourseBookingResponse, PostResponse

router = APIRouter()


@router.get("/", response_model=List[PostResponse])
def get_all_posts(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """Получение всех постов с информацией о доступности билетов"""
    posts = get_posts_with_availability(db, skip=skip, limit=limit)
    return posts


@router.get("/with-availability/")
def get_posts_with_availability_info(
    skip: int = 0, limit: int = 100, db: Session = Depends(get_db)
):
    """Получение всех постов с информацией о доступности билетов"""
    posts = get_posts_with_availability(db, skip=skip, limit=limit)
    return posts


@router.get("/{post_id}", response_model=PostResponse)
def get_one_post(post_id: int, db: Session = Depends(get_db)):
    """Получение конкретного поста с информацией о доступности билетов"""
    post = increment_post_views(db, post_id)
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")

    # Получаем информацию о доступности билетов
    availability = get_courses_availability(db, post_id)

    # Создаем объект с полной информацией
    post_data = {
        "post_id": post.post_id,
        "title": post.title,
        "text": post.text,
        "tags": post.tags,
        "views_count": post.views_count,
        "image_url": post.image_url,
        "courses_limit": post.courses_limit,
        "created_at": post.created_at,
        "courses_available": availability["available"],
        "courses_booked": availability["booked"],
        "is_available": availability["is_available"],
    }

    return post_data


@router.get("/{post_id}/availability/")
def get_post_availability(post_id: int, db: Session = Depends(get_db)):
    """Получение информации о доступности билетов для конкретного поста"""
    availability = get_courses_availability(db, post_id)
    if availability["limit"] == 0:
        raise HTTPException(status_code=404, detail="Post not found")
    return availability


@router.get("/tags/{tag_name}", response_model=List[PostResponse])
def get_posts_by_tag_name(tag_name: str, db: Session = Depends(get_db)):
    """Получение постов по тегу с информацией о доступности билетов"""
    try:
        # Декодируем URL-encoded символы
        import urllib.parse

        decoded_tag = urllib.parse.unquote(tag_name)
        posts = get_posts_by_tag(db, decoded_tag)

        # Добавляем информацию о доступности для каждого поста
        posts_with_availability = []
        for post in posts:
            availability = get_courses_availability(db, post.post_id)
            post_data = {
                "post_id": post.post_id,
                "title": post.title,
                "text": post.text,
                "tags": post.tags,
                "views_count": post.views_count,
                "image_url": post.image_url,
                "courses_limit": post.courses_limit,
                "created_at": post.created_at,
                "courses_available": availability["available"],
                "courses_booked": availability["booked"],
                "is_available": availability["is_available"],
            }
            posts_with_availability.append(post_data)

        return posts_with_availability
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing tag: {str(e)}")


@router.post("/", response_model=CourseBookingResponse)
def book_course_endpoint(
    booking: CourseBooking,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Запись на курс с проверкой доступности"""
    post = get_post(db, booking.post_id)
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")

    availability = get_courses_availability(db, booking.post_id)
    if not availability["is_available"]:
        raise HTTPException(
            status_code=400,
            detail=f"No courses available. {availability['booked']}/{availability['limit']} courses booked",
        )

    success = book_course(db, booking.post_id, current_user.user_id)
    if not success:
        raise HTTPException(
            status_code=400, detail="Course already booked by this user"
        )

    return CourseBookingResponse(
        course_id=booking.course_id, user_id=current_user.user_id
    )


@router.delete("/")
def cancel_course_endpoint(
    post_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Отмена записи на курс"""
    success = cancel_course(db, post_id, current_user.user_id)
    if not success:
        raise HTTPException(status_code=404, detail="Course not found")

    return {"message": "success"}


@router.get("/my-courses/", response_model=List[PostResponse])
def get_my_courses(
    current_user: User = Depends(get_current_user), db: Session = Depends(get_db)
):
    """Получение курсов текущего пользователя с информацией о доступности"""
    courses = get_user_courses(db, current_user.user_id)

    # Добавляем информацию о доступности для каждого курса
    courses_with_availability = []
    for course in courses:
        availability = get_courses_availability(db, course.post_id)
        course_data = {
            "post_id": course.post_id,
            "title": course.title,
            "text": course.text,
            "tags": course.tags,
            "views_count": course.views_count,
            "image_url": course.image_url,
            "courses_limit": course.courses_limit,
            "created_at": course.created_at,
            "courses_available": availability["available"],
            "courses_booked": availability["booked"],
            "is_available": availability["is_available"],
        }
        courses_with_availability.append(course_data)

    return courses_with_availability


@router.get("/tags/", response_model=List[str])
def get_tags(db: Session = Depends(get_db)):
    """Получение популярных тегов"""
    tags = get_last_tags(db)
    return tags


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
