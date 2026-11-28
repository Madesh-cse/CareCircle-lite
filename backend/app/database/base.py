from sqlalchemy.orm import DeclarativeBase


#  centralize base model inherited by all other models
class Base(DeclarativeBase):
    pass