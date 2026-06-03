import { useState, useEffect } from 'react';
import api from '../api/axios';

export default function Users() {
    const [users, setUsers] = useState([]);
    const [form, setForm] = useState({ nombre: '', email: '', password: '', rol_nombre: 'DOCENTE' });

    const cargar = () => api.get('/users/').then(r => setUsers(r.data)).catch(console.error);
    useEffect(() => { cargar(); }, []);

    const crear = async () => {
        try {
            await api.post('/auth/registro', { nombre: form.nombre, email: form.email, password: form.password, rol_nombre: form.rol_nombre });
            setForm({ nombre: '', email: '', password: '', rol_nombre: 'DOCENTE' });
            cargar();
        } catch (e) {
            alert(e.response?.data?.detail || 'Error');
        }
    };

    const toggle = async (id, activar) => {
        await api.put(`/users/${id}?activo=${activar}`);
        cargar();
    };

    return (
        <div>
            <h1>👥 Usuarios</h1>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 25 }}>
                <div style={{ background: 'white', padding: 25, borderRadius: 12 }}>
                    <h3>Crear Usuario</h3>
                    <input placeholder="Nombre" value={form.nombre} onChange={e => setForm({...form, nombre: e.target.value})} style={inputStyle} />
                    <input placeholder="Email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} style={inputStyle} />
                    <input placeholder="Contraseña" type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} style={inputStyle} />
                    <select value={form.rol_nombre} onChange={e => setForm({...form, rol_nombre: e.target.value})} style={inputStyle}>
                        <option value="DOCENTE">Docente</option>
                        <option value="ESTUDIANTE">Estudiante</option>
                    </select>
                    <button onClick={crear} style={btnSuccess}>✅ Crear</button>
                </div>
                <div style={{ background: 'white', padding: 25, borderRadius: 12 }}>
                    <h3>Lista</h3>
                    {users.map(u => (
                        <div key={u.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #e2e8f0' }}>
                            <div>
                                <strong>{u.nombre}</strong>
                                <p style={{ color: '#94a3b8', fontSize: 13 }}>{u.email} | {u.roles?.join(', ')}</p>
                            </div>
                            {u.email !== 'admin@universidad.edu' && (
                                <button onClick={() => toggle(u.id, !u.activo)} style={{ padding: '6px 12px', border: 'none', borderRadius: 6, cursor: 'pointer' }}>
                                    {u.activo ? '❌' : '✅'}
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

const inputStyle = { width: '100%', padding: 10, marginBottom: 10, border: '2px solid #e2e8f0', borderRadius: 8 };
const btnSuccess = { width: '100%', padding: 10, background: '#10b981', color: 'white', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600 };