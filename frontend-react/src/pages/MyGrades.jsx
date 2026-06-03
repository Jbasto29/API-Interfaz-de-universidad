import { useState, useEffect } from 'react';
import api from '../api/axios';

export default function MyGrades() {
    const [notas, setNotas] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/auth/me')
            .then(res => api.get(`/grades/student/${res.data.id}`))
            .then(r => setNotas(r.data))
            .catch(err => console.error('Error:', err))
            .finally(() => setLoading(false));
    }, []);

    if (loading) return <p>Cargando notas...</p>;

    if (!notas || !notas.notas || notas.notas.length === 0) {
        return (
            <div>
                <h1>📝 Mis Notas</h1>
                <p style={{ color: '#94a3b8', marginTop: 20 }}>No tienes notas registradas aún.</p>
            </div>
        );
    }

    return (
        <div>
            <h1>📝 Mis Notas</h1>
            <div style={{ background: 'white', padding: 30, borderRadius: 12, textAlign: 'center', marginBottom: 20 }}>
                <h2 style={{ color: '#4f46e5', fontSize: 40 }}>⭐ {notas.promedio}</h2>
                <p style={{ color: '#94a3b8' }}>Promedio general</p>
            </div>
            {notas.notas.map((n, i) => (
                <div key={i} style={{ background: 'white', padding: 15, borderRadius: 8, marginBottom: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <strong>📚 {n.materia}</strong>
                        <p style={{ color: '#94a3b8', fontSize: 13 }}>Tipo: {n.tipo}</p>
                    </div>
                    <div style={{ fontSize: 24, fontWeight: 'bold', color: n.nota >= 4 ? '#10b981' : n.nota >= 3 ? '#f59e0b' : '#ef4444' }}>
                        {n.nota}
                    </div>
                </div>
            ))}
        </div>
    );
}