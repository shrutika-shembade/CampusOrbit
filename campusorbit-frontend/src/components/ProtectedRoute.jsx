import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute() {
    const { student, loading } = useAuth();

    if (loading) {
        return <div className="loading-screen">Checking login...</div>;
    }

    if (!student) {
        return <Navigate to="/login" replace />;
    }

    if (student.role !== "STUDENT") {
        return <Navigate to="/admin/dashboard" replace />;
    }

    return <Outlet />;
}

export default ProtectedRoute;