from pydantic import BaseModel 
 
class MateriaCreate(BaseModel): 
    codigo: str 
    nombre: str 
    creditos: int = 3 
    profesor: str = "" 
    cupo_maximo: int = 30 
