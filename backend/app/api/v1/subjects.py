from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import get_current_user, get_docente, get_admin
from app.models.subject import Materia

router = APIRouter(prefix="/subjects", tags=["Materias"])

@router.get("/")
def listar(db: Session = Depends(get_db), user=Depends(get_current_user)):
    return db.query(Materia).all()

@router.post("/")
def crear(codigo: str, nombre: str, creditos: int = 3, profesor: str = "", cupo_maximo: int = 30,
          db: Session = Depends(get_db), user=Depends(get_docente)):
    if db.query(Materia).filter(Materia.codigo == codigo).first():
        raise HTTPException(status_code=400, detail="Codigo ya existe")
    m = Materia(codigo=codigo, nombre=nombre, creditos=creditos, profesor=profesor, cupo_maximo=cupo_maximo)
    db.add(m)
    db.commit()
    db.refresh(m)
    return m

@router.delete("/{materia_id}")
def eliminar(materia_id: int, db: Session = Depends(get_db), user=Depends(get_admin)):
    m = db.query(Materia).filter(Materia.id == materia_id).first()
    if not m:
        raise HTTPException(status_code=404, detail="No encontrada")
    db.delete(m)
    db.commit()
    return {"mensaje": "Eliminada"}