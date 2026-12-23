import { Link, NavLink } from "react-router-dom";
import { request } from "../api.js";
import { useAuth } from "../auth.jsx";
import Logo from "./Logo.jsx";
import ThemeToggle from "./ThemeToggle.jsx";

function Navbar() {
  const { loggedIn } = useAuth();

  const handleLogout = async () => {
    try {
      await request("/users/logout", { method: "POST" });
    } catch (error) {
      if (error.status !== 401) return alert(error.message);
    }
    window.location.assign("/login"); // full reload clears everything
  };

  return (
    <header>
      <nav>
        <Link to="/" className="brand"><Logo /></Link>
        {loggedIn && (
          <>
            <NavLink to="/polls/my">My polls</NavLink>
            <NavLink to="/create">+ New poll</NavLink>
          </>
        )}
        <span className="spacer" />
        <ThemeToggle />
        {loggedIn && <button className="ghost" onClick={handleLogout}>Log out</button>}
      </nav>
    </header>
  );
}

export default Navbar;
