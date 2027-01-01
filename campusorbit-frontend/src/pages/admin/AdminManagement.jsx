import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";

import {
  Search,
  Plus,
  Trash2,
  X,
  Megaphone,
  CalendarDays,
  BriefcaseBusiness,
  Save,
  Users,
  GraduationCap,

} from "lucide-react";

import {
  getAnnouncements,
  createAnnouncement,
  deleteAnnouncement,
  getEvents,
  createEvent,
  deleteEvent,
  getOpportunities,
  createOpportunity,
  deleteOpportunity,
  getAllRegistrations,
  deleteRegistration,
  getAllStudents
} from "../../services/api";

import "./AdminManagement.css";

// ========================================
// MANAGEMENT CONFIGURATIONS
// ========================================

const configurations = {

  announcements: {
  title: "Announcement Management",
  subtitle: "Create and manage important campus announcements.",
  button: "Create Announcement",
  icon: Megaphone,

  fields: [
    {
      name: "title",
      label: "Announcement Title",
      type: "text",
      required: true
    },
    {
      name: "category",
      label: "Category",
      type: "select",
      options: ["Academic", "Important", "Workshop", "General"],
      required: true
    },
    {
      name: "date",
      label: "Publish Date",
      type: "date",
      required: true
    },

    {
      name: "visibility",
      label: "Announcement Visibility",
      type: "select",
      options: ["College", "Program", "Department", "Year"],
      required: true
    },
    {
      name: "program",
      label: "Select Program",
      type: "select",
      options: ["Engineering", "MCA", "MBA", "Pharmacy"],
      required: true
    },
    {
      name: "department",
      label: "Select Department",
      type: "select",
      options: [
        "Civil",
        "Mechanical",
        "Information Technology",
        "Computer Science",
        "AI & DS",
        "Cyber Security",
        "ENTC",
        "Electrical",
        "MCA",
        "MBA",
        "Pharmacy"
      ],
      required: false
    },
    {
      name: "targetYear",
      label: "Target Academic Year",
      type: "select",
      options: [
        "First Year",
        "Second Year",
        "Third Year",
        "Final Year"
      ],
      required: false
    },
    {
      name: "priority",
      label: "Priority",
      type: "select",
      options: ["Normal", "Important", "Urgent"],
      required: true
    },
    {
      name: "description",
      label: "Description",
      type: "textarea",
      required: true
    }
  ]
},

  events: {
    title: "Event Management",
    subtitle: "Create and manage workshops, activities and campus events.",
    button: "Create Event",
    icon: CalendarDays,

    fields: [
      {
        name: "title",
        label: "Event Name",
        type: "text",
        required: true
      },
      {
        name: "category",
        label: "Event Category",
        type: "select",
        options: [
          "Workshop",
          "Technical",
          "Cultural",
          "Sports",
          "Placement",
          "Activity"
        ],
        required: true
      },
      {
        name: "date",
        label: "Event Date",
        type: "date",
        required: true
      },
      {
        name: "time",
        label: "Event Time",
        type: "text",
        required: true
      },
      {
        name: "location",
        label: "Location",
        type: "text",
        required: true
      },

      // Audience Targeting
      {
        name: "visibility",
        label: "Event Visibility",
        type: "select",
        options: ["College", "Program", "Department", "Year"],
        required: true
      },
      {
        name: "program",
        label: "Select Program",
        type: "select",
        options: ["Engineering", "MCA", "MBA", "Pharmacy"],
        required: false
      },
      {
        name: "department",
        label: "Select Department",
        type: "select",
        options: [
          "Civil",
          "Mechanical",
          "Information Technology",
          "Computer Science",
          "AI & DS",
          "Cyber Security",
          "ENTC",
          "Electrical",
          "MCA",
          "MBA",
          "Pharmacy"
        ],
        required: false
      },
      {
        name: "targetYear",
        label: "Target Academic Year",
        type: "select",
        options: [
          "First Year",
          "Second Year",
          "Third Year",
          "Final Year"
        ],
        required: false
      },
      {
        name: "description",
        label: "Event Description",
        type: "textarea",
        required: true
      }
    ]
},

  opportunities: {
    title: "Opportunity Management",
    subtitle: "Publish internships, competitions and career opportunities.",
    button: "Publish Opportunity",
    icon: BriefcaseBusiness,

    fields: [
      {
        name: "title",
        label: "Opportunity Title",
        type: "text",
        required: true
      },
      {
        name: "category",
        label: "Opportunity Type",
        type: "select",
        options: ["Internship", "Competition", "Training", "Placement"],
        required: true
      },
      {
        name: "date",
        label: "Application Deadline",
        type: "date",
        required: true
      },
      {
        name: "company",
        label: "Company / Organization",
        type: "text",
        required: true
      },
      {
        name: "eligibility",
        label: "Eligibility",
        type: "text",
        required: false
      },
      {
        name: "applicationLink",
        label: "Application Link",
        type: "url",
        required: false
      },

      // Audience Targeting
      {
        name: "visibility",
        label: "Opportunity Visibility",
        type: "select",
        options: ["College", "Program", "Department", "Year"],
        required: true
      },
      {
        name: "program",
        label: "Select Program",
        type: "select",
        options: ["Engineering", "MCA", "MBA", "Pharmacy"],
        required: false
      },
      {
        name: "department",
        label: "Select Department",
        type: "select",
        options: [
          "Civil",
          "Mechanical",
          "Information Technology",
          "Computer Science",
          "AI & DS",
          "Cyber Security",
          "ENTC",
          "Electrical",
          "MCA",
          "MBA",
          "Pharmacy"
        ],
        required: false
      },
      {
        name: "targetYear",
        label: "Target Academic Year",
        type: "select",
        options: [
          "First Year",
          "Second Year",
          "Third Year",
          "Final Year"
        ],
        required: false
      },
      {
        name: "description",
        label: "Opportunity Description",
        type: "textarea",
        required: true
      }
    ]
}

};

