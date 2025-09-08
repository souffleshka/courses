"""
Скрипт для обновления базы данных

Добавляет колонку courses_limit в таблицу posts
"""

import os
import sys

sys.path.append(os.path.dirname(os.path.dirname(__file__)))

from app.database import engine
from sqlalchemy import text


def update_database():
    """Обновление структуры базы данных"""
    try:
        with engine.connect() as connection:
            # Добавляем колонку courses_limit если её нет
            connection.execute(
                text("""
                ALTER TABLE posts 
                ADD COLUMN IF NOT EXISTS courses_limit INTEGER DEFAULT 100 NOT NULL;
            """)
            )
            connection.commit()
            print("✅ Колонка courses_limit добавлена успешно!")

    except Exception as e:
        print(f"❌ Ошибка при обновлении базы данных: {e}")


if __name__ == "__main__":
    update_database()
