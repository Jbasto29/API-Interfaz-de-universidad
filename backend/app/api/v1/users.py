from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import get_admin, get_current_user
from app.models.user import Usuario, Rol

router = APIRouter(prefix="/users", tags=["Usuarios"])

@router.get("/")
def listar(db: Session = Depends(get_db), user=Depends(get_current_user)):
    usuarios = db.query(Usuario).all()
    resultado = []
    for u in usuarios:
        resultado.append({
            "id": u.id,
            "nombre": u.nombre,
            "apellido": u.apellido,
            "email": u.email,
            "activo": u.activo,
            "roles": [r.nombre for r in u.roles],
            "fecha_creacion": str(u.fecha_creacion)
        })
    return resultado

@router.put("/{user_id}")
def actualizar(user_id: int, nombre: str = None, activo: str = None,
               db: Session = Depends(get_db), admin=Depends(get_admin)):
    user = db.query(Usuario).filter(Usuario.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="No encontrado")
    if user.email == "admin@universidad.edu":
        raise HTTPException(status_code=403, detail="No se puede modificar al admin principal")
    if nombre: user.nombre = nombre
    if activo is not None:
        user.activo = activo.lower() == 'true'
    db.commit()
    return {"mensaje": "Actualizado"}