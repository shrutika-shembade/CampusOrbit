import { useEffect, useState } from "react";

import {
  Megaphone,
  CalendarDays,
  BriefcaseBusiness,
  ClipboardList,
  ArrowUpRight,
  Clock3,
  MapPin,
  Bookmark,
  Bell,
  CalendarCheck,
  GraduationCap,
  FileText,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import {
  getAnnouncements,
  getEvents,
  getOpportunities,
  getMyRegistrations,
} from "../../services/api";

import "./StudentDashboard.css";

function StudentDashboard() {

  const navigate = useNavigate();

  const [announcements, setAnnouncements] = useState([]);
  const [events, setEvents] = useState([]);
  const [opportunities, setOpportunities] = useState([]);
  const [registrations, setRegistrations] = useState([]);

const [savedItems, setSavedItems] = useState(() => {
  try {
    return JSON.parse(
      localStorage.getItem("campusorbit_saved_items") || "[]"
    );
  } catch {
    return [];
  }
});

  const [deadlines, setDeadlines] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("campusorbit_deadlines") || "[]"
      );
    } catch {
      return [];
    }
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  async function loadDashboardData() {

    try {

      const results = await Promise.allSettled([
  getAnnouncements(),
  getEvents(),
  getOpportunities(),
  getMyRegistrations(),
]);

      if (results[0].status === "fulfilled") {
        setAnnouncements(results[0].value.data || []);
      }

      if (results[1].status === "fulfilled") {
        setEvents(results[1].value.data || []);
      }

      if (results[2].status === "fulfilled") {
        setOpportunities(results[2].value.data || []);
      }
      if (results[3].status === "fulfilled") {
  setRegistrations(results[3].value.data || []);
}

    } catch (error) {

      console.error("Dashboard loading error:", error);

    } finally {

      setLoading(false);

    }
  }

  function getDateKey(date) {

    if (!date) return "";

    return String(date).split("T")[0];

  }

  function formatDate(date) {

    if (!date) return "Date not available";

    const dateKey = getDateKey(date);

    const parsedDate = new Date(dateKey + "T00:00:00");

    if (isNaN(parsedDate.getTime())) {
      return date;
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });

  }

  const today = new Date().toLocaleDateString("en-CA");

  const upcomingEvents = events
    .filter((event) =>
      event.date && getDateKey(event.date) >= today
    )
    .sort((a, b) =>
      getDateKey(a.date).localeCompare(getDateKey(b.date))
    );

  const upcomingOpportunities = opportunities
    .filter((item) =>
      !item.deadline || getDateKey(item.deadline) >= today
    );

  const pendingDeadlines = deadlines.filter(
    (task) => !task.completed
  );

  const overdueDeadlines = pendingDeadlines.filter(
    (task) => task.date < today
  );

  const latestAnnouncements = [...announcements].slice(0, 3);

