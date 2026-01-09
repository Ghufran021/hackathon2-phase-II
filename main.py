from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from pydantic import BaseModel
from sqlmodel import Session, select
from typing import List
from datetime import timedelta

from models import Student, StudentCreate, engine, create_db_and_tables
from auth import create_access_token, get_current_user, get_password_hash, verify_password

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- User Model and DB ---
class UserCreate(BaseModel):
    username: str
    password: str

# Dummy user database
DUMMY_USERS_DB = {
    "testuser": {
        "username": "testuser",
        "hashed_password": get_password_hash("testpassword"[:72]),
    }
}

# --- App Events ---
@app.on_event("startup")
def on_startup():
    create_db_and_tables()

# --- Dependencies ---
def get_session():
    try:
        with Session(engine) as session:
            yield session
    except Exception as e:
        print(f"Database session error: {e}")
        raise HTTPException(status_code=500, detail="Database connection error")

# --- Auth Endpoints ---
@app.post("/token")
async def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends()):
    user = DUMMY_USERS_DB.get(form_data.username)
    if not user or not verify_password(form_data.password, user["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token_expires = timedelta(minutes=30)
    access_token = create_access_token(
        data={"sub": user["username"]}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

@app.post("/signup")
async def signup(user: UserCreate):
    if user.username in DUMMY_USERS_DB:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username already registered",
        )
    hashed_password = get_password_hash(user.password[:72])
    DUMMY_USERS_DB[user.username] = {"username": user.username, "hashed_password": hashed_password}
    return {"message": "User created successfully"}

# --- Student Endpoints ---
@app.post("/students/", response_model=Student)
def create_student(
    student_create: StudentCreate, 
    session: Session = Depends(get_session),
    current_user: dict = Depends(get_current_user)
):
    student = Student.model_validate(student_create)
    session.add(student)
    session.commit()
    session.refresh(student)
    return student

@app.get("/students/", response_model=List[Student])
def read_students(session: Session = Depends(get_session)):
    students = session.exec(select(Student)).all()
    return students

@app.get("/students/{student_id}", response_model=Student)
def read_student(student_id: int, session: Session = Depends(get_session)):
    student = session.get(Student, student_id)
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    return student

@app.put("/students/{student_id}", response_model=Student)
def update_student(
    student_id: int, 
    student_update: Student, 
    session: Session = Depends(get_session),
    current_user: dict = Depends(get_current_user)
):
    student = session.get(Student, student_id)
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    
    student_data = student_update.model_dump(exclude_unset=True)
    for key, value in student_data.items():
        setattr(student, key, value)
    
    session.add(student)
    session.commit()
    session.refresh(student)
    return student

@app.delete("/students/{student_id}")
def delete_student(
    student_id: int, 
    session: Session = Depends(get_session),
    current_user: dict = Depends(get_current_user)
):
    student = session.get(Student, student_id)
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    session.delete(student)
    session.commit()
    return {"ok": True}
