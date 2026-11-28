from fastapi import (APIRouter, Depends,Query,status)
from sqlalchemy.orm import Session
from app.database.connection import get_db
from app.Schemas.task import (TaskCreate, TaskUpdate,TaskComplete,TaskResponse)
from app.services import task_service
from app.Schemas.task import TodayDashboardResponse
from app.services import dashboard_service


router = APIRouter( prefix="/api/v1/tasks",tags=["Care Tasks"])

@router.post( "",response_model=TaskResponse, status_code=status.HTTP_201_CREATED)

def create_task(data: TaskCreate, db: Session = Depends(get_db)):
    return task_service.create_task(db, data)


@router.get("",response_model=list[TaskResponse])

def list_tasks(recipient_id: int | None = Query(default=None, gt=0),db: Session = Depends(get_db)):
    return task_service.list_tasks(db,recipient_id)

@router.get("/today", response_model=TodayDashboardResponse)
def get_today_dashboard(recipient_id: int = Query(gt=0), db: Session = Depends(get_db)):
    return dashboard_service.get_today_dashboard(db,recipient_id)

@router.get("/{task_id}",response_model=TaskResponse)
def get_task(task_id: int, db: Session = Depends(get_db)):
    return task_service.get_task(db,task_id)


@router.patch("/{task_id}", response_model=TaskResponse)
def update_task(task_id: int,data: TaskUpdate,db: Session = Depends(get_db)):
    return task_service.update_task( db, task_id,data)


@router.patch("/{task_id}/complete",response_model=TaskResponse)
def complete_task(task_id: int,data: TaskComplete,db: Session = Depends(get_db)):
    return task_service.complete_task( db, task_id,data.completed_by_id)
