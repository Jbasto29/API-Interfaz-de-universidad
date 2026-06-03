====================================================================
🏫 UNIVERSIDAD DIGITAL - Sistema de Gestión Académica
====================================================================

REQUISITOS:
- Python 3.12 o superior
- Node.js 18 o superior

====================================================================
INSTALACIÓN (Primera vez)
====================================================================

1. ABRIR UNA TERMINAL (CMD) EN LA CARPETA DEL PROYECTO

2. BACKEND:
   cd backend
   python -m venv venv
   venv\Scripts\activate
   pip install -r requirements.txt
   uvicorn app.main:app --reload

3. FRONTEND (en otra terminal):
   cd frontend-react
   npm install
   npm run dev

4. ABRIR EN EL NAVEGADOR:
   Frontend: http://localhost:5173
   Backend:  http://localhost:8000/docs

====================================================================
INICIAR EL PROGRAMA (Después de instalado)
====================================================================

TERMINAL 1 - BACKEND:
   cd C:\Users\Usuario\mi-universidad\backend
   venv\Scripts\activate
   uvicorn app.main:app --reload

TERMINAL 2 - FRONTEND:
   cd C:\Users\Usuario\mi-universidad\frontend-react
   npm run dev

====================================================================
CREDENCIALES
====================================================================

ADMIN: admin@universidad.edu / admin123

====================================================================
ROLES
====================================================================

ADMINISTRADOR: Puede hacer TODO
- Crear usuarios (docentes y estudiantes)
- Activar/desactivar usuarios
- Crear materias
- Inscribir estudiantes
- Registrar notas
- Ver reportes

DOCENTE: Puede gestionar lo académico
- Crear materias
- Inscribir estudiantes
- Registrar notas
- Ver lista de estudiantes

ESTUDIANTE: Solo consulta
- Ver materias inscritas
- Ver sus notas y promedio

====================================================================
FLUJO DE USO
====================================================================

COMO ADMIN:
1. Iniciar sesión con admin@universidad.edu / admin123
2. Ir a "Usuarios" y crear docentes y estudiantes
3. Ir a "Materias" y crear materias

COMO DOCENTE:
1. Iniciar sesión con el email del docente
2. Ir a "Inscripciones" e inscribir estudiantes en materias
3. Ir a "Registrar Notas", seleccionar estudiante, materia y nota

COMO ESTUDIANTE:
1. Iniciar sesión con el email del estudiante
2. Ir a "Mis Notas" para ver calificaciones y promedio

====================================================================
SOLUCIÓN DE ERRORES COMUNES
====================================================================

ERROR: "Credenciales inválidas"
   cd backend
   del universidad.db
   uvicorn app.main:app --reload

ERROR: "ModuleNotFoundError"
   cd backend
   venv\Scripts\activate
   pip install -r requirements.txt

ERROR: Frontend no conecta
   Verificar que el backend esté corriendo en http://localhost:8000

ERROR: Docente no ve estudiantes
   Reiniciar el backend después de crear el docente

====================================================================
VARIABLES DE ENTORNO (backend\.env)
====================================================================

DATABASE_URL=sqlite:///./universidad.db
SECRET_KEY=universidad-digital-secret-key-2024
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
ALLOWED_ORIGINS=http://localhost:5173

====================================================================
ESTRUCTURA DEL PROYECTO
====================================================================

universidad-digital/
├── backend/              (Python + FastAPI)
│   └── app/
│       ├── core/         (Config, seguridad, BD)
│       ├── models/       (Tablas de la BD)
│       ├── schemas/      (Validación de datos)
│       └── api/v1/       (Endpoints REST)
└── frontend-react/       (React)
    └── src/pages/        (6 páginas del sistema)

====================================================================
SEGURIDAD
====================================================================

- Contraseñas encriptadas con bcrypt
- Autenticación con tokens JWT
- Datos validados con Pydantic
- Rutas protegidas por rol

====================================================================
CRÉDITOS
====================================================================

Proyecto educativo - Universidad Digital
Tecnologías: Python + FastAPI + React + SQLites