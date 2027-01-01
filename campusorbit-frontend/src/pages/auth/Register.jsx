import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerStudent } from "../../services/api";
import "./Auth.css";

const departments = {
    Engineering: [
        "Civil",
        "Mechanical",
        "Information Technology",
        "Computer Science",
        "AI & DS",
        "Cyber Security",
        "ENTC",
        "Electrical"
    ],
    MCA: ["MCA"],
    MBA: ["MBA"],
    Pharmacy: ["Pharmacy"]
};

function Register() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        program: "",
        department: "",
        year: "",
        roll: ""
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
            ...(name === "program" ? { department: "", year: "" } : {})
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            await registerStudent(formData);
            navigate("/login");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Registration failed. Please check your details."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">

                <div className="auth-logo">CampusOrbit</div>

                <h1>Create Account</h1>

                <p className="auth-subtitle">
                    Join your connected campus community.
                </p>

                {error && (
                    <div className="auth-error">{error}</div>
                )}

                <form onSubmit={handleSubmit}>

                    <label>Full Name</label>
                    <input
                        type="text"
                        name="name"
                        placeholder="Enter your full name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                    />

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
                        placeholder="Minimum 8 characters"
                        value={formData.password}
                        onChange={handleChange}
                        minLength="8"
                        required
                    />

                    <label>Program</label>
                    <select
                        name="program"
                        value={formData.program}
                        onChange={handleChange}
                        required
                    >
                        <option value="">Select Program</option>
                        <option value="Engineering">Engineering</option>
                        <option value="MCA">MCA</option>
                        <option value="MBA">MBA</option>
                        <option value="Pharmacy">Pharmacy</option>
                    </select>

                    <label>Department</label>
                    <select
                        name="department"
                        value={formData.department}
                        onChange={handleChange}
                        required
                        disabled={!formData.program}
                    >
                        <option value="">Select Department</option>

                        {(departments[formData.program] || []).map((dept) => (
                            <option key={dept} value={dept}>
                                {dept}
                            </option>
                        ))}
                    </select>

                    <label>Academic Year</label>
                    <select
                        name="year"
                        value={formData.year}
                        onChange={handleChange}
                        required
                    >
                        <option value="">Select Year</option>
                        <option value="First Year">First Year</option>
                        <option value="Second Year">Second Year</option>
                        <option value="Third Year">Third Year</option>
                        <option value="Final Year">Final Year</option>
                    </select>

                    <label>Roll Number</label>
                    <input
                        type="text"
                        name="roll"
                        placeholder="Enter your roll number"
                        value={formData.roll}
                        onChange={handleChange}
                        required
                    />

                    <button
                        type="submit"
                        className="auth-button"
                        disabled={loading}
                    >
                        {loading ? "Creating Account..." : "Register"}
                    </button>

                </form>

                <p className="auth-footer">
                    Already have an account?
                    <Link to="/login"> Login</Link>
                </p>

            </div>
        </div>
    );
}

export default Register;