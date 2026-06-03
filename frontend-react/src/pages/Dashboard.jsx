import { useState, useEffect } from 'react';
import api from '../api/axios';

export default function Dashboard() {
    const [stats, setStats] = useState({ users: 0, subjects: 0 });

    useEffect(() => {
        Promise.all([
            api.get('/users/'),
            api.get('/subjects/'),
        ]).then(([usersRes, subjectsRes]) => {
            setStats({
                users: usersRes.data.length,
                subjects: subjectsRes.data.length,
            });
        }).catch(console.error);
    }, []);

    return (
        <div>
            <h1>📊 Dashboard</h1>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 20 }}>
                <div style={{ background: 'white', padding: 25, borderRadius: 12, display: 'flex', alignItems: 'center', gap: 20, boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
                    <span style={{ fontSize: 40 }}>👥</span>
                    <div><h2>{stats.users}</h2><p>Usuarios</p></div>
                </div>
                <div style={{ background: 'white', padding: 25, borderRadius: 12, display: 'flex', alignItems: 'center', gap: 20, boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
                    <span style={{ fontSize: 40 }}>📚</span>
                    <div><h2>{stats.subjects}</h2><p>Materias</p></div>
                </div>
            </div>
        </div>
    );
}