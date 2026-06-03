from fastapi import APIRouter, Depends, HTTPException 
from fastapi.security import OAuth2PasswordRequestForm 
from sqlalchemy.orm import Session 
from app.core.database import get_db 
from app.core.security import hash_password, verify_password, create_access_token, get_current_user 
from app.models.user import Usuario, Rol 
from app.schemas.auth import RegistroRequest 
 
router = APIRouter(prefix="/auth", tags=["Autenticacion"]) 
 
@router.post("/registro") 
def registro(data: RegistroRequest, db: Session = Depends(get_db)): 
    if db.query(Usuario).filter(Usuario.email == data.email).first(): 
        raise HTTPException(status_code=400, detail="Email ya registrado") 
    rol = db.query(Rol).filter(Rol.nombre == data.rol_nombre).first() 
    if not rol: 
        rol = Rol(nombre=data.rol_nombre, descripcion=f"Rol de {data.rol_nombre}") 
        db.add(rol) 
        db.commit() 
        db.refresh(rol) 
    user = Usuario(nombre=data.nombre, email=data.email, password_hash=hash_password(data.password)) 
    user.roles.append(rol) 
    db.add(user) 
    db.commit() 
    db.refresh(user) 
    return {"mensaje": "Usuario registrado", "usuario": user.nombre, "email": user.email, "roles": [r.nombre for r in user.roles]} 
 
@router.post("/login") 
def login(form: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)): 
    user = db.query(Usuario).filter(Usuario.email == form.username).first() 
    if not user or not verify_password(form.password, user.password_hash): 
        raise HTTPException(status_code=401, detail="Credenciales invalidas") 
    if not user.activo: 
        raise HTTPException(status_code=403, detail="Usuario desactivado") 
    roles = [r.nombre for r in user.roles] 
    token = create_access_token(data={"sub": str(user.id), "roles": roles}) 
    return {"access_token": token, "token_type": "bearer", "usuario": user.nombre, "email": user.email, "roles": roles} 
 
@router.get("/me") 
def perfil(user=Depends(get_current_user)): 
    return {"id": user.id, "nombre": user.nombre, "email": user.email, "roles": [r.nombre for r in user.roles]} 
