import { useState, useEffect } from 'react';
import api from '../api/axios';

export default function Grades() {
    const [estudiantes, setEstudiantes] = useState([]);
    const [inscripciones, setInscripciones] = useState([]);
    const [selEstudiante, setSelEstudiante] = useState('');
    const [selInscripcion, setSelInscripcion] = useState('');
    const [nota, setNota] = useState('');
    const [tipo, setTipo] = useState('parcial');
    const [selUser, setSelUser] = useState('');
    const [notas, setNotas] = useState(null);

    // Cargar estudiantes
    useEffect(() => {
        api.get('/users/')
            .then(r => setEstudiantes(r.data.filter(u => u.roles?.some(rol => rol === 'ESTUDIANTE'))))
            .catch(console.error);
    }, []);

    // Cargar inscripciones del estudiante seleccionado
    useEffect(() => {
        if (selEstudiante) {
            api.get(`/enrollments/student/${selEstudiante}`)
                .then(r => setInscripciones(r.data))
                .catch(console.error);
        } else {
            setInscripciones([]);
        }
    }, [selEstudiante]);

    const registrar = async () => {
        if (!selInscripcion || !nota) return alert('Completa todos los campos');
        try {
            const params = new URLSearchParams({ inscripcion_id: selInscripcion, nota, tipo });
            await api.post(`/grades/?${params}`);
            alert('✅ Nota registrada correctamente');
            setNota('');
            setSelInscripcion('');
        } catch (e) {
            alert('❌ ' + (e.response?.data?.detail || 'Error'));
        }
    };

    const consultar = async () => {
        if (!selUser) return;
        const r = await api.get(`/grades/student/${selUser}`);
        setNotas(r.data);
    };

    return (
        <div>
            <h1>📝 Calificaciones</h1>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 25 }}>
                
                {/* REGISTRAR NOTA */}
                <div style={styles.panel}>
                    <h3>Registrar Nota</h3>
                    
                    <label style={styles.label}>Estudiante</label>
                    <select value={selEstudiante} onChange={e => { setSelEstudiante(e.target.value); setSelInscripcion(''); }} style={styles.input}>
                        <option value="">Seleccionar estudiante...</option>
                        {estudiantes.map(e => <option key={e.id} value={e.id}>{e.nombre} - {e.email}</option>)}
                    </select>

                    <label style={styles.label}>Materia (Inscripción)</label>
                    <select value={selInscripcion} onChange={e => setSelInscripcion(e.target.value)} style={styles.input}>
                        <option value="">Seleccionar materia...</option>
                        {inscripciones.map(ins => (
                            <option key={ins.id} value={ins.id}>{ins.materia} ({ins.codigo})</option>
                        ))}
                    </select>

                    <label style={styles.label}>Nota (0-5)</label>
                    <input type="number" min="0" max="5" step="0.1" value={nota} onChange={e => setNota(e.target.value)} style={styles.input} />

                    <label style={styles.label}>Tipo</label>
                    <select value={tipo} onChange={e => setTipo(e.target.value)} style={styles.input}>
                        <option value="parcial">Parcial</option>
                        <option value="final">Final</option>
                        <option value="recuperacion">Recuperación</option>
                    </select>

                    <button onClick={registrar} style={styles.btn}>✅ Registrar Nota</button>
                </div>

                {/* CONSULTAR NOTAS */}
                <div style={styles.panel}>
                    <h3>Consultar Notas</h3>
                    <label style={styles.label}>Estudiante</label>
                    <select value={selUser} onChange={e => { setSelUser(e.target.value); setNotas(null); }} style={styles.input}>
                        <option value="">Seleccionar estudiante...</option>
                        {estudiantes.map(e => <option key={e.id} value={e.id}>{e.nombre} - {e.email}</option>)}
                    </select>
                    <button onClick={consultar} style={{...styles.btn, background: '#4f46e5'}}>🔍 Buscar</button>
                    
                    {notas && (
                        <div style={{ marginTop: 15 }}>
                            <div style={{ textAlign: 'center', padding: 20, background: '#4f46e5', color: 'white', borderRadius: 12, marginBottom: 15 }}>
                                <p>Promedio</p>
                                <h2>⭐ {notas.promedio}</h2>
                            </div>
                            {notas.notas?.map((n, i) => (
                                <div key={i} style={styles.item}>
                                    <span>📚 {n.materia}</span>
                                    <span style={{ fontWeight: 'bold', color: n.nota >= 4 ? '#10b981' : n.nota >= 3 ? '#f59e0b' : '#ef4444' }}>{n.nota}</span>
                                    <span style={{ fontSize: 12, color: '#94a3b8' }}>{n.tipo}</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

const styles = {
    panel: { background: 'white', padding: 25, borderRadius: 12, boxShadow: '0 2px 10px rgba(0,0,0,0.05)' },
    label: { display: 'block', marginBottom: 5, fontWeight: 600, color: '#1e293b', fontSize: 14 },
    input: { width: '100%', padding: 10, marginBottom: 12, border: '2px solid #e2e8f0', borderRadius: 8, fontSize: 14 },
    btn: { width: '100%', padding: 12, background: '#10b981', color: 'white', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600, marginTop: 5 },
    item: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid #e2e8f0' }
};