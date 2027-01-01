import { useEffect, useState } from "react";

import {
  Search, CalendarDays, Clock, MapPin, Bookmark,
  Megaphone, BriefcaseBusiness, GraduationCap,
  FileText, Plus, Trash2, CheckCircle, UserRound,
  Bell
} from "lucide-react";

import {
  getStudentAnnouncements,
  getStudentEvents,
  getStudentOpportunities,
  registerForEvent,
  getMyRegistrations,
  updateStudentProfile
} from "../../services/api";

import { useAuth } from "../../context/AuthContext";

import "./StudentPages.css";

// ========================================
// SHARED DATA FUNCTION
// ========================================

function getStoredData(key, fallback) {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  } catch {
    return fallback;
  }
}
// ========================================
// SAVED ITEMS STORAGE
// ========================================

const SAVED_ITEMS_KEY = "campusorbit_saved_items";

function getSavedItems() {
  return getStoredData(SAVED_ITEMS_KEY, []);
}

function saveItemsToStorage(items) {
  localStorage.setItem(
    SAVED_ITEMS_KEY,
    JSON.stringify(items)
  );
}

function toggleSavedItem(item, type) {
  const savedItems = getSavedItems();

  const itemExists = savedItems.some(
    (saved) =>
      saved.id === item.id &&
      saved.type === type
  );

  let updatedItems;

  if (itemExists) {
    updatedItems = savedItems.filter(
      (saved) =>
        !(saved.id === item.id && saved.type === type)
    );
  } else {
    updatedItems = [
      ...savedItems,
      {
        ...item,
        type,
        savedAt: new Date().toISOString()
      }
    ];
  }

  saveItemsToStorage(updatedItems);

  return updatedItems;
}
// ========================================
// DATE FORMAT
// ========================================

function formatDate(date) {
  if (!date) return "";

  const parsedDate = new Date(date + "T00:00:00");

  if (Number.isNaN(parsedDate.getTime())) return date;

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

// ========================================
// COMMON COMPONENTS
// ========================================

function PageHeader({ title, subtitle }) {
  return (
    <div className="portal-header">
      <div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
    </div>
  );
}

function SearchBox({
  value,
  onChange,
  placeholder = "Search..."
}) {
  return (
    <div className="portal-search">
      <Search size={18} />

      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
    </div>
  );
}

// ========================================
// CAMPUS TIMELINE
// ========================================

function CampusTimeline() {
  const [announcements, setAnnouncements] = useState([]);
  const [events, setEvents] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadTimeline();
  }, []);

  async function loadTimeline() {
    try {
      setLoading(true);
      setError("");

      const [
    announcementResponse,
    eventResponse
] = await Promise.all([
    getStudentAnnouncements(),
    getStudentEvents()
]);

      setAnnouncements(announcementResponse.data);

      const formattedEvents = eventResponse.data.map((event) => ({
        ...event,
        location: event.venue
      }));

      setEvents(formattedEvents);

    } catch (err) {
      console.error("Timeline loading error:", err);

      setError(
        "Could not load campus timeline. Please check whether backend is running."
      );

    } finally {
      setLoading(false);
    }
  }

  const timelineItems = [
    ...announcements.map((item) => ({
      ...item,
      itemType: "Announcement"
    })),

    ...events.map((item) => ({
      ...item,
      itemType: "Event"
    }))

  ].sort((a, b) => new Date(b.date) - new Date(a.date));

  return (
    <div className="portal-page">

      <PageHeader
        title="Campus Timeline"
        subtitle="Your personalized campus updates in one place."
      />

      {loading && (
        <p>Loading campus timeline...</p>
      )}

      {error && (
        <div>
          <p role="alert">{error}</p>

          <button
            className="portal-button"
            onClick={loadTimeline}
          >
            Try Again
          </button>
        </div>
      )}

      {!loading && !error && (

        <div className="timeline">

          {timelineItems.map((item) => (

            <div
              className="timeline-item"
              key={`${item.itemType}-${item.id}`}
            >

              <div className="timeline-dot">
                <Bell size={17} />
              </div>

              <div className="portal-card">

                <span className="portal-tag">
                  {item.category || item.itemType}
                </span>

                <h3>{item.title}</h3>

                <p>
                  {item.description ||
                    `${item.date} · ${item.location || item.venue || ""}`}
                </p>

                <small>
                  {formatDate(item.date)}
                </small>

              </div>

            </div>

          ))}

          {timelineItems.length === 0 && (
            <p>No campus updates available.</p>
          )}

        </div>

      )}

    </div>
  );
}

