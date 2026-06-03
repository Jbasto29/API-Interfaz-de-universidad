from pydantic import BaseModel, EmailStr, field_validator 
 
class RegistroRequest(BaseModel): 
    nombre: str 
    email: EmailStr 
    password: str 
    rol_nombre: str = "ESTUDIANTE" 
 
    @field_validator('password') 
    @classmethod 
    def password_min_length(cls, v): 
        if len(v) < 6: 
            raise ValueError('Minimo 6 caracteres') 
        return v 
 
    @field_validator('rol_nombre') 
    @classmethod 
    def rol_valido(cls, v): 
        if v not in ["ADMINISTRADOR", "DOCENTE", "ESTUDIANTE"]: 
            raise ValueError('Rol no valido') 
        return v 
