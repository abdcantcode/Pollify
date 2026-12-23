import { Link, Navigate, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import { GuestRoute, ProtectedRoute } from "./auth.jsx";
import Register from "./pages/Register.jsx";
import Login from "./pages/Login.jsx";
import CreatePoll from "./pages/CreatePoll.jsx";
import MyPolls from "./pages/MyPolls.jsx";
import PollPage from "./pages/PollPage.jsx";
import PollStats from "./pages/PollStats.jsx";

function App() {
  return (
    <>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Navigate to="/polls/my" replace />} />
          <Route element={<GuestRoute />}>
            <Route path="/register" element={<Register />} />
            <Route path="/login" element={<Login />} />
          </Route>
          <Route element={<ProtectedRoute />}>
            <Route path="/create" element={<CreatePoll />} />
            <Route path="/polls/my" element={<MyPolls />} />
            <Route path="/polls/:id" element={<PollPage />} />
            <Route path="/polls/:id/stats" element={<PollStats />} />
          </Route>
          <Route path="*" element={<div className="card"><h1>Page not found</h1><Link to="/">Go home</Link></div>} />
        </Routes>
      </main>
    </>
  );
}

export default App;