// ========================================
// ANNOUNCEMENTS
// ========================================

function Announcements() {
  const [search, setSearch] = useState("");
  const [savedItems, setSavedItems] = useState(() => getSavedItems());
  const [announcements, setAnnouncements] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadAnnouncements();
  }, []);

  async function loadAnnouncements() {
    try {
      setLoading(true);
      setError("");

    const response = await getStudentAnnouncements();
      setAnnouncements(response.data);

    } catch (err) {
      console.error("Announcement loading error:", err);
      setError("Could not load announcements. Please check whether the backend is running.");

    } finally {
      setLoading(false);
    }
  }

  function handleSave(item) {
    const updatedItems = toggleSavedItem(item, "Announcement");
    setSavedItems(updatedItems);
  }

  const filtered = announcements.filter((item) =>
    (item.title || "").toLowerCase().includes(search.toLowerCase()) ||
    (item.category || "").toLowerCase().includes(search.toLowerCase()) ||
    (item.description || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="portal-page">

      <PageHeader
        title="Announcements"
        subtitle="All important notices and updates from your college."
      />

      <SearchBox
        value={search}
        onChange={setSearch}
        placeholder="Search announcements..."
      />

      {loading && <p>Loading announcements...</p>}

      {error && (
        <div>
          <p role="alert">{error}</p>
          <button className="portal-button" onClick={loadAnnouncements}>
            Try Again
          </button>
        </div>
      )}

      {!loading && !error && (
        <div className="portal-list">

          {filtered.map((item) => {
            const isSaved = savedItems.some(
              (saved) =>
                saved.id === item.id &&
                saved.type === "Announcement"
            );

            return (
              <div className="portal-card" key={item.id}>

                <span className="portal-tag">
                  {item.category}
                </span>

                <h3>{item.title}</h3>

                <p>{item.description}</p>

                <small>{formatDate(item.date)}</small>

                <br />
                <br />

                <button
                  className="portal-button secondary"
                  onClick={() => handleSave(item)}
                >
                  <Bookmark size={15} />
                  {isSaved ? "Remove Saved" : "Save Announcement"}
                </button>

              </div>
            );
          })}

          {filtered.length === 0 && (
            <p>No announcements found.</p>
          )}

        </div>
      )}

    </div>
  );
}

// ========================================
// EVENTS WITH DATABASE REGISTRATION
// ========================================

