import { Navigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

export default function PrivateRoute({ children }) {
    const { user, loading } = useAuth();
    if (loading) return <div style={{ padding: 50, textAlign: 'center' }}>Cargando...</div>;
    if (!user) return <Navigate to="/login" />;
    return children;
}