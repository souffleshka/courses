#!/usr/bin/env python3
"""
Система миграций для базы данных
"""

import os
import sys
from datetime import datetime, timedelta, timezone

from sqlalchemy import text

# Добавляем путь к приложению
sys.path.append(os.path.join(os.path.dirname(__file__), "app"))

from app.core.security import get_password_hash
from app.database import Base, SessionLocal, engine
from app.models import Booking, Course, CourseStatus, User, UserRole


def create_tables():
    """Создание всех таблиц"""
    print("🔄 Создание таблиц...")
    Base.metadata.create_all(bind=engine)
    print("✅ Таблицы созданы успешно")


def drop_tables():
    """Удаление всех таблиц"""
    print("🔄 Удаление таблиц...")
    Base.metadata.drop_all(bind=engine)
    print("✅ Таблицы удалены успешно")


def create_test_data():
    """Создание тестовых данных"""
    print("🔄 Создание тестовых данных...")

    db = SessionLocal()
    try:
        # Проверяем, есть ли уже данные
        if db.query(User).filter(User.role == UserRole.ORGANIZER).first():
            print("⚠️  Тестовые данные уже существуют")
            return

        # Создаем организатора
        organizer = User(
            username="organizer",
            email="organizer@mail.ru",
            password_hash=get_password_hash("ORGANIZER_12345"),
            role=UserRole.ORGANIZER,
        )
        db.add(organizer)
        db.commit()
        db.refresh(organizer)
        print(f"✅ Создан организатор: {organizer.email}")

        # Создаем тестовые курсы
        moscow_tz = timezone(timedelta(hours=3))  # Московское время

        courses_data = [
            {
                "title": "Основы Python",
                "description": "Полный курс по изучению основ программирования на Python. Вы изучите синтаксис языка, работу с переменными, циклами, функциями и классами. Курс включает практические задания и проекты для закрепления материала. Подходит для тех, кто только начинает свой путь в программировании и хочет освоить один из самых популярных языков программирования в мире. Вы научитесь создавать простые программы, работать с файлами, обрабатывать данные и понимать принципы объектно-ориентированного программирования.",
                "price": 5000,
                "datetime": datetime(2025, 9, 15, 19, 0, tzinfo=moscow_tz),
                "end_datetime": datetime(2025, 9, 15, 22, 0, tzinfo=moscow_tz),
                "image_url": "/static/migration_images/python_basis.jpeg",
            },
            {
                "title": "Веб-разработка на React",
                "description": "Комплексный курс по созданию современных веб-приложений с помощью React. Вы изучите компоненты, хуки, роутинг, управление состоянием с Redux, работу с API и многое другое. Курс включает создание полноценного проекта от начала до конца. Вы научитесь создавать интерактивные пользовательские интерфейсы, работать с формами, обрабатывать события, оптимизировать производительность приложений и деплоить их в интернет. Подходит для разработчиков, которые хотят освоить современный стек веб-разработки.",
                "price": 8000,
                "datetime": datetime(2025, 9, 20, 18, 30, tzinfo=moscow_tz),
                "end_datetime": datetime(2025, 9, 20, 21, 30, tzinfo=moscow_tz),
                "image_url": "/static/migration_images/react_webdev.jpg",
            },
            {
                "title": "Разработка на Go",
                "description": "Изучите современный язык программирования Go от Google. Курс покрывает основы синтаксиса, горутины, каналы, интерфейсы, работу с пакетами и создание веб-серверов. Вы научитесь писать эффективный и производительный код, работать с конкурентностью, создавать REST API и микросервисы. Go идеально подходит для системного программирования, веб-разработки и создания высоконагруженных приложений. Курс включает множество практических примеров и реальных проектов.",
                "price": 7000,
                "datetime": datetime(2025, 9, 25, 20, 0, tzinfo=moscow_tz),
                "end_datetime": datetime(2025, 9, 25, 23, 0, tzinfo=moscow_tz),
                "image_url": "/static/migration_images/go_development.jpg",
            },
            {
                "title": "DevOps основы",
                "description": "Комплексный курс по основам DevOps практик. Вы изучите Docker для контейнеризации приложений, настройку CI/CD пайплайнов, мониторинг и логирование, управление инфраструктурой как код, работу с облачными платформами. Курс включает практические задания по настройке автоматизации развертывания, мониторинга производительности и обеспечения безопасности. Вы научитесь работать с Kubernetes, настраивать мониторинг с Prometheus и Grafana, автоматизировать процессы разработки и развертывания приложений.",
                "price": 10000,
                "datetime": datetime(2025, 10, 1, 19, 30, tzinfo=moscow_tz),
                "end_datetime": datetime(2025, 10, 1, 22, 30, tzinfo=moscow_tz),
                "image_url": "/static/migration_images/devops_basics.png",
            },
        ]

        for course_data in courses_data:
            course = Course(
                title=course_data["title"],
                description=course_data["description"],
                price=course_data["price"],
                datetime=course_data["datetime"],
                end_datetime=course_data["end_datetime"],
                image_url=course_data["image_url"],
                organizer_id=organizer.user_id,
                status=CourseStatus.ACTIVE,
            )
            db.add(course)

        db.commit()
        print(f"✅ Создано {len(courses_data)} тестовых курсов")

    except Exception as e:
        print(f"❌ Ошибка при создании тестовых данных: {e}")
        db.rollback()
        raise
    finally:
        db.close()


