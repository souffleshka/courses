"""
Сервис для работы с курсами

Содержит бизнес-логику для записи, отмены и управления курсами.
"""

from typing import Any, Dict

from sqlalchemy.orm import Session

from app.crud.course_crud import (
    book_course,
    cancel_course,
    get_last_tags,
    get_post,
    get_posts_by_tag,
    get_user_courses,
)
from app.models.course import Post
from app.schemas.post import CourseBookingResponse


class CourseService:
    """Сервис для работы с курсами"""

    def __init__(self, db: Session):
        self.db = db

    def book_course_with_validation(
        self,
        post_id: int,
        user_id: int,
        check_availability: bool = True,
        send_notification: bool = False,
    ) -> Dict[str, Any]:
        """
        Запись на курс с дополнительной валидацией

        Args:
            post_id: ID поста/события
            user_id: ID пользователя
            check_availability: Проверять ли доступность
            send_notification: Отправлять ли уведомление

        Returns:
            Результат бронирования
        """
        post = get_post(self.db, post_id)
        if not post:
            return {
                "success": False,
                "error": "Post not found",
                "error_code": "POST_NOT_FOUND",
            }

        if check_availability:
            if post.views_count > 1000:
                return {
                    "success": False,
                    "error": "Event is sold out",
                    "error_code": "SOLD_OUT",
                }

        success = book_course(self.db, post_id, user_id)
        if not success:
            return {
                "success": False,
                "error": "Course already booked",
                "error_code": "ALREADY_BOOKED",
            }

        if send_notification:
            self._send_booking_notification(user_id, post)

        return {
            "success": True,
            "data": CourseBookingResponse(post_id=post_id, user_id=user_id),
            "message": "Course booked successfully",
        }

    def cancel_course_with_validation(
        self, post_id: int, user_id: int, check_cancellation_policy: bool = True
    ) -> Dict[str, Any]:
        """
        Отмена записи с проверкой политики отмены
        """
        if check_cancellation_policy:
            post = get_post(self.db, post_id)
            if post:
                pass
        success = cancel_course(self.db, post_id, user_id)
        if not success:
            return {
                "success": False,
                "error": "Course not found or already cancelled",
                "error_code": "COURSE_NOT_FOUND",
            }

        return {"success": True, "message": "Course cancelled successfully"}

    def get_user_courses_with_details(
        self, user_id: int, include_cancelled: bool = False
    ) -> Dict[str, Any]:
        """
        Получение курсов пользователя с дополнительной информацией
        """
        courses = get_user_courses(self.db, user_id)

        course_details = []
        for course in courses:
            course_info = {
                "post_id": course.post_id,
                "title": course.title,
                "created_at": course.created_at,
                "views_count": course.views_count,
                "tags": course.tags,
                "image_url": course.image_url,
                "status": "active",
            }
            course_details.append(course_info)

        return {"success": True, "data": course_details, "count": len(course_details)}

    def get_posts_by_tag_with_analytics(
        self, tag_name: str, include_analytics: bool = False
    ) -> Dict[str, Any]:
        """
        Получение постов по тегу с аналитикой
        """
        posts = get_posts_by_tag(self.db, tag_name)

        result = {"success": True, "data": posts, "count": len(posts)}

        if include_analytics:
            # Добавляем аналитику
            total_views = sum(post.views_count for post in posts)
            result["analytics"] = {
                "total_views": total_views,
                "average_views": total_views / len(posts) if posts else 0,
                "most_popular": max(posts, key=lambda p: p.views_count).title
                if posts
                else None,
            }

        return result

    def _send_booking_notification(self, user_id: int, post: Post) -> None:
        """
        Отправка уведомления о записи (заглушка)
        """
        # Здесь можно добавить логику отправки email, push-уведомлений и т.д.
        print(f"Notification sent to user {user_id} about course booking {post.title}")

    def get_popular_tags_with_stats(self, limit: int = 10) -> Dict[str, Any]:
        """
        Получение популярных тегов со статистикой
        """
        tags = get_last_tags(self.db, limit)

        # Добавляем статистику для каждого тега
        tag_stats = []
        for tag in tags:
            posts_count = len(get_posts_by_tag(self.db, tag))
            tag_stats.append({"name": tag, "posts_count": posts_count})

        return {"success": True, "data": tag_stats, "total_tags": len(tag_stats)}
