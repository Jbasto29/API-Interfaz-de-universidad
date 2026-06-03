from pydantic import BaseModel 
 
class InscripcionCreate(BaseModel): 
    usuario_id: int 
    materia_id: int 
    periodo_id: int = 1 
