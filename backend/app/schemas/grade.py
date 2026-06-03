from pydantic import BaseModel, field_validator 
 
class CalificacionCreate(BaseModel): 
    inscripcion_id: int 
    nota: float 
    tipo: str = "parcial" 
 
    @field_validator('nota') 
    @classmethod 
    def nota_valida(cls, v): 
        if v < 0 or v > 5: 
            raise ValueError('Nota entre 0 y 5') 
        return v 
