import { NavLink } from "react-router-dom";

import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import {
  LayoutDashboard,
  Radio,
  Megaphone,
  CalendarDays,
  BriefcaseBusiness,
  GraduationCap,
  CalendarCheck,
  ClipboardList,
  Bookmark,
  UserRound,
  LogOut,
} from "lucide-react";

import "./Sidebar.css";

function Sidebar() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const mainMenu = [
    {
      name: "Dashboard",
      path: "/student/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "Campus Timeline",
      path: "/student/timeline",
      icon: Radio,
    },
    {
      name: "Announcements",
      path: "/student/announcements",
      icon: Megaphone,
    },
    {
      name: "Events & Activities",
      path: "/student/events",
      icon: CalendarDays,
    },
    {
      name: "Opportunities",
      path: "/student/opportunities",
      icon: BriefcaseBusiness,
    },
    {
      name: "Academic Updates",
      path: "/student/academics",
      icon: GraduationCap,
    },
  ];

  const mySpace = [
    {
      name: "My Calendar",
      path: "/student/calendar",
      icon: CalendarCheck,
    },
    {
      name: "My Deadlines",
      path: "/student/deadlines",
      icon: ClipboardList,
    },
    {
      name: "Saved Items",
      path: "/student/saved",
      icon: Bookmark,
    },
  ];

  return (
    <aside className="sidebar">

      {/* Logo */}
      <div className="sidebar-logo">
        <div className="logo-icon">C</div>

        <div>
          <h2>CampusOrbit</h2>
          <p>YOUR CAMPUS WORLD</p>
        </div>
      </div>

      {/* Main Menu */}
      <div className="sidebar-section">
        <p className="section-title">MAIN MENU</p>

        {mainMenu.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                isActive ? "sidebar-link active" : "sidebar-link"
              }
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </div>

      {/* My Space */}
      <div className="sidebar-section">
        <p className="section-title">MY SPACE</p>

        {mySpace.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                isActive ? "sidebar-link active" : "sidebar-link"
              }
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </div>

      {/* Account */}
      <div className="sidebar-account">
        <p className="section-title">ACCOUNT</p>

        <NavLink to="/student/profile" className="sidebar-link">
          <UserRound size={19} />
          <span>My Profile</span>
        </NavLink>

        <button
    className="sidebar-link logout-button"
    onClick={async () => {
        await logout();
        navigate("/login", { replace: true });
    }}
>
    <LogOut size={19} />
    <span>Logout</span>
</button>
      </div>

      {/* Footer */}
      <div className="sidebar-footer">
        <p>Your Campus.</p>
        <span>One Connected World.</span>
      </div>

    </aside>
  );
}

export default Sidebar;