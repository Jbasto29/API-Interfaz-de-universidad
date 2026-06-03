import { useState, useEffect } from 'react';
import api from '../api/axios';

export default function Enrollments() {
    const [users, setUsers] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [selUser, setSelUser] = useState('');
    const [selSubject, setSelSubject] = useState('');
    const [result, setResult] = useState(null);

    useEffect(() => {
        api.get('/users/').then(r => setUsers(r.data.filter(u => u.roles?.some(rol => rol === 'ESTUDIANTE')))).catch(console.error);
        api.get('/subjects/').then(r => setSubjects(r.data)).catch(console.error);
    }, []);

    const inscribir = async () => {
        try {
            const params = new URLSearchParams({ usuario_id: selUser, materia_id: selSubject });
            await api.post(`/enrollments/?${params}`);
            alert('Inscripción exitosa');
        } catch (e) {
            alert(e.response?.data?.detail || 'Error');
        }
    };

    const consultar = async () => {
        const r = await api.get(`/enrollments/student/${selUser}`);
        setResult(r.data);
    };

    return (
        <div>
            <h1>📋 Inscripciones</h1>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 25 }}>
                <div style={{ background: 'white', padding: 25, borderRadius: 12 }}>
                    <h3>Inscribir</h3>
                    <select onChange={e => setSelUser(e.target.value)} style={inputStyle}>
                        <option value="">Estudiante...</option>
                        {users.map(u => <option key={u.id} value={u.id}>{u.nombre}</option>)}
                    </select>
                    <select onChange={e => setSelSubject(e.target.value)} style={inputStyle}>
                        <option value="">Materia...</option>
                        {subjects.map(s => <option key={s.id} value={s.id}>{s.nombre}</option>)}
                    </select>
                    <button onClick={inscribir} style={btnStyle}>✅ Inscribir</button>
                </div>
                <div style={{ background: 'white', padding: 25, borderRadius: 12 }}>
                    <h3>Consultar</h3>
                    <select onChange={e => { setSelUser(e.target.value); setResult(null); }} style={inputStyle}>
                        <option value="">Estudiante...</option>
                        {users.map(u => <option key={u.id} value={u.id}>{u.nombre}</option>)}
                    </select>
                    <button onClick={consultar} style={{...btnStyle, background: '#4f46e5'}}>🔍 Buscar</button>
                    {result && result.map(ins => (
                        <div key={ins.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #e2e8f0' }}>
                            <span>{ins.materia} ({ins.codigo})</span>
                            <span style={{ fontSize: 12 }}>{ins.estado}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

const inputStyle = { width: '100%', padding: 10, marginBottom: 10, border: '2px solid #e2e8f0', borderRadius: 8 };
const btnStyle = { width: '100%', padding: 10, background: '#10b981', color: 'white', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600 };