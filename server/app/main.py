from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles

from app.api.v1 import auth, courses, upload
from app.core.config import settings
from app.database import engine
from app.models import Booking, Course, User

# Create database tables
User.metadata.create_all(bind=engine)
Course.metadata.create_all(bind=engine)
Booking.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.project_name,
    version="1.0.0",
    description="API для управления курсами и тренингами",
)


# Обработчик ошибок валидации
@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    print(f"❌ Ошибка валидации: {exc}")
    print(f"❌ Детали ошибки: {exc.errors()}")
    print(f"❌ Тело запроса: {exc.body}")
    return JSONResponse(status_code=422, content={"detail": exc.errors()})


# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.backend_cors_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
    allow_headers=[
        "Accept",
        "Accept-Language",
        "Content-Language",
        "Content-Type",
        "Authorization",
        "X-Requested-With",
        "Origin",
        "Access-Control-Request-Method",
        "Access-Control-Request-Headers",
    ],
    expose_headers=["*"],
)

# Create uploads directory
import os

os.makedirs("uploads", exist_ok=True)
os.makedirs("migration_images", exist_ok=True)

# Mount static files
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")
app.mount("/static", StaticFiles(directory="."), name="static")

# Include routers
app.include_router(auth.router, prefix="/auth", tags=["auth"])
app.include_router(courses.router, prefix="/courses", tags=["courses"])
app.include_router(upload.router, prefix="/api/v1", tags=["upload"])


# Root endpoint
@app.get("/")
def root():
    return {"message": "Courses Management API is running"}


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=44445)
