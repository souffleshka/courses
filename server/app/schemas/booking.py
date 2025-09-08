from datetime import datetime

from pydantic import BaseModel


class BookingBase(BaseModel):
    course_id: int
    user_id: int


class BookingCreate(BaseModel):
    course_id: int


class Booking(BookingBase):
    booking_id: int
    booked_at: datetime

    class Config:
        from_attributes = True


class BookingResponse(Booking):
    pass