function Events() {
  const [registered, setRegistered] = useState([]);
  const [events, setEvents] = useState([]);
  const [savedItems, setSavedItems] = useState(() => getSavedItems());

  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    loadEvents();
  }, []);

  async function loadEvents() {
    try {
      setLoading(true);
      setError("");

      const [
    eventResponse,
    registrationResponse
] = await Promise.all([
    getStudentEvents(),
    getMyRegistrations()
]);

      const formattedEvents = eventResponse.data.map((event) => ({
        ...event,
        location: event.venue
      }));

      setEvents(formattedEvents);

      const studentRegistrations = registrationResponse.data
        .map((registration) => registration.eventId);

      setRegistered(studentRegistrations);

    } catch (err) {
      console.error("Events loading error:", err);

      setError(
        "Could not load events or registrations. Please check whether backend is running."
      );

    } finally {
      setLoading(false);
    }
  }

  function handleSave(event) {
    const updatedItems = toggleSavedItem(event, "Event");
    setSavedItems(updatedItems);
  }

  async function handleRegistration(event) {
    if (registered.includes(event.id)) {
      setMessage("You are already registered for this event.");
      return;
    }

    try {
      setMessage("");

      setRegistering((previous) => [
        ...previous,
        event.id
      ]);

      const registrationData = {
        eventId: event.id,
        eventTitle: event.title
      };

      await registerForEvent(registrationData);

      setRegistered((previous) => [
        ...previous,
        event.id
      ]);

      setMessage(
        `Successfully registered for ${event.title}!`
      );

    } catch (err) {
      console.error("Registration error:", err);

      if (err.response?.status === 409) {
        setRegistered((previous) => [
          ...previous,
          event.id
        ]);

        setMessage(
          "You have already registered for this event."
        );

      } else {
        setMessage(
          "Registration failed. Please try again."
        );
      }

    } finally {
      setRegistering((previous) =>
        previous.filter((id) => id !== event.id)
      );
    }
  }

  return (
    <div className="portal-page">

      <PageHeader
        title="Events & Activities"
        subtitle="Discover workshops, technical events and campus activities."
      />

      {loading && <p>Loading events...</p>}

      {error && (
        <div>
          <p role="alert">{error}</p>

          <button
            className="portal-button"
            onClick={loadEvents}
          >
            Try Again
          </button>
        </div>
      )}

      {message && (
        <div
          className="portal-card"
          role="status"
          style={{ marginBottom: "16px" }}
        >
          {message}
        </div>
      )}

      {!loading && !error && (

        <div className="portal-grid">

          {events.map((event) => {

            const isSaved = savedItems.some(
              (saved) =>
                saved.id === event.id &&
                saved.type === "Event"
            );

            return (
              <div
                className="portal-card"
                key={event.id}
              >

                <span className="portal-tag">
                  {event.category}
                </span>

                <h3>{event.title}</h3>

                <p>
                  <CalendarDays size={15} />
                  {formatDate(event.date)}
                </p>

                <p>
                  <Clock size={15} />
                  {event.time || "Time to be announced"}
                </p>

                <p>
                  <MapPin size={15} />
                  {event.location || "Location to be announced"}
                </p>

                <p>{event.description}</p>

                <div className="opportunity-actions">

                  <button
                    className="portal-button secondary"
                    onClick={() => handleSave(event)}
                  >
                    <Bookmark size={15} />
                    {isSaved ? "Remove Saved" : "Save Event"}
                  </button>

                  <button
                    className="portal-button"
                    disabled={
                      registered.includes(event.id) ||
                      registering.includes(event.id)
                    }
                    onClick={() => handleRegistration(event)}
                  >
                    {registering.includes(event.id)
                      ? "Registering..."
                      : registered.includes(event.id)
                      ? "Registered ✓"
                      : "Register Now"}
                  </button>

                </div>

              </div>
            );
          })}

          {events.length === 0 && (
            <p>No upcoming events available.</p>
          )}

        </div>
      )}

    </div>
  );
}

// ========================================
// OPPORTUNITIES
// ========================================

