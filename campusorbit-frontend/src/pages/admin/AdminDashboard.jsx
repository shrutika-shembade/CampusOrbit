import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    Users,
    Megaphone,
    CalendarDays,
    BriefcaseBusiness,
    Eye,
    UserCheck,
    ArrowUpRight,
    Plus,
    Clock,
    Activity
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

import {
    getAnnouncements,
    getEvents,
    getOpportunities,
    getAllRegistrations,
    getAllStudents
} from "../../services/api";

import "./AdminDashboard.css";


function AdminDashboard() {

    const navigate = useNavigate();

    const { student } = useAuth();

    const role = student?.role || "ADMIN";

    const isAdmin = role === "ADMIN";


    // DATA STATES

    const [announcements, setAnnouncements] = useState([]);

    const [events, setEvents] = useState([]);

    const [opportunities, setOpportunities] = useState([]);

    const [registrations, setRegistrations] = useState([]);

    const [students, setStudents] = useState([]);


    // UI STATES

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");


    // LOAD DASHBOARD DATA

    async function loadDashboardData() {

        try {

            setLoading(true);

            setError("");


            if (isAdmin) {

                // ADMIN: LOAD ALL DATA

                const [
                    announcementResponse,
                    eventResponse,
                    opportunityResponse,
                    registrationResponse,
                    studentResponse
                ] = await Promise.all([

                    getAnnouncements(),

                    getEvents(),

                    getOpportunities(),

                    getAllRegistrations(),

                    getAllStudents()

                ]);


                setAnnouncements(announcementResponse.data || []);

                setEvents(eventResponse.data || []);

                setOpportunities(opportunityResponse.data || []);

                setRegistrations(registrationResponse.data || []);

                setStudents(studentResponse.data || []);

            } else {

                // PRINCIPAL / HOD: ONLY AUTHORIZED DATA

                const [
                    announcementResponse,
                    eventResponse
                ] = await Promise.all([

                    getAnnouncements(),

                    getEvents()

                ]);


                setAnnouncements(announcementResponse.data || []);

                setEvents(eventResponse.data || []);

                setOpportunities([]);

                setRegistrations([]);

                setStudents([]);

            }

        } catch (err) {

            console.error("Dashboard loading error:", err);

            setError(
                "Unable to load dashboard data. Please check backend."
            );

        } finally {

            setLoading(false);

        }

    }


    useEffect(() => {

        loadDashboardData();

    }, [role]);


    // DATE FORMAT

    function formatDate(date) {

        if (!date) return "Date unavailable";

        const parsedDate = new Date(date);

        if (isNaN(parsedDate.getTime())) return date;

        return parsedDate.toLocaleDateString("en-IN", {

            day: "2-digit",

            month: "short",

            year: "numeric"

        });

    }


    // CURRENT DATE

    const today = new Date();

    const formattedToday = today.toLocaleDateString("en-IN", {

        day: "2-digit",

        month: "long",

        year: "numeric"

    });

    const todayName = today.toLocaleDateString("en-IN", {

        weekday: "long"

    });


    // RECENT ACTIVITIES

    const activities = [

        ...announcements.map(item => ({

            title: item.title,

            category: "Announcement",

            date: item.date

        })),

        ...events.map(item => ({

            title: item.title,

            category: "Event",

            date: item.date

        })),

        ...opportunities.map(item => ({

            title: item.title,

            category: "Opportunity",

            date: item.deadline

        }))

    ]

        .sort((a, b) => {

            return new Date(b.date || 0) - new Date(a.date || 0);

        })

        .slice(0, 4);


    // UNIQUE REGISTERED PARTICIPANTS

    const uniqueParticipants = new Set(

        registrations

            .map(item => item.studentEmail)

            .filter(Boolean)

    ).size;


    // EVENT-WISE REGISTRATIONS

    const engagement = events.map(event => {

        const count = registrations.filter(

            registration =>

                Number(registration.eventId) === Number(event.id)

        ).length;


        return {

            name: event.title,

            count

        };

    })

        .sort((a, b) => b.count - a.count);


    const maxRegistrations = Math.max(

        ...engagement.map(item => item.count),

        1

    );


    // DASHBOARD STATISTICS

    const stats = [

        ...(isAdmin ? [

            {

                title: "Registered Students",

                value: students.length,

                detail: "Total registered students",

                icon: Users,

                color: "purple",

                path: "/admin/students"

            }

        ] : []),

        {

            title: "Announcements",

            value: announcements.length,

            detail: "Published notices",

            icon: Megaphone,

            color: "blue",

            path: "/admin/announcements"

        },

        {

            title: "Campus Events",

            value: events.length,

            detail: "Total campus events",

            icon: CalendarDays,

            color: "green",

            path: "/admin/events"

        },

        ...(isAdmin ? [

            {

                title: "Opportunities",

                value: opportunities.length,

                detail: "Published opportunities",

                icon: BriefcaseBusiness,

                color: "orange",

                path: "/admin/opportunities"

            }

        ] : [])

    ];


    // ROLE BASED GREETING

    const roleTitles = {

        ADMIN: "Administrator",

        PRINCIPAL: "Principal",

        HOD: "Head of Department"

    };

    const welcomeName =

        student?.name || roleTitles[role] || "Authority";


    const roleDescription = {

        ADMIN: "Manage your campus information and monitor student engagement.",

        PRINCIPAL: "Monitor college announcements, events and academic updates.",

        HOD: "Manage your department announcements, events and academic updates."

    };


    // QUICK ACTIONS

    const quickActions = [

        {

            title: "Create Announcement",

            icon: Plus,

            path: "/admin/announcements"

        },

        {

            title: "Add New Event",

            icon: CalendarDays,

            path: "/admin/events"

        },

        ...(isAdmin ? [

            {

                title: "Publish Opportunity",

                icon: BriefcaseBusiness,

                path: "/admin/opportunities"

            },

            {

                title: "View Students",

                icon: UserCheck,

                path: "/admin/students"

            }

        ] : [])

    ];


    return (

        <div className="admin-dashboard">


            {/* HEADER */}

            <div className="admin-welcome">

                <div>

                    <span className="admin-label">

                        {role} OVERVIEW

                    </span>


                    <h1>

                        Welcome Back, {welcomeName}! 👋

                    </h1>


                    <p>

                        {roleDescription[role]}

                    </p>

                </div>


                <div className="admin-date">

                    <CalendarDays size={20} />

                    <div>

                        <h3>{formattedToday}</h3>

                        <p>{todayName}</p>

                    </div>

                </div>

            </div>



            {/* ERROR */}

            {error && (

                <div className="auth-error">

                    {error}

                </div>

            )}



            {/* STATISTICS */}

            <div className="admin-stats-grid">

                {stats.map((item, index) => {

                    const Icon = item.icon;

                    return (

                        <div
                            className="admin-stat-card"
                            key={index}
                        >

                            <div className={`admin-stat-icon ${item.color}`}>

                                <Icon size={23} />

                            </div>


                            <div>

                                <p>{item.title}</p>

                                <h2>

                                    {loading ? "..." : item.value}

                                </h2>

                                <span>{item.detail}</span>

                            </div>


                            <ArrowUpRight

                                className="admin-stat-arrow"

                                size={18}

                                onClick={() => navigate(item.path)}

                                style={{ cursor: "pointer" }}

                            />

                        </div>

                    );

                })}

            </div>



            {/* MAIN CONTENT */}

            <div className="admin-content-grid">


                {/* RECENT ACTIVITIES */}

                <section className="admin-card">

                    <div className="admin-section-header">

                        <div>

                            <h2>Recent Activities</h2>

                            <p>Latest activities across your campus</p>

                        </div>

                        <Activity size={21} />

                    </div>


                    {loading ? (

                        <p>Loading activities...</p>

                    ) : activities.length === 0 ? (

                        <p>No activities available.</p>

                    ) : (

                        activities.map((item, index) => (

                            <div
                                className="admin-activity"
                                key={index}
                            >

                                <div className="activity-icon">

                                    <Clock size={18} />

                                </div>


                                <div className="activity-info">

                                    <h3>{item.title}</h3>

                                    <span>

                                        {item.category} · {formatDate(item.date)}

                                    </span>

                                </div>

                            </div>

                        ))

                    )}

                </section>



                {/* STUDENT ENGAGEMENT - ADMIN ONLY */}

                {isAdmin && (

                    <section className="admin-card">

                        <div className="admin-section-header">

                            <div>

                                <h2>Student Engagement</h2>

                                <p>Actual event registration statistics</p>

                            </div>

                            <Eye size={21} />

                        </div>


                        {loading ? (

                            <p>Loading engagement...</p>

                        ) : engagement.length === 0 ? (

                            <p>No events available.</p>

                        ) : (

                            engagement.slice(0, 4).map((item, index) => (

                                <div
                                    className="engagement-item"
                                    key={index}
                                >

                                    <div className="engagement-heading">

                                        <span>{item.name}</span>

                                        <strong>{item.count}</strong>

                                    </div>


                                    <div className="engagement-track">

                                        <div

                                            className="engagement-fill"

                                            style={{

                                                width: `${(item.count / maxRegistrations) * 100}%`

                                            }}

                                        />

                                    </div>

                                </div>

                            ))

                        )}


                        <p className="demo-note">

                            * Participation is calculated from actual event registrations.

                        </p>

                    </section>

                )}


            </div>



            {/* QUICK ACTIONS */}

            <section className="admin-card admin-quick-actions">

                <div className="admin-section-header">

                    <div>

                        <h2>Quick Actions</h2>

                        <p>Manage your campus updates quickly</p>

                    </div>

                </div>


                <div className="admin-action-buttons">

                    {quickActions.map((item, index) => {

                        const Icon = item.icon;

                        return (

                            <button

                                key={index}

                                onClick={() => navigate(item.path)}

                            >

                                <Icon size={18} />

                                {item.title}

                            </button>

                        );

                    })}

                </div>

            </section>


        </div>

    );

}

export default AdminDashboard;