from datetime import datetime

from pydantic import BaseModel, EmailStr


class UserBase(BaseModel):
    username: str
    email: EmailStr


class UserCreate(UserBase):
    password: str
    confirm_password: str


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class User(UserBase):
    user_id: int
    created_at: datetime

    class Config:
        from_attributes = True


class UserResponse(User):
    pass


class UserWithToken(User):
    token: str
