import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';

export default function MainLayout() {
    return (
        <div style={{ display: 'flex' }}>
            <Sidebar />
            <main style={{ marginLeft: 250, padding: 30, flex: 1, background: '#f1f5f9', minHeight: '100vh' }}>
                <Outlet />
            </main>
        </div>
    );
}