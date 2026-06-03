import hashlib
import os
from datetime import datetime, timedelta
from typing import Optional
from jose import JWTError, jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from backend.app.core.database import get_db
from models import Usuario

# ============ CONFIGURACIÓN ============
SECRET_KEY = "universidad-digital-secret-key-2024"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/login")

# ============ FUNCIONES DE CONTRASEÑA (SHA-256 + salt) ============
def hash_password(password: str) -> str:
    """Genera hash SHA-256 con salt aleatorio de 32 bytes"""
    salt = os.urandom(32).hex()
    hash_obj = hashlib.sha256((password + salt).encode()).hexdigest()
    return f"{salt}${hash_obj}"

def verificar_password(password_plano: str, password_hash_str: str) -> bool:
    """Verifica contraseña contra hash almacenado"""
    try:
        salt, original_hash = password_hash_str.split("$")
        hash_obj = hashlib.sha256((password_plano + salt).encode()).hexdigest()
        return hash_obj == original_hash
    except:
        return False

# ============ FUNCIONES DE TOKEN JWT ============
def crear_token_acceso(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    """Crea token JWT con expiración"""
    to_encode = data.copy()
    expire = datetime.utcnow() + (expires_delta or timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES))
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

def decodificar_token(token: str) -> Optional[dict]:
    """Decodifica y valida token JWT"""
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload
    except JWTError:
        return None

# ============ DEPENDENCIAS DE AUTENTICACIÓN ============
def get_usuario_actual(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)) -> Usuario:
    """Obtiene el usuario actual desde el token JWT"""
    payload = decodificar_token(token)
    if payload is None:
        raise HTTPException(status_code=401, detail="Token inválido o expirado")
    
    usuario_id = payload.get("sub")
    if usuario_id is None:
        raise HTTPException(status_code=401, detail="Token inválido")
    
    usuario = db.query(Usuario).filter(Usuario.id == int(usuario_id)).first()
    if usuario is None:
        raise HTTPException(status_code=401, detail="Usuario no encontrado")
    if not usuario.activo:
        raise HTTPException(status_code=403, detail="Usuario desactivado")
    
    return usuario

def get_admin(usuario: Usuario = Depends(get_usuario_actual)) -> Usuario:
    """Verifica rol de administrador"""
    if usuario.rol != "admin":
        raise HTTPException(status_code=403, detail="Acceso denegado: se requiere rol de administrador")
    return usuario

def get_docente(usuario: Usuario = Depends(get_usuario_actual)) -> Usuario:
    """Verifica rol de docente o administrador"""
    if usuario.rol not in ["admin", "docente"]:
        raise HTTPException(status_code=403, detail="Acceso denegado: se requiere rol de docente o administrador")
    return usuario

def get_estudiante(usuario: Usuario = Depends(get_usuario_actual)) -> Usuario:
    """Verifica rol de estudiante"""
    if usuario.rol != "estudiante":
        raise HTTPException(status_code=403, detail="Acceso denegado: se requiere rol de estudiante")
    return usuario