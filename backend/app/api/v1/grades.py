from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import get_current_user, get_docente
from app.models.subject import Materia
from app.models.enrollment import Inscripcion
from app.models.grade import Calificacion

router = APIRouter(prefix="/grades", tags=["Calificaciones"])

@router.post("/")
def crear(inscripcion_id: int, nota: float, tipo: str = "parcial",
          db: Session = Depends(get_db), user=Depends(get_docente)):
    if nota < 0 or nota > 5:
        raise HTTPException(status_code=400, detail="Nota entre 0 y 5")
    ins = db.query(Inscripcion).filter(Inscripcion.id == inscripcion_id).first()
    if not ins:
        raise HTTPException(status_code=404, detail="Inscripcion no encontrada")
    cal = Calificacion(inscripcion_id=inscripcion_id, nota=nota, tipo=tipo)
    db.add(cal)
    db.commit()
    db.refresh(cal)
    return {"mensaje": "Nota registrada", "nota": cal.nota}

@router.get("/student/{user_id}")
def notas_estudiante(user_id: int, db: Session = Depends(get_db), user=Depends(get_current_user)):
    inscripciones = db.query(Inscripcion).filter(Inscripcion.usuario_id == user_id).all()
    resultado = []
    suma = 0
    total = 0
    for ins in inscripciones:
        cals = db.query(Calificacion).filter(Calificacion.inscripcion_id == ins.id).all()
        for c in cals:
            materia = db.query(Materia).filter(Materia.id == ins.materia_id).first()
            resultado.append({"materia": materia.nombre if materia else "", "nota": c.nota, "tipo": c.tipo})
            suma += c.nota
            total += 1
    return {"notas": resultado, "promedio": round(suma/total, 2) if total > 0 else 0}