import { NavLink, useNavigate } from "react-router-dom";

import {
    LayoutDashboard,
    Megaphone,
    CalendarDays,
    BriefcaseBusiness,
    GraduationCap,
    Users,
    ChartNoAxesCombined,
    UserRound,
    LogOut,
    Orbit
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

import "./AdminSidebar.css";


function AdminSidebar() {

    const { student, logout } = useAuth();

    const navigate = useNavigate();

    const role = student?.role || "ADMIN";

    const roleLabels = {
        ADMIN: "ADMIN PORTAL",
        PRINCIPAL: "PRINCIPAL PORTAL",
        HOD: "HOD PORTAL"
    };

    // COMMON MENU
    const commonMenu = [
        {
            name: "Dashboard",
            path: "/admin/dashboard",
            icon: LayoutDashboard
        },
        {
            name: "Announcements",
            path: "/admin/announcements",
            icon: Megaphone
        },
        {
            name: "Events",
            path: "/admin/events",
            icon: CalendarDays
        },
        {
            name: "Academic Updates",
            path: "/admin/academics",
            icon: GraduationCap
        }
    ];

    // ADMIN ONLY MENU
    const adminMenu = [
        {
            name: "Opportunities",
            path: "/admin/opportunities",
            icon: BriefcaseBusiness
        },
        {
            name: "Students",
            path: "/admin/students",
            icon: Users
        },
        {
            name: "Engagement Analytics",
            path: "/admin/analytics",
            icon: ChartNoAxesCombined
        }
    ];

    const profileMenu = {
        name: "My Profile",
        path: "/admin/profile",
        icon: UserRound
    };

    const menuItems = [
        ...commonMenu,
        ...(role === "ADMIN" ? adminMenu : []),
        profileMenu
    ];


    const handleLogout = async () => {

        await logout();

        navigate("/login", {
            replace: true
        });

    };


    return (

        <aside className="admin-sidebar">

            {/* BRAND */}

            <div className="admin-brand">

                <div className="admin-logo">
                    <Orbit size={25} />
                </div>

                <div>
                    <h2>CampusOrbit</h2>

                    <span>
                        {roleLabels[role] || "AUTHORITY PORTAL"}
                    </span>
                </div>

            </div>


            {/* MENU HEADING */}

            <div className="admin-menu-heading">
                {role} MENU
            </div>


            {/* NAVIGATION */}

            <nav className="admin-nav">

                {menuItems.map((item) => {

                    const Icon = item.icon;

                    return (

                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) =>
                                isActive
                                    ? "admin-nav-link active"
                                    : "admin-nav-link"
                            }
                        >

                            <Icon size={18} />

                            <span>{item.name}</span>

                        </NavLink>

                    );

                })}

            </nav>


            {/* FOOTER */}

            <div className="admin-sidebar-footer">

                <button onClick={handleLogout}>

                    <LogOut size={17} />

                    Sign Out

                </button>

                <p>CampusOrbit Administration</p>

            </div>

        </aside>

    );

}

export default AdminSidebar;