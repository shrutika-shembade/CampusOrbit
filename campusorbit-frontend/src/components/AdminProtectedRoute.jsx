import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function AdminProtectedRoute() {

    const { student, loading } = useAuth();

    if (loading) {
        return (
            <div className="loading-screen">
                Checking login...
            </div>
        );
    }

    if (!student) {
        return <Navigate to="/login" replace />;
    }

    const allowedRoles = ["ADMIN", "PRINCIPAL", "HOD"];

    if (!allowedRoles.includes(student.role)) {
        return <Navigate to="/student/dashboard" replace />;
    }

    return <Outlet />;
}

export default AdminProtectedRoute;