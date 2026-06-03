import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            await login(email, password);
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.detail || 'Error al iniciar sesión');
        }
    };

    return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', background: 'linear-gradient(135deg, #667eea, #764ba2)' }}>
            <div style={{ background: 'white', padding: 40, borderRadius: 20, width: '100%', maxWidth: 400, boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
                <h1>🏫 Universidad Digital</h1>
                <h2 style={{ color: '#94a3b8', fontWeight: 'normal', marginBottom: 30 }}>Iniciar Sesión</h2>
                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: 15 }}>
                        <label>Email</label>
                        <input type="email" value={email} onChange={e => setEmail(e.target.value)} style={{ width: '100%', padding: 12, border: '2px solid #e2e8f0', borderRadius: 8, fontSize: 16 }} />
                    </div>
                    <div style={{ marginBottom: 15 }}>
                        <label>Contraseña</label>
                        <input type="password" value={password} onChange={e => setPassword(e.target.value)} style={{ width: '100%', padding: 12, border: '2px solid #e2e8f0', borderRadius: 8, fontSize: 16 }} />
                    </div>
                    <button type="submit" style={{ width: '100%', padding: 12, background: '#4f46e5', color: 'white', border: 'none', borderRadius: 8, fontSize: 16, cursor: 'pointer', fontWeight: 600 }}>🔐 Iniciar Sesión</button>
                </form>
                {error && <p style={{ color: '#ef4444', marginTop: 15 }}>{error}</p>}
                <p style={{ marginTop: 15, color: '#94a3b8', fontSize: 13 }}>Admin: admin@universidad.edu / admin123</p>
            </div>
        </div>
    );
}