const stats = [
  {
    title: "New Announcements",
    value: announcements.length,
    subtitle: "Latest campus updates",
    icon: Megaphone,
    color: "blue",
    path: "/student/announcements",
  },
  {
    title: "Upcoming Events",
    value: upcomingEvents.length,
    subtitle: "Explore campus activities",
    icon: CalendarDays,
    color: "purple",
    path: "/student/events",
  },
  {
    title: "Opportunities",
    value: upcomingOpportunities.length,
    subtitle: "Internships and competitions",
    icon: BriefcaseBusiness,
    color: "green",
    path: "/student/opportunities",
  },
  {
    title: "Pending Deadlines",
    value: pendingDeadlines.length,
    subtitle: `${overdueDeadlines.length} overdue tasks`,
    icon: ClipboardList,
    color: "orange",
    path: "/student/deadlines",
  },
  {
    title: "Registered Events",
    value: registrations.length,
    subtitle: "Events you have joined",
    icon: CalendarCheck,
    color: "blue",
    path: "/student/events",
  },
  {
    title: "Saved Items",
    value: savedItems.length,
    subtitle: "Your bookmarked content",
    icon: Bookmark,
    color: "green",
    path: "/student/saved",
  },
];

  const todayDate = new Date();

  const greeting =
    todayDate.getHours() < 12
      ? "Good Morning"
      : todayDate.getHours() < 17
        ? "Good Afternoon"
        : "Good Evening";

  const formattedToday = todayDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });


  const todayDay = todayDate.toLocaleDateString("en-IN", {
    weekday: "long"
  });
  const recentActivities = [
  ...savedItems.map((item) => ({
    title: item.title || "Saved Item",
    type: `Saved ${item.type || "Item"}`,
    date: item.savedAt,
    icon: Bookmark,
  })),

  ...deadlines.map((item) => ({
    title: item.title || "Deadline",
    type: item.completed ? "Deadline Completed" : "Deadline Added",
    date: item.date,
    icon: item.completed ? CalendarCheck : FileText,
  })),
]
  .sort((a, b) => {
    return new Date(b.date || 0) - new Date(a.date || 0);
  })
  .slice(0, 5);

  return (

    <div className="dashboard">

      {/* Welcome Header */}

      <div className="welcome-section">

        <div className="welcome-content">

          <span className="welcome-label">
            STUDENT DASHBOARD
          </span>

          <h1>{greeting}, Shrutika! 👋</h1>

          <p>
            Welcome to CampusOrbit. Stay updated with everything
            happening around your campus.
          </p>

        </div>

        <div className="welcome-date">

          <CalendarDays size={22} />

          <div>
            <h3>{formattedToday}</h3>
            <p>{todayDay}</p>
          </div>

        </div>

      </div>

      {/* Summary Cards */}

      <div className="stats-grid">

        {stats.map((item, index) => {

          const Icon = item.icon;

          return (

            <div
              className="stat-card"
              key={index}
              onClick={() => navigate(item.path)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter") navigate(item.path);
              }}
              title={`Open ${item.title}`}
              style={{ cursor: "pointer" }}
            >

              <div className={`stat-icon ${item.color}`}>
                <Icon size={23} />
              </div>

              <div>

                <p className="stat-title">
                  {item.title}
                </p>

                <h2>{loading ? "..." : item.value}</h2>

                <span>{item.subtitle}</span>

              </div>

              <ArrowUpRight
                className="stat-arrow"
                size={18}
              />

            </div>

          );

        })}

      </div>

      {/* Main Dashboard Grid */}

      <div className="dashboard-grid">

        {/* Latest Announcements */}

        <section className="dashboard-card announcements-card">

          <div className="section-header">

            <div>
              <h2>Latest Announcements</h2>
              <p>Stay informed about campus updates</p>
            </div>

            <button
              className="view-all"
              onClick={() => navigate("/student/announcements")}
            >
              View All →
            </button>

          </div>

          <div className="announcement-list">

            {latestAnnouncements.map((item, index) => (

              <div
                className="announcement-item"
                key={item.id || index}
                onClick={() => navigate("/student/announcements")}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    navigate("/student/announcements");
                  }
                }}
                style={{ cursor: "pointer" }}
              >

                <div className="announcement-icon blue">
                  <Bell size={20} />
                </div>

                <div className="announcement-content">

                  <div className="announcement-meta">

                    <span className="category blue">
                      {item.category || "Announcement"}
                    </span>

                    <small>
                      {formatDate(
                        item.date || item.createdAt
                      )}
                    </small>

                  </div>

                  <h3>{item.title}</h3>

                  <p>{item.description}</p>

                </div>

                <ArrowUpRight
                  size={18}
                  className="item-arrow"
                />

              </div>

            ))}

            {!loading && latestAnnouncements.length === 0 && (
              <p>No announcements available.</p>
            )}

          </div>

        </section>

        {/* Upcoming Events */}

        <section className="dashboard-card events-card">

          <div className="section-header">

            <div>
              <h2>Upcoming Events</h2>
              <p>What's happening on campus?</p>
            </div>

            <button
              className="view-all"
              onClick={() => navigate("/student/events")}
            >
              View All →
            </button>

          </div>

          <div className="event-list">

            {upcomingEvents.slice(0, 3).map((event, index) => {

              const eventDate = new Date(
                getDateKey(event.date) + "T00:00:00"
              );

              return (

                <div
                  className="event-item"
                  key={event.id || index}
                  onClick={() => navigate("/student/events")}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      navigate("/student/events");
                    }
                  }}
                  style={{ cursor: "pointer" }}
                >

                  <div className="event-date">

                    <h2>
                      {eventDate.getDate()}
                    </h2>

                    <span>
                      {eventDate.toLocaleString("en-US", {
                        month: "short"
                      }).toUpperCase()}
                    </span>

                  </div>

                  <div className="event-details">

                    <span className="event-type">
                      {event.category || "Campus Event"}
                    </span>

                    <h3>{event.title}</h3>

                    <p>
                      <Clock3 size={14} />
                      {event.time || "Time to be announced"}
                    </p>

                    <p>
                      <MapPin size={14} />
                      {event.venue || "Location to be announced"}
                    </p>

                  </div>

                </div>

              );

            })}

            {!loading && upcomingEvents.length === 0 && (
              <p>No upcoming events available.</p>
            )}

          </div>

        </section>

        {/* Recommended Opportunities */}

        <section className="dashboard-card opportunities-card">

          <div className="section-header">

            <div>
              <h2>Recommended Opportunities</h2>
              <p>Explore your next opportunity</p>
            </div>

            <button
              className="view-all"
              onClick={() => navigate("/student/opportunities")}
            >
              View All →
            </button>

          </div>

          {upcomingOpportunities.slice(0, 3).map((item, index) => (

            <div
              className="opportunity-item"
              key={item.id || index}
              onClick={() => navigate("/student/opportunities")}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  navigate("/student/opportunities");
                }
              }}
              style={{ cursor: "pointer" }}
            >

              <div className="opportunity-icon">
                <GraduationCap size={23} />
              </div>

              <div className="opportunity-details">

                <span>{item.type || "Opportunity"}</span>

                <h3>{item.title}</h3>

                <p>{item.company || "Organization"}</p>

                <small>
                  Deadline: {formatDate(item.deadline)}
                </small>

              </div>

              <Bookmark
                size={19}
                className="bookmark-icon"
              />

            </div>

          ))}

          {!loading && upcomingOpportunities.length === 0 && (
            <p>No opportunities available.</p>
          )}

        </section>

        {/* Upcoming Deadlines */}

        <section className="dashboard-card deadlines-card">

          <div className="section-header">

            <div>
              <h2>Upcoming Deadlines</h2>
              <p>Keep track of important tasks</p>
            </div>

            <button
              className="view-all"
              onClick={() => navigate("/student/deadlines")}
            >
              View All →
            </button>

          </div>

          {pendingDeadlines.slice(0, 3).map((item, index) => (

            <div
              className="deadline-item"
              key={item.id || index}
              onClick={() => navigate("/student/deadlines")}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  navigate("/student/deadlines");
                }
              }}
              style={{ cursor: "pointer" }}
            >

              <div className="deadline-icon">
                <FileText size={21} />
              </div>

              <div className="deadline-details">

                <h3>{item.title}</h3>

                <p>{formatDate(item.date)}</p>

                <span>
                  {item.date < today
                    ? "Overdue"
                    : "Pending"}
                </span>

              </div>

              <CalendarCheck
                size={19}
                className="deadline-check"
              />

            </div>

          ))}

          {!loading && pendingDeadlines.length === 0 && (
            <p>No pending deadlines. Great work!</p>
          )}

        </section>

      </div>
            {/* Recent Activity */}

      <section className="dashboard-card recent-activity-card">

        <div className="section-header">
          <div>
            <h2>Recent Activity</h2>
            <p>Your latest campus activities</p>
          </div>
          <Clock3 size={22} />
        </div>

        <div className="recent-activity-list">

          {recentActivities.map((activity, index) => {
            const Icon = activity.icon;

            return (
              <div className="recent-activity-item" key={index}>
                <div className="recent-activity-icon">
                  <Icon size={20} />
                </div>

                <div className="recent-activity-details">
                  <h3>{activity.title}</h3>
                  <p>{activity.type}</p>
                </div>

                <small>
                  {activity.date
                    ? formatDate(activity.date)
                    : "Recently"}
                </small>
              </div>
            );
          })}

          {recentActivities.length === 0 && (
            <p>No recent activity yet. Start exploring CampusOrbit!</p>
          )}

        </div>

      </section>


      {/* Quick Actions */}

      <section className="quick-actions">

        <h2>Quick Actions</h2>

        <p>
          Access your important campus activities quickly.
        </p>

        <div className="quick-action-buttons">

          <button onClick={() => navigate("/student/calendar")}>
            <CalendarDays size={18} />
            My Calendar
          </button>

          <button onClick={() => navigate("/student/saved")}>
            <Bookmark size={18} />
            Saved Items
          </button>

          <button onClick={() => navigate("/student/deadlines")}>
            <ClipboardList size={18} />
            My Deadlines
          </button>

          <button onClick={() => navigate("/student/opportunities")}>
            <BriefcaseBusiness size={18} />
            Explore Opportunities
          </button>

        </div>

      </section>

    </div>

  );
}
export default StudentDashboard;
