import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { Link, useNavigate } from "react-router-dom";

import {
    loginStudent,
    logoutStudent
} from "../../services/api";

import "./Auth.css";


function Login() {

    const navigate = useNavigate();

    const { setStudent } = useAuth();

    const [activeTab, setActiveTab] = useState("STUDENT");

    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    const [error, setError] = useState("");

    const [loading, setLoading] = useState(false);


    const handleChange = (e) => {

        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });

    };


    const handleTabChange = (tab) => {

        setActiveTab(tab);

        setError("");

        setFormData({
            email: "",
            password: ""
        });

    };


    const handleSubmit = async (e) => {

        e.preventDefault();

        setError("");

        setLoading(true);

        try {

            const response = await loginStudent(formData);

            const user = response.data;


            // STUDENT LOGIN CHECK
            if (
                activeTab === "STUDENT" &&
                user.role !== "STUDENT"
            ) {

                await logoutStudent();

                setError(
                    "This is not a Student account. Please select Authority login."
                );

                return;
            }


            // AUTHORITY LOGIN CHECK
            const authorityRoles = [
                "ADMIN",
                "PRINCIPAL",
                "HOD"
            ];

            if (
                activeTab === "AUTHORITY" &&
                !authorityRoles.includes(user.role)
            ) {

                await logoutStudent();

                setError(
                    "This is not an Authority account. Please select Student login."
                );

                return;
            }


            // SAVE LOGGED-IN USER
            setStudent(user);


            // ROLE BASED REDIRECTION
            if (user.role === "STUDENT") {

                navigate("/student/dashboard", {
                    replace: true
                });

            } else {

                navigate("/admin/dashboard", {
                    replace: true
                });

            }

        } catch (err) {

            setError(
                err.response?.data?.message ||
                "Invalid email or password. Please try again."
            );

        } finally {

            setLoading(false);

        }

    };


    return (

        <div className="auth-container">

            <div className="auth-card">

                <div className="auth-logo">
                    CampusOrbit
                </div>


                <h1>Welcome Back!</h1>

                <p className="auth-subtitle">
                    Sign in to continue your campus journey.
                </p>


                {/* LOGIN TABS */}
                <div className="auth-tabs">

                    <button
                        type="button"
                        className={`auth-tab ${
                            activeTab === "STUDENT" ? "active" : ""
                        }`}
                        onClick={() => handleTabChange("STUDENT")}
                    >
                        🎓 Student
                    </button>


                    <button
                        type="button"
                        className={`auth-tab ${
                            activeTab === "AUTHORITY" ? "active" : ""
                        }`}
                        onClick={() => handleTabChange("AUTHORITY")}
                    >
                        🛡️ Authority
                    </button>

                </div>


                {/* ERROR */}
                {error && (

                    <div className="auth-error">
                        {error}
                    </div>

                )}


                {/* LOGIN FORM */}
                <form onSubmit={handleSubmit}>

                    <label>Email Address</label>

                    <input
                        type="email"
                        name="email"
                        placeholder="Enter your email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                    />


                    <label>Password</label>

                    <input
                        type="password"
                        name="password"
                        placeholder="Enter your password"
                        value={formData.password}
                        onChange={handleChange}
                        required
                    />


                    <button
                        type="submit"
                        className="auth-button"
                        disabled={loading}
                    >

                        {loading
                            ? "Signing In..."
                            : activeTab === "AUTHORITY"
                                ? "Login as Authority"
                                : "Login as Student"
                        }

                    </button>

                </form>


                {/* STUDENT REGISTRATION ONLY */}
                {activeTab === "STUDENT" && (

                    <p className="auth-footer">

                        Don't have an account?

                        <Link to="/register">
                            {" "}Create Account
                        </Link>

                    </p>

                )}

            </div>

        </div>

    );

}

export default Login;