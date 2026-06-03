from sqlalchemy import Column, Integer, Float, String, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from app.core.database import Base

class Calificacion(Base):
    __tablename__ = "calificaciones"
    
    id = Column(Integer, primary_key=True, index=True)
    inscripcion_id = Column(Integer, ForeignKey("inscripciones.id"), nullable=False)
    nota = Column(Float, nullable=False)
    tipo = Column(String(20), default="parcial")
    fecha_registro = Column(DateTime, default=datetime.utcnow)
    
    inscripcion = relationship("Inscripcion", back_populates="calificaciones")