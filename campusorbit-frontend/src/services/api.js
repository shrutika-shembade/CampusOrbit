import axios from "axios";

const API = axios.create({
    baseURL: "http://localhost:8080/api",
    withCredentials: true
});

// Announcements
// Admin - Get all announcements
export const getAnnouncements = () =>
  API.get("/announcements");

// Student - Get filtered announcements
export const getStudentAnnouncements = () =>
  API.get("/announcements/student-visible");

export const createAnnouncement = (data) => API.post("/announcements", data);
export const deleteAnnouncement = (id) => API.delete(`/announcements/${id}`);

// Events - Admin
export const getEvents = () => API.get("/events");

// Events - Student (filtered)
export const getStudentEvents = () =>
    API.get("/events/student-visible");

export const createEvent = (data) =>
    API.post("/events", data);

export const deleteEvent = (id) =>
    API.delete(`/events/${id}`);

// Event Registration
export const registerForEvent = (data) =>
    API.post("/event-registrations", data);

export const getAllRegistrations = () =>
    API.get("/event-registrations");

// Student: Get only logged-in student's registrations
export const getMyRegistrations = () =>
    API.get("/event-registrations/my");

export const getRegistrationsByEvent = (eventId) =>
    API.get(`/event-registrations/event/${eventId}`);

// Opportunities
export const getOpportunities = () => API.get("/opportunities");
export const createOpportunity = (data) => API.post("/opportunities", data);
export const deleteOpportunity = (id) => API.delete(`/opportunities/${id}`);
// Student - Get Filtered Opportunities
export const getStudentOpportunities = () =>
    API.get("/opportunities/student-visible");

// Delete Event Registration
export const deleteRegistration = (id) =>
    API.delete(`/event-registrations/${id}`);

// Authentication APIs

export const registerStudent = (data) =>
    API.post("/auth/register", data);

export const loginStudent = (data) =>
    API.post("/auth/login", data);

export const getCurrentStudent = () =>
    API.get("/auth/me");

export const updateStudentProfile = (data) =>
    API.put("/auth/profile", data);

export const logoutStudent = () =>
    API.post("/auth/logout");

// Students Management
export const getAllStudents = () =>
    API.get("/students");

export default API;