function Opportunities() {
  const [search, setSearch] = useState("");

  const [savedItems, setSavedItems] = useState(() => getSavedItems());

  const [opportunities, setOpportunities] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadOpportunities();
  }, []);

  async function loadOpportunities() {
    try {
      setLoading(true);
      setError("");

      const response = await getStudentOpportunities();

      const formattedOpportunities = response.data.map((item) => ({
        ...item,
        category: item.type,
        date: item.deadline
      }));

      setOpportunities(formattedOpportunities);

    } catch (err) {
      console.error("Opportunities loading error:", err);

      setError("Could not load opportunities. Please check whether the backend is running.");

    } finally {
      setLoading(false);
    }
  }

  function handleSave(item) {
    const updatedItems = toggleSavedItem(item, "Opportunity");
    setSavedItems(updatedItems);
  }

  const filtered = opportunities.filter((item) =>
    (item.title || "").toLowerCase().includes(search.toLowerCase()) ||
    (item.category || "").toLowerCase().includes(search.toLowerCase()) ||
    (item.company || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="portal-page">

      <PageHeader
        title="Opportunities"
        subtitle="Explore internships, competitions and career opportunities."
      />

      <SearchBox
        value={search}
        onChange={setSearch}
        placeholder="Search opportunities..."
      />

      {loading && <p>Loading opportunities...</p>}

      {error && (
        <div>
          <p role="alert">{error}</p>
          <button className="portal-button" onClick={loadOpportunities}>
            Try Again
          </button>
        </div>
      )}

      {!loading && !error && (
        <div className="portal-grid">

          {filtered.map((item) => {

            const isSaved = savedItems.some(
              (saved) =>
                saved.id === item.id &&
                saved.type === "Opportunity"
            );

            return (
              <div className="portal-card" key={item.id}>

                <span className="portal-tag">
                  {item.category}
                </span>

                <h3>{item.title}</h3>

                <p>
                  <BriefcaseBusiness size={15} />
                  {item.company || "Organization details unavailable"}
                </p>

                <p>
                  <Clock size={15} />
                  Deadline: {formatDate(item.date)}
                </p>

                {item.eligibility && (
                  <p>
                    <GraduationCap size={15} />
                    Eligibility: {item.eligibility}
                  </p>
                )}

                <p>{item.description}</p>

                <div className="opportunity-actions">

                  <button
                    className="portal-button secondary"
                    onClick={() => handleSave(item)}
                  >
                    <Bookmark size={15} />
                    {isSaved ? "Remove Saved" : "Save Opportunity"}
                  </button>

                  {item.applicationLink && (
                    <a
                      href={item.applicationLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="portal-button"
                    >
                      Apply Now
                    </a>
                  )}

                </div>

              </div>
            );
          })}

          {filtered.length === 0 && (
            <p>No opportunities found.</p>
          )}

        </div>
      )}

    </div>
  );
}

// ========================================
// ACADEMICS
// ========================================

// ========================================
// ACADEMICS
// ========================================

function Academics() {
    const [announcements, setAnnouncements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        loadAcademicUpdates();
    }, []);

    async function loadAcademicUpdates() {
        try {
            setLoading(true);
            setError("");

            const response = await getStudentAnnouncements();
setAnnouncements(response.data);

        } catch (err) {
            console.error("Academic updates loading error:", err);

            setError(
                "Could not load academic updates. Please check whether the backend is running."
            );

        } finally {
            setLoading(false);
        }
    }

    const academicItems = announcements.filter(
        (item) =>
            (item.category || "").toLowerCase() === "academic"
    );

    return (
        <div className="portal-page">

            <PageHeader
                title="Academic Updates"
                subtitle="Examination schedules, assignments and academic notices."
            />

            {loading && <p>Loading academic updates...</p>}

            {error && (
                <div>
                    <p role="alert">{error}</p>

                    <button
                        className="portal-button"
                        onClick={loadAcademicUpdates}
                    >
                        Try Again
                    </button>
                </div>
            )}

            {!loading && !error && (
                <>
                    {academicItems.map((item) => (
                        <div
                            className="portal-card academic-item"
                            key={item.id}
                        >
                            <div className="portal-icon">
                                <GraduationCap />
                            </div>

                            <div>
                                <h3>{item.title}</h3>
                                <p>{item.description}</p>

                                <small>
                                    {formatDate(item.date)}
                                </small>
                            </div>
                        </div>
                    ))}

                    {academicItems.length === 0 && (
                        <p>No academic updates available.</p>
                    )}
                </>
            )}

        </div>
    );
}
// ========================================
// CALENDAR
// ========================================

function CalendarPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const [deadlines, setDeadlines] = useState(() =>
    getStoredData("campusorbit_deadlines", [])
  );

  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);

  useEffect(() => {
    loadCalendarEvents();
  }, []);

  async function loadCalendarEvents() {
    try {
      const response = await getStudentEvents();
      setEvents(response.data);
    } catch (error) {
      console.error("Calendar events loading error:", error);
    } finally {
      setLoading(false);
    }
  }

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const firstDay = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();

  const monthName = currentMonth.toLocaleString("en-US", {
    month: "long"
  });

  const calendarDays = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: totalDays }, (_, i) => i + 1)
  ];

  const today = [
    new Date().getFullYear(),
    String(new Date().getMonth() + 1).padStart(2, "0"),
    String(new Date().getDate()).padStart(2, "0")
  ].join("-");

  function changeMonth(direction) {
    setCurrentMonth(
      new Date(year, month + direction, 1)
    );

    setSelectedDate(null);
  }

  function getEventDate(eventDate) {
    if (!eventDate) return "";

    return String(eventDate).split("T")[0];
  }

  function getFormattedDate(day) {
    return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  }

  const selectedDateEvents = selectedDate
    ? events.filter(
        (event) => getEventDate(event.date) === selectedDate
      )
    : [];

  const selectedDateDeadlines = selectedDate
    ? deadlines.filter(
        (task) => getEventDate(task.date) === selectedDate
      )
    : [];

  const upcomingEvents = [...events]
    .filter((event) => event.date)
    .sort((a, b) =>
      getEventDate(a.date).localeCompare(getEventDate(b.date))
    );

  const upcomingDeadlines = [...deadlines]
    .sort((a, b) =>
      getEventDate(a.date).localeCompare(getEventDate(b.date))
    );

  return (
    <div className="portal-page">

      <PageHeader
        title="My Calendar"
        subtitle="Keep track of your campus activities and important dates."
      />

      <div className="portal-card">

        <div className="calendar-heading">

          <button
            className="portal-button secondary"
            onClick={() => changeMonth(-1)}
          >
            Previous
          </button>

          <h2>{monthName} {year}</h2>

          <button
            className="portal-button secondary"
            onClick={() => changeMonth(1)}
          >
            Next
          </button>

        </div>

        {loading && <p>Loading calendar events...</p>}

        {!loading && (

          <div className="calendar-grid">

            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
              (day) => (
                <div
                  className="calendar-day-name"
                  key={day}
                >
                  {day}
                </div>
              )
            )}

            {calendarDays.map((day, index) => {

              if (day === null) {
                return <div key={`empty-${index}`} />;
              }

              const dateString = getFormattedDate(day);

              const hasEvent = events.some(
                (event) =>
                  getEventDate(event.date) === dateString
              );

              const hasPendingDeadline = deadlines.some(
                (task) =>
                  getEventDate(task.date) === dateString &&
                  !task.completed
              );

              const hasCompletedDeadline = deadlines.some(
                (task) =>
                  getEventDate(task.date) === dateString &&
                  task.completed
              );

              const isSelected = selectedDate === dateString;

              const isToday = today === dateString;

              return (
                <div
                  className={`calendar-date
                    ${hasEvent ? "has-event" : ""}
                    ${hasPendingDeadline ? "has-deadline" : ""}
                    ${hasCompletedDeadline ? "has-completed" : ""}
                    ${isSelected ? "selected-date" : ""}
                    ${isToday ? "today-date" : ""}
                  `}
                  key={dateString}
                  onClick={() => setSelectedDate(dateString)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedDate(dateString);
                    }
                  }}
                >
                  {day}
                </div>
              );

            })}

          </div>

        )}

        <div className="calendar-note">

          <p>🔵 Campus Event</p>
          <p>🟠 Pending Deadline</p>
          <p>🟢 Completed Deadline</p>

        </div>

      </div>

      {selectedDate && (

        <div className="portal-list">

          <h3>
            Activities on {formatDate(selectedDate)}
          </h3>

          <h3>Campus Events</h3>

          {selectedDateEvents.length > 0 ? (

            selectedDateEvents.map((event) => (

              <div className="portal-card" key={event.id}>

                <h3>{event.title}</h3>

                <p>
                  <Clock size={15} />
                  {event.time || "Time to be announced"}
                </p>

                <p>
                  <MapPin size={15} />
                  {event.venue || "Location to be announced"}
                </p>

                <p>{event.description}</p>

              </div>

            ))

          ) : (

            <p>No campus events on this date.</p>

          )}

          <h3>My Deadlines</h3>

          {selectedDateDeadlines.length > 0 ? (

            selectedDateDeadlines.map((task) => (

              <div className="portal-card" key={task.id}>

                <h3>{task.title}</h3>

                <p>
                  Due Date: {formatDate(task.date)}
                </p>

                <span className="portal-tag">
                  {task.completed
                    ? "Completed"
                    : task.date < today
                      ? "Overdue"
                      : "Pending"}
                </span>

              </div>

            ))

          ) : (

            <p>No deadlines on this date.</p>

          )}

        </div>

      )}

      <div className="portal-list">

        <h3>Upcoming Campus Events</h3>

        {upcomingEvents.map((event) => (

          <div
            className="portal-card"
            key={event.id}
          >

            <h3>{event.title}</h3>

            <p>
              <CalendarDays size={15} />
              {formatDate(event.date)}
            </p>

            <p>
              <Clock size={15} />
              {event.time || "Time to be announced"}
            </p>

            <p>
              <MapPin size={15} />
              {event.venue || "Location to be announced"}
            </p>

          </div>

        ))}

        {!loading && upcomingEvents.length === 0 && (
          <p>No upcoming campus events available.</p>
        )}

      </div>

      <div className="portal-list">

        <h3>My Deadlines</h3>

        {upcomingDeadlines.map((task) => (

          <div
            className="portal-card"
            key={task.id}
          >

            <h3>{task.title}</h3>

            <p>
              <CalendarDays size={15} />
              {formatDate(task.date)}
            </p>

            <span className="portal-tag">
              {task.completed
                ? "Completed"
                : task.date < today
                  ? "Overdue"
                  : "Pending"}
            </span>

          </div>

        ))}

        {upcomingDeadlines.length === 0 && (
          <p>No personal deadlines added yet.</p>
        )}

      </div>

    </div>
  );
}

