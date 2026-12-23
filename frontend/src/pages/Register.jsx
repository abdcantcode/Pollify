import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { request } from "../api.js";
import AuthLayout from "../components/AuthLayout.jsx";

function Register() {
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [message, setMessage] = useState("");

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await request("/users/register", { method: "POST", body: form, retry: false });
      navigate("/login", { state: location.state });
    } catch (error) {
      setMessage(error.message);
    }
  };

  return (
    <AuthLayout>
    <form className="card" onSubmit={handleSubmit}>
      <h2 className="title">Create your account</h2>
      <p className="muted">It takes less than a minute.</p>
      <label>Username<input name="username" value={form.username} onChange={handleChange} required /></label>
      <label>Email<input name="email" type="email" value={form.email} onChange={handleChange} required /></label>
      <label>Password<input name="password" type="password" value={form.password} onChange={handleChange} required /></label>
      <button type="submit">Register</button>
      {message && <p className="notice" role="alert">{message}</p>}
      <p className="muted">
        Already registered? <Link to="/login" state={location.state}>Log in</Link>
      </p>
    </form>
    </AuthLayout>
  );
}

export default Register;
