import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useUser } from '../../context/UserContext';

interface ProtectedRouteProps {
    children: React.ReactNode;
    role?: 'STUDENT' | 'ADMIN' | 'TPO' | 'ALUMNI' | 'HR';
    roles?: Array<'STUDENT' | 'ADMIN' | 'TPO' | 'ALUMNI' | 'HR'>;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, role, roles }) => {
    const { user, loading } = useUser();
    const location = useLocation();

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg-primary, #0a0a0f)' }}>
                <div className="w-12 h-12 border-4 border-purple-500/20 border-t-purple-500 rounded-full animate-spin"></div>
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/auth" state={{ from: location }} replace />;
    }

    // Support single role or multiple roles
    if (role && user.role !== role) {
        // Also allow ADMIN to access TPO routes
        if (!(role === 'TPO' && user.role === 'ADMIN')) {
            return <Navigate to="/dashboard" replace />;
        }
    }

    if (roles && roles.length > 0 && !roles.includes(user.role)) {
        return <Navigate to="/dashboard" replace />;
    }

    return <>{children}</>;
};

export default ProtectedRoute;