// ========================================
// DEADLINES
// ========================================

function DeadlinesPage() {
  const [tasks, setTasks] = useState(() =>
  getStoredData("campusorbit_deadlines", [
    {
      id: 1,
      title: "Mini Project Submission",
      date: "2026-12-22",
      completed: false
    },
    {
      id: 2,
      title: "Workshop Registration",
      date: "2026-12-24",
      completed: false
    }
  ])
);

const [title, setTitle] = useState("");
const [date, setDate] = useState("");

function saveTasks(updatedTasks) {
  setTasks(updatedTasks);

  localStorage.setItem(
    "campusorbit_deadlines",
    JSON.stringify(updatedTasks)
  );
}

function addTask(e) {
  e.preventDefault();

  if (!title.trim() || !date) return;

  const updatedTasks = [
    ...tasks,
    {
      id: Date.now(),
      title: title.trim(),
      date,
      completed: false
    }
  ];

  saveTasks(updatedTasks);

  setTitle("");
  setDate("");
}

function deleteTask(id) {
  const updatedTasks = tasks.filter(
    (task) => task.id !== id
  );

  saveTasks(updatedTasks);
}

function toggleComplete(id) {
  const updatedTasks = tasks.map((task) =>
    task.id === id
      ? { ...task, completed: !task.completed }
      : task
  );

  saveTasks(updatedTasks);
}

const today = new Date().toLocaleDateString("en-CA");

const pendingTasks = tasks.filter(
  (task) => !task.completed && task.date >= today
);

const overdueTasks = tasks.filter(
  (task) => !task.completed && task.date < today
);

const completedTasks = tasks.filter(
  (task) => task.completed
);

const sortedTasks = [...tasks].sort((a, b) =>
  a.date.localeCompare(b.date)
);

return (
  <div className="portal-page">

    <PageHeader
      title="My Deadlines"
      subtitle="Manage your assignments, submissions and important tasks."
    />

    <div className="portal-grid">

      <div className="portal-card">
        <h3>Total Deadlines</h3>
        <h2>{tasks.length}</h2>
      </div>

      <div className="portal-card">
        <h3>Pending</h3>
        <h2>{pendingTasks.length}</h2>
      </div>

      <div className="portal-card">
        <h3>Overdue</h3>
        <h2>{overdueTasks.length}</h2>
      </div>

      <div className="portal-card">
        <h3>Completed</h3>
        <h2>{completedTasks.length}</h2>
      </div>

    </div>

    <form
      className="deadline-form"
      onSubmit={addTask}
    >

      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Enter task name"
        required
      />

      <input
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
        min={today}
        required
      />

      <button className="portal-button" type="submit">
        <Plus size={16} />
        Add Deadline
      </button>

    </form>

    <div className="portal-list">

      <h3>All My Deadlines</h3>

      {sortedTasks.map((task) => {

        const isOverdue =
          !task.completed && task.date < today;

        return (
          <div
            className="portal-card deadline-row"
            key={task.id}
          >

            <div className="portal-icon">
              <FileText />
            </div>

            <div>

              <h3
                style={{
                  textDecoration: task.completed
                    ? "line-through"
                    : "none"
                }}
              >
                {task.title}
              </h3>

              <p>
                Due Date: {formatDate(task.date)}
              </p>

              <span className="portal-tag">
                {task.completed
                  ? "Completed"
                  : isOverdue
                    ? "Overdue"
                    : "Pending"}
              </span>

            </div>

            <div className="opportunity-actions">

              <button
                type="button"
                className="portal-button secondary"
                onClick={() => toggleComplete(task.id)}
              >
                {task.completed
                  ? "Mark Pending"
                  : "Mark Completed"}
              </button>

              <button
                type="button"
                className="delete-button"
                onClick={() => deleteTask(task.id)}
                title="Delete deadline"
              >
                <Trash2 size={18} />
              </button>

            </div>

          </div>
        );
      })}

      {tasks.length === 0 && (
        <p>No deadlines added yet.</p>
      )}

    </div>

  </div>
);
}

