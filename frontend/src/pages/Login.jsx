import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { request } from "../api.js";
import AuthLayout from "../components/AuthLayout.jsx";
import { useAuth } from "../auth.jsx";

function Login() {
  const location = useLocation();
  const { setLoggedIn } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [message, setMessage] = useState("");

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await request("/users/login", { method: "POST", body: form, retry: false });
      setLoggedIn(true); // GuestRoute then redirects
    } catch (error) {
      setMessage(error.message);
    }
  };

  return (
    <AuthLayout>
    <form className="card" onSubmit={handleSubmit}>
      <h2 className="title">Welcome back</h2>
      <p className="muted">Log in to vote and manage your polls.</p>
      <label>Email<input name="email" type="email" value={form.email} onChange={handleChange} required /></label>
      <label>Password<input name="password" type="password" value={form.password} onChange={handleChange} required /></label>
      <button type="submit">Log in</button>
      {message && <p className="notice" role="alert">{message}</p>}
      <p className="muted">
        New here? <Link to="/register" state={location.state}>Create an account</Link>
      </p>
    </form>
    </AuthLayout>
  );
}

export default Login;