// ========================================
// ADMIN MANAGEMENT COMPONENT
// ========================================

// ========================================
// ADMIN MANAGEMENT COMPONENT
// ========================================

function AdminManagement({ type }) {

  const { student: currentUser } = useAuth();

  const role = currentUser?.role || "ADMIN";

  const isAdmin = role === "ADMIN";
  const isPrincipal = role === "PRINCIPAL";
  const isHOD = role === "HOD";
  const isAuthority = isPrincipal || isHOD;

  const config = configurations[type];

  const Icon = config.icon;

  // ========================================
  // ROLE BASED VISIBLE FIELDS
  // ========================================

  const visibleFields = config.fields.filter((field) => {

    if (field.name === "issuedBy") {
      return false;
    }

    if (
      isAuthority &&
      [
        "visibility",
        "program",
        "department",
        "targetYear"
      ].includes(field.name)
    ) {
      return false;
    }

    return true;

  });

  // ========================================
  // STATES
  // ========================================

  const [items, setItems] = useState([]);

  const [registrations, setRegistrations] = useState([]);

  const [search, setSearch] = useState("");

  const [showForm, setShowForm] = useState(false);

  const [loading, setLoading] = useState(false);

  const [registrationLoading, setRegistrationLoading] = useState(false);

  const [error, setError] = useState("");

  // Important: Use config.fields here, not visibleFields.
  // Hidden fields are still required for backend payload.

  const emptyForm = Object.fromEntries(
    config.fields.map((field) => [field.name, ""])
  );

  const [form, setForm] = useState(emptyForm);

  // ========================================
  // LOAD DATA
  // ========================================

  useEffect(() => {

    if (type === "announcements") {

      loadAnnouncements();

    } else if (type === "events") {

      loadEvents();

      if (isAdmin) {
        loadRegistrations();
      }

    } else if (type === "opportunities" && isAdmin) {

      loadOpportunities();

    }

  }, [type, isAdmin]);

  // ========================================
  // GET ANNOUNCEMENTS
  // ========================================

  async function loadAnnouncements() {

    try {

      setLoading(true);
      setError("");

      const response = await getAnnouncements();

      console.log("ADMIN ANNOUNCEMENTS:", response.data);

      setItems(response.data || []);

    } catch (err) {

      console.error("Announcement loading error:", err);

      setError(
        "Could not load announcements. Please check whether the backend is running."
      );

    } finally {

      setLoading(false);

    }

  }

  // ========================================
  // GET EVENTS
  // ========================================

  async function loadEvents() {

    try {

      setLoading(true);
      setError("");

      const response = await getEvents();

      const formattedEvents = (response.data || []).map((event) => ({

        ...event,

        location: event.venue

      }));

      setItems(formattedEvents);

    } catch (err) {

      console.error("Event loading error:", err);

      setError(
        "Could not load events. Please check whether the backend is running."
      );

    } finally {

      setLoading(false);

    }

  }

  // ========================================
  // GET OPPORTUNITIES
  // ========================================

  async function loadOpportunities() {

    if (!isAdmin) return;

    try {

      setLoading(true);
      setError("");

      const response = await getOpportunities();

      const formattedOpportunities = (response.data || []).map(
        (opportunity) => ({

          ...opportunity,

          category: opportunity.type,

          date: opportunity.deadline

        })
      );

      setItems(formattedOpportunities);

    } catch (err) {

      console.error("Opportunity loading error:", err);

      setError(
        "Could not load opportunities. Please check whether the backend is running."
      );

    } finally {

      setLoading(false);

    }

  }

  // ========================================
  // GET EVENT REGISTRATIONS
  // ========================================

  async function loadRegistrations() {

    if (!isAdmin) return;

    try {

      setRegistrationLoading(true);

      const response = await getAllRegistrations();

      setRegistrations(response.data || []);

    } catch (err) {

      console.error("Registration loading error:", err);

      setRegistrations([]);

    } finally {

      setRegistrationLoading(false);

    }

  }

  // ========================================
  // DELETE EVENT REGISTRATION
  // ========================================

  async function removeRegistration(id) {

    if (!isAdmin) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this student registration?"
    );

    if (!confirmed) return;

    try {

      await deleteRegistration(id);

      await loadRegistrations();

      alert("Student registration deleted successfully!");

    } catch (err) {

      console.error("Registration delete error:", err);

      alert("Could not delete registration. Please try again.");

    }

  }

  // ========================================
  // SEARCH
  // ========================================

  const filteredItems = items.filter((item) =>

    Object.values(item).some((value) =>

      String(value ?? "")
        .toLowerCase()
        .includes(search.toLowerCase())

    )

  );

  // ========================================
  // OPEN CREATE FORM
  // ========================================

  function openCreateForm() {

    const initialForm = { ...emptyForm };

    if (isPrincipal) {

      initialForm.visibility = "College";

    }

    if (isHOD) {

      initialForm.visibility = "Department";

      initialForm.program = currentUser?.program || "";

      initialForm.department = currentUser?.department || "";

    }

    setForm(initialForm);

    setShowForm(true);

  }

  // ========================================
  // CLOSE FORM
  // ========================================

  function closeForm() {

    setShowForm(false);

    setForm({ ...emptyForm });

  }

  // ========================================
  // HANDLE FORM CHANGES
  // ========================================

  function handleChange(e) {

    const { name, value } = e.target;

    setForm((previous) => ({

      ...previous,

      [name]: value

    }));

  }

  // ========================================
  // CREATE RECORD
  // ========================================

  async function handleSubmit(e) {

    e.preventDefault();

    try {

      const audienceData = {

        visibility: isPrincipal
          ? "College"
          : isHOD
            ? "Department"
            : form.visibility,

        program: isHOD
          ? currentUser?.program
          : form.program,

        department: isHOD
          ? currentUser?.department
          : form.department,

        targetYear: isAdmin
          ? form.targetYear
          : null

      };

      // ========================================
      // CREATE ANNOUNCEMENT
      // ========================================

      if (type === "announcements") {

        const announcementData = {

          ...form,

          ...audienceData

        };

        delete announcementData.issuedBy;

        await createAnnouncement(announcementData);

        await loadAnnouncements();

        alert("Announcement created successfully!");

      }

      // ========================================
      // CREATE EVENT
      // ========================================

      else if (type === "events") {

        const eventData = {

          title: form.title,

          category: form.category,

          date: form.date,

          time: form.time,

          venue: form.location,

          description: form.description,

          ...audienceData

        };

        await createEvent(eventData);

        await loadEvents();

        alert("Event created successfully!");

      }

      // ========================================
      // CREATE OPPORTUNITY
      // ========================================

      else if (type === "opportunities" && isAdmin) {

        const opportunityData = {

          title: form.title,

          type: form.category,

          company: form.company,

          deadline: form.date,

          eligibility: form.eligibility,

          description: form.description,

          applicationLink: form.applicationLink,

          visibility: form.visibility,

          program: form.program,

          department: form.department,

          targetYear: form.targetYear

        };

        await createOpportunity(opportunityData);

        await loadOpportunities();

        alert("Opportunity published successfully!");

      }

      closeForm();

    } catch (err) {

      console.error("Save error:", err);

      alert(
        err.response?.data?.message ||
        "Something went wrong. Please try again."
      );

    }

  }

  // ========================================
  // DELETE RECORD
  // ========================================

  async function deleteItem(id) {

    const confirmed = window.confirm(
      "Are you sure you want to delete this item?"
    );

    if (!confirmed) return;

    try {

      if (type === "announcements") {

        await deleteAnnouncement(id);

        await loadAnnouncements();

        alert("Announcement deleted successfully!");

      }

      else if (type === "events") {

        await deleteEvent(id);

        await loadEvents();

        alert("Event deleted successfully!");

      }

      else if (type === "opportunities" && isAdmin) {

        await deleteOpportunity(id);

        await loadOpportunities();

        alert("Opportunity deleted successfully!");

      }

    } catch (err) {

      console.error("Delete error:", err);

      alert("Could not delete this item. Please try again.");

    }

  }

  // ========================================
  // FORMAT DATE
  // ========================================

  function formatDate(date) {

    if (!date) return "";

    return new Date(date + "T00:00:00").toLocaleDateString(

      "en-IN",

      {

        day: "2-digit",

        month: "short",

        year: "numeric"

      }

    );

  }

  // ========================================
  // FORMAT REGISTRATION DATE
  // ========================================

  function formatRegistrationDate(date) {

    if (!date) return "N/A";

    return new Date(date).toLocaleString("en-IN", {

      day: "2-digit",

      month: "short",

      year: "numeric",

      hour: "2-digit",

      minute: "2-digit"

    });

  }

  // ========================================
  // EVENT REGISTRATION COUNT
  // ========================================

  function getEventRegistrationCount(eventId) {

    return registrations.filter(

      (registration) => registration.eventId === eventId

    ).length;

  }

  // ========================================
  // UI
  // ========================================

  return (

    <div className="management-page">

      {/* HEADER */}

      <div className="management-header">

        <div>

          <span className="management-label">
            {role} PORTAL
          </span>

          <h1>{config.title}</h1>

          <p>{config.subtitle}</p>

        </div>

        <button
          className="management-add"
          onClick={openCreateForm}
        >

          <Plus size={18} />

          {config.button}

        </button>

      </div>

      {/* SUMMARY */}

      <div className="management-summary">

        <div className="management-summary-icon">

          <Icon size={25} />

        </div>

        <div>

          <span>Total Records</span>

          <h2>{items.length}</h2>

        </div>

      </div>

      {/* SEARCH */}

      <div className="management-toolbar">

        <div className="management-search">

          <Search size={18} />

          <input

            type="text"

            placeholder={`Search ${type}...`}

            value={search}

            onChange={(e) => setSearch(e.target.value)}

          />

        </div>

        <span>
          {filteredItems.length} records found
        </span>

      </div>

      {/* RECORD LIST */}

      <div className="management-list">

        {loading && (

          <div className="management-empty">

            <h3>Loading {type}...</h3>

          </div>

        )}

        {error && (

          <div className="management-empty">

            <h3>{error}</h3>

            <button

              className="management-add"

              onClick={

                type === "announcements"

                  ? loadAnnouncements

                  : type === "events"

                    ? loadEvents

                    : loadOpportunities

              }

            >

              Retry

            </button>

          </div>

        )}

        {!loading && !error && filteredItems.map((item) => (

          <div className="management-card" key={item.id}>

            <div className="management-card-icon">

              <Icon size={22} />

            </div>

            <div className="management-card-content">

              <span className="management-tag">
                {item.category}
              </span>

              <h3>{item.title}</h3>

              <p>{item.description}</p>

              <div className="management-meta">

                {type === "opportunities" ? (

                  <span>
                    Deadline: {formatDate(item.date)}
                  </span>

                ) : (

                  <span>{formatDate(item.date)}</span>

                )}

                {item.time && (

                  <span>{item.time}</span>

                )}

                {item.location && (

                  <span>{item.location}</span>

                )}

                {item.company && (

                  <span>{item.company}</span>

                )}

                {item.eligibility && (

                  <span>Eligibility: {item.eligibility}</span>

                )}

                {type === "events" && isAdmin && (

                  <span>
                    Registrations: {getEventRegistrationCount(item.id)}
                  </span>

                )}

              </div>

              {item.applicationLink && (

                <a
                  href={item.applicationLink}
                  target="_blank"
                  rel="noreferrer"
                >
                  Apply Here
                </a>

              )}

            </div>

            <div className="management-actions">

              <button

                className="management-delete"

                onClick={() => deleteItem(item.id)}

                title="Delete"

              >

                <Trash2 size={17} />

              </button>

            </div>

          </div>

        ))}

        {!loading && !error && filteredItems.length === 0 && (

          <div className="management-empty">

            <Search size={35} />

            <h3>No records found</h3>

            <p>
              Try another search or create a new record.
            </p>

          </div>

        )}

      </div>

      {/* ========================================
          EVENT REGISTRATION MANAGEMENT
      ======================================== */}

      {type === "events" && isAdmin && (

        <div className="registration-management">

          <div className="registration-heading">

            <div>

              <span className="management-label">
                STUDENT ENGAGEMENT
              </span>

              <h2>Event Registrations</h2>

              <p>
                View and manage students registered for campus events.
              </p>

            </div>

            <div className="registration-count">

              <div className="registration-count-icon">
                <Users size={22} />
              </div>

              <span>Total Registrations</span>

              <h2>{registrations.length}</h2>

            </div>

          </div>

          {registrationLoading ? (

            <div className="management-empty">
              Loading registrations...
            </div>

          ) : registrations.length === 0 ? (

            <div className="management-empty">

              <Users size={35} />

              <h3>No registrations yet</h3>

              <p>
                Student registrations will appear here.
              </p>

            </div>

          ) : (

            <div className="registration-table-wrapper">

              <table className="registration-table">

                <thead>

                  <tr>

                    <th>Student Name</th>

                    <th>Email</th>

                    <th>Event Name</th>

                    <th>Registration Date</th>

                    <th>Action</th>

                  </tr>

                </thead>

                <tbody>

                  {registrations.map((registration) => (

                    <tr key={registration.id}>

                      <td>

                        <strong>
                          {registration.studentName}
                        </strong>

                      </td>

                      <td>
                        {registration.studentEmail}
                      </td>

                      <td>
                        {registration.eventTitle}
                      </td>

                      <td>
                        {formatRegistrationDate(
                          registration.registrationDate
                        )}
                      </td>

                      <td>

                        <button

                          className="management-delete"

                          onClick={() =>
                            removeRegistration(registration.id)
                          }

                          title="Delete Registration"

                        >

                          <Trash2 size={17} />

                        </button>

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          )}

        </div>

      )}

      {/* ========================================
          CREATE MODAL
      ======================================== */}

      {showForm && (

        <div className="management-overlay">

          <div className="management-modal">

            <div className="management-modal-header">

              <div>

                <h2>{config.button}</h2>

                <p>Enter the details below.</p>

              </div>

              <button onClick={closeForm}>

                <X size={21} />

              </button>

            </div>

            <form onSubmit={handleSubmit}>

              {isPrincipal && (

                <div className="management-scope-info">

                  Creating a College-wide announcement/event.

                </div>

              )}

              {isHOD && (

                <div className="management-scope-info">

                  Department: {currentUser?.department || "Not assigned"}

                  <br />

                  Program: {currentUser?.program || "Not assigned"}

                </div>

              )}

              <div className="management-form-grid">

                {visibleFields.map((field) => (

                  <label

                    key={field.name}

                    className={
                      field.type === "textarea"
                        ? "full-width"
                        : ""
                    }

                  >

                    {field.label}

                    {field.type === "select" ? (

                      <select

                        name={field.name}

                        value={form[field.name] || ""}

                        onChange={handleChange}

                        required={field.required}

                      >

                        <option value="">
                          Select {field.label}
                        </option>

                        {field.options.map((option) => (

                          <option key={option} value={option}>

                            {option}

                          </option>

                        ))}

                      </select>

                    ) : field.type === "textarea" ? (

                      <textarea

                        name={field.name}

                        value={form[field.name] || ""}

                        onChange={handleChange}

                        placeholder={`Enter ${field.label.toLowerCase()}`}

                        required={field.required}

                        rows="4"

                      />

                    ) : (

                      <input

                        type={field.type}

                        name={field.name}

                        value={form[field.name] || ""}

                        onChange={handleChange}

                        placeholder={`Enter ${field.label.toLowerCase()}`}

                        required={field.required}

                      />

                    )}

                  </label>

                ))}

              </div>

              <div className="management-form-actions">

                <button

                  type="button"

                  className="management-cancel"

                  onClick={closeForm}

                >

                  Cancel

                </button>

                <button

                  type="submit"

                  className="management-save"

                >

                  <Save size={17} />

                  Save Record

                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>

  );

}

// ========================================
// EXPORT COMPONENTS
// ========================================

export function AnnouncementManagement() {

  return <AdminManagement type="announcements" />;

}

export function EventManagement() {

  return <AdminManagement type="events" />;

}

export function OpportunityManagement() {

  return <AdminManagement type="opportunities" />;

}

// ========================================
// ACADEMIC UPDATES MANAGEMENT
// ========================================

export function AcademicUpdatesManagement() {

    const { student: currentUser } = useAuth();

    const role = currentUser?.role || "ADMIN";

    const [items, setItems] = useState([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

  async function loadAcademicUpdates() {
    try {
      setLoading(true);
      setError("");

      const response = await getAnnouncements();

      const academicUpdates = (response.data || []).filter(
        item => item.category?.toLowerCase() === "academic"
      );

      setItems(academicUpdates);

    } catch (err) {
      console.error("Academic updates error:", err);
      setError("Unable to load academic updates.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAcademicUpdates();
  }, []);

  async function handleDelete(id) {
    if (!window.confirm("Delete this academic update?")) return;

    try {
      await deleteAnnouncement(id);
      await loadAcademicUpdates();
      alert("Academic update deleted successfully!");
    } catch (err) {
      console.error(err);
      alert("Unable to delete academic update.");
    }
  }

  return (
    <div className="management-page">

      <div className="management-header">
        <div>
        <span className="management-label"> {role} PORTAL</span>
          <h1>Academic Updates</h1>
          <p>Manage examination notices and academic schedules.</p>
        </div>
      </div>

      <div className="management-summary">
        <div className="management-summary-icon">
          <GraduationCap size={25} />
        </div>

        <div>
          <span>Total Academic Updates</span>
          <h2>{loading ? "..." : items.length}</h2>
        </div>
      </div>

      <div className="management-list">

        {loading && <h3>Loading academic updates...</h3>}

        {error && (
          <div className="management-empty">
            <h3>{error}</h3>
            <button className="management-add" onClick={loadAcademicUpdates}>
              Retry
            </button>
          </div>
        )}

        {!loading && !error && items.map(item => (
          <div className="management-card" key={item.id}>

            <div className="management-card-icon">
              <GraduationCap size={22} />
            </div>

            <div className="management-card-content">
              <span className="management-tag">Academic</span>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              <div className="management-meta">
                <span>{item.date || "Date unavailable"}</span>
              </div>
            </div>

            <div className="management-actions">
              <button
                className="management-delete"
                onClick={() => handleDelete(item.id)}
                title="Delete"
              >
                <Trash2 size={17} />
              </button>
            </div>

          </div>
        ))}

        {!loading && !error && items.length === 0 && (
          <div className="management-empty">
            <GraduationCap size={35} />
            <h3>No academic updates found</h3>
            <p>Academic category announcements will appear here.</p>
          </div>
        )}

      </div>
    </div>
  );
}

// ========================================
// STUDENTS MANAGEMENT
// ========================================

export function StudentsManagement() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  async function loadStudents() {
    try {
      setLoading(true);
      setError("");

      const response = await getAllStudents();
      setStudents(response.data || []);
    } catch (err) {
      console.error("Students loading error:", err);
      setError("Unable to load students.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadStudents();
  }, []);

  const filteredStudents = students.filter((student) =>
    `${student.name} ${student.email} ${student.department || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="management-page">

      <div className="management-header">
        <div>
          <span className="management-label">ADMINISTRATION</span>
          <h1>Students Management</h1>
          <p>View and manage registered campus students.</p>
        </div>
      </div>

      <div className="management-summary">
        <div className="management-summary-icon">
          <Users size={25} />
        </div>

        <div>
          <span>Total Registered Students</span>
          <h2>{loading ? "..." : students.length}</h2>
        </div>
      </div>

      <div className="management-list">

        <div className="management-header">
          <input
            type="text"
            placeholder="Search students by name, email or department..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="management-search"
          />

          <button
            className="management-add"
            onClick={loadStudents}
          >
            Refresh
          </button>
        </div>

        {loading && <h3>Loading students...</h3>}

        {error && <div className="management-empty">{error}</div>}

        {!loading && !error && filteredStudents.length > 0 && (
          <div style={{ overflowX: "auto" }}>
            <table className="management-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Department</th>
                  <th>Year</th>
                  <th>Roll Number</th>
                </tr>
              </thead>

              <tbody>
                {filteredStudents.map((student) => (
                  <tr key={student.id}>
                    <td>{student.name}</td>
                    <td>{student.email}</td>
                    <td>{student.department || "-"}</td>
                    <td>{student.year || "-"}</td>
                    <td>{student.roll || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && !error && filteredStudents.length === 0 && (
          <div className="management-empty">
            <Users size={35} />
            <h3>No students found</h3>
            <p>Registered students will appear here.</p>
          </div>
        )}

      </div>
    </div>
  );
}
// ========================================
// ENGAGEMENT ANALYTICS
// ========================================

export function EngagementAnalytics() {
  const [data, setData] = useState({
    students: [],
    registrations: [],
    announcements: [],
    events: [],
    opportunities: []
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadAnalytics() {
    try {
      setLoading(true);
      setError("");

      const [
        studentsRes,
        registrationsRes,
        announcementsRes,
        eventsRes,
        opportunitiesRes
      ] = await Promise.all([
        getAllStudents(),
        getAllRegistrations(),
        getAnnouncements(),
        getEvents(),
        getOpportunities()
      ]);

      setData({
        students: studentsRes.data || [],
        registrations: registrationsRes.data || [],
        announcements: announcementsRes.data || [],
        events: eventsRes.data || [],
        opportunities: opportunitiesRes.data || []
      });

    } catch (err) {
      console.error("Analytics loading error:", err);
      setError("Unable to load analytics. Please check the backend.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAnalytics();
  }, []);

  const stats = [
    {
      label: "Registered Students",
      value: data.students.length,
      icon: Users
    },
    {
      label: "Event Registrations",
      value: data.registrations.length,
      icon: CalendarDays
    },
    {
      label: "Announcements",
      value: data.announcements.length,
      icon: Megaphone
    },
    {
      label: "Campus Events",
      value: data.events.length,
      icon: CalendarDays
    },
    {
      label: "Opportunities",
      value: data.opportunities.length,
      icon: BriefcaseBusiness
    }
  ];

  const maxRegistrations = Math.max(
    1,
    ...data.events.map(event =>
      data.registrations.filter(
        registration => registration.eventId === event.id
      ).length
    )
  );

  return (
    <div className="management-page">

      <div className="management-header">
        <div>
          <span className="management-label">ADMINISTRATION</span>
          <h1>Engagement Analytics</h1>
          <p>Monitor student activity and campus engagement.</p>
        </div>

        <button className="management-add" onClick={loadAnalytics}>
          Refresh Analytics
        </button>
      </div>

      {loading ? (
        <div className="management-empty">
          <h3>Loading analytics...</h3>
        </div>
      ) : error ? (
        <div className="management-empty">
          <h3>{error}</h3>
          <button className="management-add" onClick={loadAnalytics}>
            Retry
          </button>
        </div>
      ) : (
        <>
          <div className="management-summary" style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
            gap: "16px"
          }}>
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.label}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "15px",
                    padding: "18px"
                  }}
                >
                  <div className="management-summary-icon">
                    <Icon size={24} />
                  </div>

                  <div>
                    <span>{stat.label}</span>
                    <h2>{stat.value}</h2>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="registration-management">
            <div className="registration-heading">
              <div>
                <span className="management-label">EVENT PERFORMANCE</span>
                <h2>Event-wise Registrations</h2>
                <p>Track student participation in campus events.</p>
              </div>
            </div>

            {data.events.length === 0 ? (
              <div className="management-empty">
                <h3>No events available</h3>
              </div>
            ) : (
              data.events.map(event => {
                const count = data.registrations.filter(
                  registration => registration.eventId === event.id
                ).length;

                const percentage = (count / maxRegistrations) * 100;

                return (
                  <div
                    key={event.id}
                    style={{ marginBottom: "24px" }}
                  >
                    <div style={{
                      display: "flex",
                      justifyContent: "space-between",
                      marginBottom: "8px",
                      gap: "12px"
                    }}>
                      <strong>{event.title}</strong>
                      <strong>{count} registrations</strong>
                    </div>

                    <div style={{
                      height: "12px",
                      background: "#e9edf5",
                      borderRadius: "20px",
                      overflow: "hidden"
                    }}>
                      <div style={{
                        width: `${percentage}%`,
                        height: "100%",
                        background: "#6254d9",
                        borderRadius: "20px",
                        transition: "width 0.3s"
                      }} />
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="registration-management">
            <span className="management-label">CAMPUS OVERVIEW</span>
            <h2>Platform Activity</h2>

            <div className="management-list">
              <div className="management-card">
                <div className="management-card-icon">
                  <Users size={22} />
                </div>
                <div className="management-card-content">
                  <h3>Student Community</h3>
                  <p>
                    {data.students.length} students registered on CampusOrbit.
                  </p>
                </div>
              </div>

              <div className="management-card">
                <div className="management-card-icon">
                  <CalendarDays size={22} />
                </div>
                <div className="management-card-content">
                  <h3>Student Participation</h3>
                  <p>
                    {data.registrations.length} total event registrations recorded.
                  </p>
                </div>
              </div>

              <div className="management-card">
                <div className="management-card-icon">
                  <Megaphone size={22} />
                </div>
                <div className="management-card-content">
                  <h3>Campus Communication</h3>
                  <p>
                    {data.announcements.length} announcements published.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

    </div>
  );
}
// ========================================
// ADMIN MY PROFILE
// ========================================

export function AdminProfile() {
  const { student: admin, loading } = useAuth();

  if (loading) {
    return (
      <div className="management-page">
        <h2>Loading profile...</h2>
      </div>
    );
  }

 if (!admin || !["ADMIN", "PRINCIPAL", "HOD"].includes(admin.role)) {
    return (
      <div className="management-page">
        <h2>Admin profile information not available.</h2>
      </div>
    );
  }

  return (
    <div className="management-page">

      <div className="management-header">
        <div>
          <span className="management-label">ADMINISTRATION</span>
          <h1>My Profile</h1>
          <p>View your administrator account information.</p>
        </div>
      </div>

      <div className="registration-management">

        <div className="management-card">

          <div className="management-card-icon">
            <GraduationCap size={30} />
          </div>

          <div className="management-card-content">
            <h2>{admin.name || "Administrator"}</h2>
            <p>
    {admin.role === "ADMIN"
        ? "System Administrator"
        : admin.role === "PRINCIPAL"
            ? "College Principal"
            : "Head of Department"}
</p>
          </div>

        </div>

        <div className="management-list">

          <div className="management-card">
            <div className="management-card-content">
              <h3>Full Name</h3>
              <p>{admin.name || "Not available"}</p>
            </div>
          </div>

          <div className="management-card">
            <div className="management-card-content">
              <h3>Email Address</h3>
              <p>{admin.email || "Not available"}</p>
            </div>
          </div>

          <div className="management-card">
            <div className="management-card-content">
              <h3>Designation</h3>
              <p>{admin.designation || "Not available"}</p>
            </div>
          </div>

          <div className="management-card">
            <div className="management-card-content">
              <h3>Admin ID</h3>
              <p>{admin.adminId || "Not available"}</p>
            </div>
          </div>

          {admin.program && (
    <div className="management-card">
        <div className="management-card-content">
            <h3>Program</h3>
            <p>{admin.program}</p>
        </div>
    </div>
)}

{admin.department && (
    <div className="management-card">
        <div className="management-card-content">
            <h3>Department</h3>
            <p>{admin.department}</p>
        </div>
    </div>
)}

          <div className="management-card">
            <div className="management-card-content">
              <h3>Account Role</h3>
              <p>{admin.role}</p>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