// ========================================
// SAVED ITEMS
// ========================================
function SavedItems() {
  const [savedItems, setSavedItems] = useState(() => getSavedItems());

  function handleRemove(item) {
    const updatedItems = toggleSavedItem(item, item.type);
    setSavedItems(updatedItems);
  }

  return (
    <div className="portal-page">

      <PageHeader
        title="Saved Items"
        subtitle="Your bookmarked campus updates and opportunities."
      />

      {savedItems.length === 0 ? (

        <div className="portal-card empty-state">
          <Bookmark size={38} />

          <h3>No saved items yet.</h3>

          <p>
            Save announcements, events or opportunities to find them quickly later.
          </p>
        </div>

      ) : (

        <div className="portal-grid">

          {savedItems.map((item, index) => (

            <div
              className="portal-card"
              key={`${item.type}-${item.id}-${index}`}
            >

              <span className="portal-tag">
                {item.type}
              </span>

              <h3>{item.title}</h3>

              <p>{item.description}</p>

              {item.date && (
                <small>{formatDate(item.date)}</small>
              )}

              <br />
              <br />

              <button
                className="portal-button secondary"
                onClick={() => handleRemove(item)}
              >
                <Trash2 size={15} />
                Remove Saved Item
              </button>

            </div>

          ))}

        </div>

      )}

    </div>
  );
}
// ========================================
// PROFILE
// ========================================

