from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import date
from app.core.database import get_db
from app.core.security import get_current_user, get_docente
from app.models.user import Usuario
from app.models.subject import Materia, PeriodoAcademico
from app.models.enrollment import Inscripcion

router = APIRouter(prefix="/enrollments", tags=["Inscripciones"])

@router.post("/")
def inscribir(usuario_id: int, materia_id: int, periodo_id: int = 1,
              db: Session = Depends(get_db), user=Depends(get_docente)):
    if not db.query(Usuario).filter(Usuario.id == usuario_id).first():
        raise HTTPException(status_code=404, detail="Usuario no encontrado")
    mat = db.query(Materia).filter(Materia.id == materia_id).first()
    if not mat:
        raise HTTPException(status_code=404, detail="Materia no encontrada")
    
    inscritos = db.query(Inscripcion).filter(Inscripcion.materia_id == materia_id).count()
    if inscritos >= mat.cupo_maximo:
        raise HTTPException(status_code=400, detail="Sin cupos")
    
    existe = db.query(Inscripcion).filter(
        Inscripcion.usuario_id == usuario_id,
        Inscripcion.materia_id == materia_id
    ).first()
    if existe:
        raise HTTPException(status_code=400, detail="Ya inscrito")
    
    if not db.query(PeriodoAcademico).filter(PeriodoAcademico.id == periodo_id).first():
        periodo = PeriodoAcademico(id=1, nombre="2025-1", fecha_inicio=date.today(), fecha_fin=date.today())
        db.add(periodo)
        db.commit()
    
    ins = Inscripcion(usuario_id=usuario_id, materia_id=materia_id, periodo_id=periodo_id)
    db.add(ins)
    db.commit()
    db.refresh(ins)
    return {"mensaje": "Inscripcion exitosa", "id": ins.id}

@router.get("/student/{user_id}")
def mis_inscripciones(user_id: int, db: Session = Depends(get_db), user=Depends(get_current_user)):
    inscripciones = db.query(Inscripcion).filter(Inscripcion.usuario_id == user_id).all()
    resultado = []
    for ins in inscripciones:
        mat = db.query(Materia).filter(Materia.id == ins.materia_id).first()
        resultado.append({
            "id": ins.id,
            "materia": mat.nombre if mat else "",
            "codigo": mat.codigo if mat else "",
            "estado": ins.estado
        })
    return resultado