def reset_database():
    """Полный сброс базы данных"""
    print("🔄 Полный сброс базы данных...")
    drop_tables()
    create_tables()
    create_test_data()
    print("✅ База данных сброшена и заполнена тестовыми данными")


def migrate_add_end_datetime():
    """Добавить поле end_datetime к существующим курсам"""
    print("🔄 Добавление поля end_datetime к существующим курсам...")

    db = SessionLocal()
    try:
        # Проверяем, есть ли поле end_datetime
        result = db.execute(
            text("""
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_name = 'courses' AND column_name = 'end_datetime'
        """)
        )

        if result.fetchone():
            print("⚠️  Поле end_datetime уже существует")
            return

        # Добавляем поле end_datetime
        db.execute(
            text("""
            ALTER TABLE courses 
            ADD COLUMN end_datetime TIMESTAMP WITH TIME ZONE
        """)
        )

        # Обновляем существующие курсы (добавляем 3 часа к datetime)
        db.execute(
            text("""
            UPDATE courses 
            SET end_datetime = datetime + INTERVAL '3 hours'
            WHERE end_datetime IS NULL
        """)
        )

        # Делаем поле обязательным
        db.execute(
            text("""
            ALTER TABLE courses 
            ALTER COLUMN end_datetime SET NOT NULL
        """)
        )

        db.commit()
        print("✅ Поле end_datetime добавлено успешно")

    except Exception as e:
        print(f"❌ Ошибка при добавлении поля end_datetime: {e}")
        db.rollback()
        raise
    finally:
        db.close()


def show_status():
    """Показать статус базы данных"""
    print("📊 Статус базы данных:")

    db = SessionLocal()
    try:
        # Проверяем таблицы
        result = db.execute(
            text("""
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public'
            ORDER BY table_name
        """)
        )
        tables = [row[0] for row in result]
        print(f"📋 Таблицы: {', '.join(tables) if tables else 'Нет таблиц'}")

        # Считаем записи
        if "users" in tables:
            users_count = db.query(User).count()
            print(f"👥 Пользователей: {users_count}")

        organizers_count = (
            db.query(User).filter(User.role == UserRole.ORGANIZER).count()
        )
        print(f"🏢 Организаторов: {organizers_count}")

        if "courses" in tables:
            courses_count = db.query(Course).count()
            active_courses = (
                db.query(Course).filter(Course.status == CourseStatus.ACTIVE).count()
            )
            print(f"📚 Курсов: {courses_count} (активных: {active_courses})")

        if "bookings" in tables:
            bookings_count = db.query(Booking).count()
            print(f"🎫 Бронирований: {bookings_count}")

    except Exception as e:
        print(f"❌ Ошибка при получении статуса: {e}")
    finally:
        db.close()


def main():
    """Главная функция"""
    if len(sys.argv) < 2:
        print("""
Использование: python migrations.py <команда>

Команды:
  create     - Создать таблицы
  drop       - Удалить таблицы  
  seed       - Заполнить тестовыми данными
  reset      - Полный сброс (drop + create + seed)
  migrate    - Добавить поле end_datetime к существующим курсам
  status     - Показать статус БД
  help       - Показать эту справку
        """)
        return

    command = sys.argv[1].lower()

    try:
        if command == "create":
            create_tables()
        elif command == "drop":
            drop_tables()
        elif command == "seed":
            create_test_data()
        elif command == "reset":
            reset_database()
        elif command == "migrate":
            migrate_add_end_datetime()
        elif command == "status":
            show_status()
        elif command == "help":
            main()
        else:
            print(f"❌ Неизвестная команда: {command}")
            main()
    except Exception as e:
        print(f"❌ Ошибка: {e}")
        sys.exit(1)


if __name__ == "__main__":
    main()