function ProfilePage() {
    const { student, setStudent } = useAuth();

    const [editing, setEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [profile, setProfile] = useState({
        name: "",
        email: "",
        program: "",
        department: "",
        year: "",
        roll: ""
    });

    // Load authenticated student details
    useEffect(() => {
        if (student) {
            setProfile({
                name: student.name || "",
                email: student.email || "",
                program: student.program || "",
                department: student.department || "",
                year: student.year || "",
                roll: student.roll || ""
            });
        }
    }, [student]);

    // Handle input changes
    function updateField(e) {
        const { name, value } = e.target;

        setProfile(prev => ({
            ...prev,
            [name]: value
        }));
    }

    // Save profile
    async function handleSave() {
        setError("");
        setSuccess("");

        try {
            setSaving(true);

            const response = await updateStudentProfile({
                name: profile.name,
                department: profile.department,
                year: profile.year,
                roll: profile.roll
            });

            setStudent(response.data);

            setProfile({
                name: response.data.name || "",
                email: response.data.email || "",
                program: response.data.program || "",
                department: response.data.department || "",
                year: response.data.year || "",
                roll: response.data.roll || ""
            });

            setEditing(false);
            setSuccess("Profile updated successfully!");

        } catch (err) {
            console.error("Profile update error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to update profile. Please try again."
            );

        } finally {
            setSaving(false);
        }
    }

    // Cancel editing
    function handleCancel() {
        setProfile({
            name: student?.name || "",
            email: student?.email || "",
            program: student?.program || "",
            department: student?.department || "",
            year: student?.year || "",
            roll: student?.roll || ""
        });

        setEditing(false);
        setError("");
        setSuccess("");
    }

    if (!student) {
        return <p>Loading student profile...</p>;
    }

    return (
        <div className="portal-page">

            <PageHeader
                title="My Profile"
                subtitle="View and manage your student information."
            />

            <div className="portal-card profile-card">

                <div className="profile-avatar">
                    <UserRound size={40} />
                </div>

                <h2>{profile.name}</h2>

                <p>
                    Student · {profile.department}
                </p>

                {error && (
                    <p style={{ color: "red" }}>{error}</p>
                )}

                {success && (
                    <p style={{ color: "green" }}>{success}</p>
                )}

                <div className="profile-fields">

                    {/* Full Name */}
                    <label>
                        Full Name

                        <input
                            name="name"
                            value={profile.name}
                            onChange={updateField}
                            disabled={!editing}
                        />
                    </label>

                    {/* Email */}
                    <label>
                        Email Address

                        <input
                            name="email"
                            value={profile.email}
                            disabled
                        />
                    </label>

                    {/* Student ID */}
                    <label>
                        Student ID

                        <input
                            value={student.id || ""}
                            disabled
                        />
                    </label>

                    {/* Program */}
                    <label>
                        Program

                        <input
                            value={profile.program}
                            disabled
                        />
                    </label>

                    {/* Department */}
                    <label>
                        Department

                        <input
                            name="department"
                            value={profile.department}
                            onChange={updateField}
                            disabled={!editing}
                        />
                    </label>

                    {/* Academic Year */}
                    <label>
                        Academic Year

                        <input
                            name="year"
                            value={profile.year}
                            onChange={updateField}
                            disabled={!editing}
                        />
                    </label>

                    {/* Roll Number */}
                    <label>
                        Roll Number

                        <input
                            name="roll"
                            value={profile.roll}
                            onChange={updateField}
                            disabled={!editing}
                        />
                    </label>

                </div>

                {!editing ? (

                    <button
                        className="portal-button"
                        onClick={() => {
                            setEditing(true);
                            setSuccess("");
                            setError("");
                        }}
                    >
                        Edit Profile
                    </button>

                ) : (

                    <div style={{
                        display: "flex",
                        gap: "12px",
                        flexWrap: "wrap"
                    }}>

                        <button
                            className="portal-button"
                            onClick={handleSave}
                            disabled={saving}
                        >
                            {saving ? "Saving..." : "Save Changes"}
                        </button>

                        <button
                            className="portal-button secondary"
                            onClick={handleCancel}
                            disabled={saving}
                        >
                            Cancel
                        </button>

                    </div>

                )}

            </div>

        </div>
    );

}
export {
    CampusTimeline,
    Announcements,
    Events,
    Opportunities,
    Academics,
    CalendarPage,
    DeadlinesPage,
    SavedItems,
    ProfilePage
};