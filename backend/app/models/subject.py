from sqlalchemy import Column, Integer, String, Boolean, Date
from sqlalchemy.orm import relationship
from app.core.database import Base

class Materia(Base):
    __tablename__ = "materias"
    
    id = Column(Integer, primary_key=True, index=True)
    codigo = Column(String(10), unique=True, nullable=False)
    nombre = Column(String(100), nullable=False)
    creditos = Column(Integer, default=3)
    profesor = Column(String(100), default="")
    descripcion = Column(String(500), default="")
    cupo_maximo = Column(Integer, default=30)
    activo = Column(Boolean, default=True)
    
    inscripciones = relationship("Inscripcion", back_populates="materia")

class PeriodoAcademico(Base):
    __tablename__ = "periodos_academicos"
    
    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(20), unique=True, nullable=False)
    fecha_inicio = Column(Date, nullable=False)
    fecha_fin = Column(Date, nullable=False)
    activo = Column(Boolean, default=True)
    
    inscripciones = relationship("Inscripcion", back_populates="periodo")