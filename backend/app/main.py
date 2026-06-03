from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.database import engine, SessionLocal
from app.models import Base
from app.models.user import Usuario, Rol
from app.core.security import hash_password
from app.api.v1 import auth, users, subjects, enrollments, grades

Base.metadata.create_all(bind=engine)

def crear_admin():
    db = SessionLocal()
    try:
        for nombre in ["ADMINISTRADOR", "DOCENTE", "ESTUDIANTE"]:
            rol = db.query(Rol).filter(Rol.nombre == nombre).first()
            if not rol:
                rol = Rol(nombre=nombre, descripcion=f"Rol de {nombre}")
                db.add(rol)
                db.flush()
        db.commit()

        admin_existente = db.query(Usuario).filter(Usuario.email == "admin@universidad.edu").first()
        if not admin_existente:
            admin = Usuario(nombre="Administrador", email="admin@universidad.edu", password_hash=hash_password("admin123"))
            db.add(admin)
            db.flush()
            rol_admin = db.query(Rol).filter(Rol.nombre == "ADMINISTRADOR").first()
            admin.roles.append(rol_admin)
            db.commit()
            print("Admin creado: admin@universidad.edu / admin123")
    except Exception as e:
        db.rollback()
        print(f"Error: {e}")
    finally:
        db.close()

crear_admin()

app = FastAPI(title="Universidad Digital API", version="6.0")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])
app.include_router(auth.router, prefix="/api/v1")
app.include_router(users.router, prefix="/api/v1")
app.include_router(subjects.router, prefix="/api/v1")
app.include_router(enrollments.router, prefix="/api/v1")
app.include_router(grades.router, prefix="/api/v1")

@app.get("/")
def root():
    return {"sistema": "Universidad Digital API v6.0"}