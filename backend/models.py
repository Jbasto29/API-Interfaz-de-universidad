from sqlalchemy import Column, Integer, String, Boolean, Float, ForeignKey, Table
from sqlalchemy.orm import relationship
from backend.app.core.database import Base

# Tabla de inscripción (muchos a muchos)
inscripciones = Table(
    'inscripciones',
    Base.metadata,
    Column('estudiante_id', Integer, ForeignKey('estudiantes.id'), primary_key=True),
    Column('materia_id', Integer, ForeignKey('materias.id'), primary_key=True),
    Column('periodo', String(20), default='2024-2'),
    Column('estado', String(20), default='activo')
)

class Usuario(Base):
    __tablename__ = "usuarios"
    
    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(100), nullable=False)
    email = Column(String(255), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    rol = Column(String(20), nullable=False, default="estudiante")
    activo = Column(Boolean, default=True)

class Estudiante(Base):
    __tablename__ = "estudiantes"
    
    id = Column(Integer, primary_key=True, index=True)
    usuario_id = Column(Integer, ForeignKey("usuarios.id"), unique=True)
    nombre = Column(String(100), index=True)
    apellido = Column(String(100))
    email = Column(String(255), unique=True, index=True)
    documento = Column(String(20), unique=True)
    telefono = Column(String(20))
    direccion = Column(String(255))
    activo = Column(Boolean, default=True)
    
    usuario = relationship("Usuario")
    notas = relationship("Nota", back_populates="estudiante")
    materias = relationship("Materia", secondary="inscripciones", back_populates="estudiantes")

class Materia(Base):
    __tablename__ = "materias"
    
    id = Column(Integer, primary_key=True, index=True)
    codigo = Column(String(10), unique=True, nullable=False)
    nombre = Column(String(100), nullable=False)
    creditos = Column(Integer, default=3)
    profesor = Column(String(100))
    descripcion = Column(String(500))
    cupo_maximo = Column(Integer, default=30)
    activo = Column(Boolean, default=True)
    
    notas = relationship("Nota", back_populates="materia")
    estudiantes = relationship("Estudiante", secondary="inscripciones", back_populates="materias")

class Nota(Base):
    __tablename__ = "notas"
    
    id = Column(Integer, primary_key=True, index=True)
    estudiante_id = Column(Integer, ForeignKey("estudiantes.id"))
    materia_id = Column(Integer, ForeignKey("materias.id"))
    nota = Column(Float, nullable=False)
    periodo = Column(String(20))
    fecha_registro = Column(String(20))
    
    estudiante = relationship("Estudiante", back_populates="notas")
    materia = relationship("Materia", back_populates="notas")