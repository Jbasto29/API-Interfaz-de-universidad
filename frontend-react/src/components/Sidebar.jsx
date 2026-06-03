import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

export default function Sidebar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    // Determinar rol
    const roles = user?.roles || [];
    const isAdmin = roles.includes('ADMINISTRADOR');
    const isDocente = roles.includes('DOCENTE');
    const isEstudiante = roles.includes('ESTUDIANTE') && !isAdmin && !isDocente;

    return (
        <aside style={{
            width: 250, background: '#1e293b', color: 'white',
            display: 'flex', flexDirection: 'column', height: '100vh', position: 'fixed', zIndex: 100
        }}>
            <div style={{ padding: 25, borderBottom: '1px solid #334155' }}>
                <h2>🎓 U. Digital</h2>
                <p style={{ fontSize: 12, color: '#94a3b8' }}>{user?.nombre} ({roles.join(', ')})</p>
            </div>
            <nav style={{ flex: 1, padding: 15, display: 'flex', flexDirection: 'column', gap: 5 }}>
                <NavLink to="/dashboard" style={linkStyle}>📊 Dashboard</NavLink>
                {!isEstudiante && <NavLink to="/users" style={linkStyle}>👥 Usuarios</NavLink>}
                {!isEstudiante && <NavLink to="/subjects" style={linkStyle}>📚 Materias</NavLink>}
                {!isEstudiante && <NavLink to="/enrollments" style={linkStyle}>📋 Inscripciones</NavLink>}
                {!isEstudiante && <NavLink to="/grades" style={linkStyle}>📝 Registrar Notas</NavLink>}
                {isEstudiante && <NavLink to="/my-grades" style={linkStyle}>📝 Mis Notas</NavLink>}
            </nav>
            <div style={{ padding: 20, borderTop: '1px solid #334155' }}>
                <button onClick={handleLogout} style={{
                    width: '100%', padding: 10, background: '#ef4444', color: 'white',
                    border: 'none', borderRadius: 8, cursor: 'pointer'
                }}>🚪 Cerrar Sesión</button>
            </div>
        </aside>
    );
}

function linkStyle({ isActive }) {
    return {
        padding: '12px 15px', borderRadius: 8, textDecoration: 'none',
        color: 'white', background: isActive ? '#4f46e5' : 'transparent',
        fontWeight: isActive ? 600 : 400,
    };
}