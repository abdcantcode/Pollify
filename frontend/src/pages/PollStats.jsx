import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { request } from "../api.js";
import { useGoToLogin } from "../hooks/useGoToLogin.js";

function PollStats() {
  const { id } = useParams();
  const goToLogin = useGoToLogin();
  const [stats, setStats] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchStats = async () => {
      setStats(null);
      setMessage("");

      try {
        setStats(await request(`/polls/${id}/stats`));
      } catch (error) {
        if (error.status === 401) return goToLogin();
        setMessage(error.message);
      }
    };

    fetchStats();
  }, [id]);

  if (!stats) return <p className="notice">{message || "Loading..."}</p>;

  const top = Math.max(...stats.results.map((result) => result.count));

  return (
    <section className="card focus">
      <span className="pill">Results</span>
      <h1>{stats.question}</h1>
      <p className="total">
        <strong>{stats.totalVotes}</strong> {stats.totalVotes === 1 ? "vote" : "votes"}
      </p>
      {stats.results.map(({ option, count }) => {
        const percent = stats.totalVotes ? Math.round((count / stats.totalVotes) * 100) : 0;
        return (
          <div
            className={count === top && top > 0 ? "bar leader" : "bar"}
            key={option}
            style={{ "--p": `${percent}%` }}
          >
            <span>{option}</span>
            <span>{count} · {percent}%</span>
          </div>
        );
      })}
    </section>
  );
}

export default PollStats;
