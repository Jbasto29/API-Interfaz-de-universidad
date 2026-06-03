import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './auth/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import MainLayout from './layouts/MainLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Users from './pages/Users';
import Subjects from './pages/Subjects';
import Enrollments from './pages/Enrollments';
import Grades from './pages/Grades';
import MyGrades from './pages/MyGrades';

export default function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route path="/" element={<PrivateRoute><MainLayout /></PrivateRoute>}>
                        <Route index element={<Navigate to="/dashboard" />} />
                        <Route path="dashboard" element={<Dashboard />} />
                        <Route path="users" element={<Users />} />
                        <Route path="subjects" element={<Subjects />} />
                        <Route path="enrollments" element={<Enrollments />} />
                        <Route path="grades" element={<Grades />} />
                        <Route path="my-grades" element={<MyGrades />} />
                    </Route>
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}