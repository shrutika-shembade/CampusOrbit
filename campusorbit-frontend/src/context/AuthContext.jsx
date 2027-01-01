import {
    createContext,
    useContext,
    useEffect,
    useState,
    useCallback,
    useMemo
} from "react";

import {
    getCurrentStudent,
    logoutStudent
} from "../services/api";

const AuthContext = createContext();

export function AuthProvider({ children }) {

    const [student, setStudent] = useState(null);
    const [loading, setLoading] = useState(true);

    const loadStudent = useCallback(async () => {
        try {
            const response = await getCurrentStudent();
            setStudent(response.data);
        } catch (error) {
            console.error("AUTH CHECK ERROR:", error.message);
            console.error("AUTH RESPONSE:", error.response?.status);
            setStudent(null);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadStudent();
    }, [loadStudent]);

    const logout = useCallback(async () => {
        try {
            await logoutStudent();
        } catch (error) {
            console.error("Logout failed:", error.message);
        } finally {
            setStudent(null);
        }
    }, []);

    const contextValue = useMemo(() => ({
        student,
        setStudent,
        loading,
        logout,
        refreshStudent: loadStudent
    }), [student, loading, logout, loadStudent]);

    return (
        <AuthContext.Provider value={contextValue}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}