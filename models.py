from typing import Optional
from sqlmodel import Field, SQLModel, create_engine


class Student(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    name: str
    class_name: str
    gender: str
    father_name: str
    class_marks: str


class StudentCreate(SQLModel):
    name: str
    class_name: str
    gender: str
    father_name: str
    class_marks: str


neon_string = "postgresql://neondb_owner:npg_nuH3Pij0MYLD@ep-snowy-rain-a7e3ginj-pooler.ap-southeast-2.aws.neon.tech/neondb?sslmode=require"

engine = create_engine(neon_string)


def create_db_and_tables():
    SQLModel.metadata.drop_all(engine)
    SQLModel.metadata.create_all(engine)
