import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { request } from "../api.js";
import { useGoToLogin } from "../hooks/useGoToLogin.js";

function MyPolls() {
  const goToLogin = useGoToLogin();
  const [polls, setPolls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState("");

  useEffect(() => {
    const fetchPolls = async () => {
      try {
        setPolls(await request("/polls/my"));
      } catch (error) {
        if (error.status === 401) return goToLogin();
        setMessage(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchPolls();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this poll and its votes?")) return;

    try {
      await request(`/polls/${id}`, { method: "DELETE" });
      setPolls((current) => current.filter((poll) => poll._id !== id));
    } catch (error) {
      if (error.status === 401) return goToLogin();
      alert(error.message);
    }
  };

  const copyLink = async (id) => {
    await navigator.clipboard.writeText(`${window.location.origin}/polls/${id}`);
    setCopied(id);
  };

  if (loading) return <p className="muted">Loading...</p>;
  if (message) return <p className="notice">{message}</p>;

  if (polls.length === 0) {
    return (
      <div className="card narrow">
        <h1>No polls yet</h1>
        <p className="muted">Create one and share the link.</p>
        <Link to="/create" className="button">Create a poll</Link>
      </div>
    );
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>My polls</h1>
          <p className="muted">{polls.length} {polls.length === 1 ? "poll" : "polls"} created</p>
        </div>
        <Link to="/create" className="button">+ New poll</Link>
      </div>
      <div className="grid">
      {polls.map((poll) => (
        <article className="card" key={poll._id}>
          <h2><Link to={`/polls/${poll._id}`}>{poll.question}</Link></h2>
          <div className="chips">
            {poll.options.map((option) => <span className="pill" key={option}>{option}</span>)}
          </div>
          <div className="row">
            <Link to={`/polls/${poll._id}/stats`} className="button">Results</Link>
            <button className="ghost" onClick={() => copyLink(poll._id)}>
              {copied === poll._id ? "Copied" : "Copy link"}
            </button>
            <span className="spacer" />
            <button className="ghost" onClick={() => handleDelete(poll._id)}>Delete</button>
          </div>
        </article>
      ))}
      </div>
    </>
  );
}

export default MyPolls;
