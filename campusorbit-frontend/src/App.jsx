import {
    BrowserRouter,
    Routes,
    Route,
    Navigate,
    Outlet
} from "react-router-dom";

import Sidebar from "./components/Sidebar";
import AdminSidebar from "./components/AdminSidebar";

import AdminProtectedRoute from "./components/AdminProtectedRoute";
import ProtectedRoute from "./components/ProtectedRoute";

import StudentDashboard from "./pages/student/StudentDashboard";
import AdminDashboard from "./pages/admin/AdminDashboard";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

import { AuthProvider, useAuth } from "./context/AuthContext";

import {
    AnnouncementManagement,
    EventManagement,
    OpportunityManagement,
    AcademicUpdatesManagement,
    StudentsManagement,
    EngagementAnalytics,
    AdminProfile
} from "./pages/admin/AdminManagement";

import {
    CampusTimeline,
    Announcements,
    Events,
    Opportunities,
    Academics,
    CalendarPage,
    DeadlinesPage,
    SavedItems,
    ProfilePage
} from "./pages/student/StudentPages";


/* ADMIN ONLY ROUTE */
function AdminOnlyRoute() {
    const { student } = useAuth();

    if (student?.role !== "ADMIN") {
        return <Navigate to="/admin/dashboard" replace />;
    }

    return <Outlet />;
}


/* STUDENT LAYOUT */
function StudentLayout() {
    return (
        <div style={{ display: "flex", minHeight: "100vh" }}>

            <Sidebar />

            <main style={{
                flex: 1,
                minWidth: 0,
                padding: "30px",
                background: "#f8fafc"
            }}>

                <Routes>
                    <Route path="dashboard" element={<StudentDashboard />} />
                    <Route path="timeline" element={<CampusTimeline />} />
                    <Route path="announcements" element={<Announcements />} />
                    <Route path="events" element={<Events />} />
                    <Route path="opportunities" element={<Opportunities />} />
                    <Route path="academics" element={<Academics />} />
                    <Route path="calendar" element={<CalendarPage />} />
                    <Route path="deadlines" element={<DeadlinesPage />} />
                    <Route path="saved" element={<SavedItems />} />
                    <Route path="profile" element={<ProfilePage />} />

                    <Route path="*" element={<Navigate to="dashboard" replace />} />
                </Routes>

            </main>
        </div>
    );
}


/* ADMIN / PRINCIPAL / HOD LAYOUT */
function AdminLayout() {
    return (
        <div style={{ display: "flex", minHeight: "100vh" }}>

            <AdminSidebar />

            <main style={{
                flex: 1,
                minWidth: 0,
                padding: "30px",
                background: "#f8fafc"
            }}>

                <Routes>

                    <Route path="dashboard" element={<AdminDashboard />} />

                    <Route path="announcements" element={<AnnouncementManagement />} />

                    <Route path="events" element={<EventManagement />} />

                    <Route path="academics" element={<AcademicUpdatesManagement />} />

                    <Route path="profile" element={<AdminProfile />} />

                    {/* ADMIN ONLY PAGES */}
                    <Route element={<AdminOnlyRoute />}>

                        <Route
                            path="opportunities"
                            element={<OpportunityManagement />}
                        />

                        <Route
                            path="students"
                            element={<StudentsManagement />}
                        />

                        <Route
                            path="analytics"
                            element={<EngagementAnalytics />}
                        />

                    </Route>

                    <Route path="*" element={<Navigate to="dashboard" replace />} />

                </Routes>

            </main>
        </div>
    );
}


/* MAIN APP */
function App() {
    return (
        <AuthProvider>

            <BrowserRouter>

                <Routes>

                    {/* PUBLIC ROUTES */}
                    <Route
                        path="/"
                        element={<Navigate to="/login" replace />}
                    />

                    <Route
                        path="/login"
                        element={<Login />}
                    />

                    <Route
                        path="/register"
                        element={<Register />}
                    />


                    {/* STUDENT ROUTES */}
                    <Route element={<ProtectedRoute />}>

                        <Route
                            path="/student/*"
                            element={<StudentLayout />}
                        />

                    </Route>


                    {/* ADMIN / PRINCIPAL / HOD ROUTES */}
                    <Route element={<AdminProtectedRoute />}>

                        <Route
                            path="/admin/*"
                            element={<AdminLayout />}
                        />

                    </Route>


                    {/* FALLBACK */}
                    <Route
                        path="*"
                        element={<Navigate to="/login" replace />}
                    />

                </Routes>

            </BrowserRouter>

        </AuthProvider>
    );
}

export default App;