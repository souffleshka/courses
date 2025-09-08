import uuid
from pathlib import Path

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from fastapi.responses import FileResponse

from app.api.deps import get_current_user
from app.models.user import User

router = APIRouter()

# Создаем папку для загрузок если её нет
UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)

ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".gif", ".webp"}
MAX_FILE_SIZE = 5 * 1024 * 1024  # 5MB


@router.post("/upload-image")
async def upload_image(
    file: UploadFile = File(...), current_user: User = Depends(get_current_user)
):
    """Загрузка изображения для курса"""

    # Любой авторизованный пользователь может загружать изображения

    # Проверяем тип файла
    file_extension = Path(file.filename).suffix.lower()
    if file_extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Неподдерживаемый формат файла. Разрешены: {', '.join(ALLOWED_EXTENSIONS)}",
        )

    # Проверяем размер файла
    content = await file.read()
    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=400, detail="Файл слишком большой. Максимум 5MB"
        )

    # Генерируем уникальное имя файла
    file_id = str(uuid.uuid4())
    filename = f"{file_id}{file_extension}"
    file_path = UPLOAD_DIR / filename

    # Сохраняем файл
    with open(file_path, "wb") as buffer:
        buffer.write(content)

    # Возвращаем URL для доступа к файлу
    return {"filename": filename, "url": f"/uploads/{filename}", "size": len(content)}


@router.get("/uploads/{filename}")
async def get_uploaded_file(filename: str):
    """Получение загруженного файла"""
    file_path = UPLOAD_DIR / filename

    if not file_path.exists():
        raise HTTPException(status_code=404, detail="Файл не найден")

    return FileResponse(file_path)
