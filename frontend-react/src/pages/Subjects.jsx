import { useState, useEffect } from 'react';
import api from '../api/axios';

export default function Subjects() {
    const [subjects, setSubjects] = useState([]);
    const [form, setForm] = useState({ codigo: '', nombre: '', creditos: 3, profesor: '', cupo_maximo: 30 });

    const cargar = () => api.get('/subjects/').then(r => setSubjects(r.data)).catch(console.error);
    useEffect(() => { cargar(); }, []);

    const crear = async () => {
        const params = new URLSearchParams(form);
        await api.post(`/subjects/?${params}`);
        setForm({ codigo: '', nombre: '', creditos: 3, profesor: '', cupo_maximo: 30 });
        cargar();
    };

    return (
        <div>
            <h1>📚 Materias</h1>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 25 }}>
                <div style={{ background: 'white', padding: 25, borderRadius: 12 }}>
                    <h3>Agregar</h3>
                    <input placeholder="Código" value={form.codigo} onChange={e => setForm({...form, codigo: e.target.value})} style={inputStyle} />
                    <input placeholder="Nombre" value={form.nombre} onChange={e => setForm({...form, nombre: e.target.value})} style={inputStyle} />
                    <input placeholder="Profesor" value={form.profesor} onChange={e => setForm({...form, profesor: e.target.value})} style={inputStyle} />
                    <button onClick={crear} style={btnStyle}>✅ Crear</button>
                </div>
                <div style={{ background: 'white', padding: 25, borderRadius: 12 }}>
                    <h3>Lista</h3>
                    {subjects.map(s => (
                        <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid #e2e8f0' }}>
                            <strong>{s.nombre} ({s.codigo})</strong>
                            <span style={{ fontSize: 13, color: '#94a3b8' }}>Cupo: {s.cupo_maximo}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

const inputStyle = { width: '100%', padding: 10, marginBottom: 10, border: '2px solid #e2e8f0', borderRadius: 8 };
const btnStyle = { width: '100%', padding: 10, background: '#10b981', color: 'white', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600 };