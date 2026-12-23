import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { request } from "../api.js";
import { useGoToLogin } from "../hooks/useGoToLogin.js";

function PollPage() {
  const { id } = useParams();
  const goToLogin = useGoToLogin();
  const [poll, setPoll] = useState(null);
  const [selected, setSelected] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchPoll = async () => {
      setPoll(null);
      setSelected("");
      setMessage("");

      try {
        setPoll(await request(`/polls/${id}`));
      } catch (error) {
        if (error.status === 401) return goToLogin();
        setMessage(error.message);
      }
    };

    fetchPoll();
  }, [id]);

  const handleVote = async (e) => {
    e.preventDefault();
    if (!selected) return setMessage("Pick an option first");

    try {
      await request(`/polls/${id}/vote`, { method: "POST", body: { option: selected } });
      setMessage("Vote cast");
    } catch (error) {
      if (error.status === 401) return goToLogin();
      setMessage(error.message);
    }
  };

  if (!poll) return <p className="notice">{message || "Loading..."}</p>;

  return (
    <form className="card focus" onSubmit={handleVote}>
      <h1>{poll.question}</h1>
      <p className="muted">Pick one. You can vote once.</p>

      {poll.options.map((option) => (
        <label className="option" key={option}>
          <input
            type="radio"
            name="option"
            value={option}
            checked={selected === option}
            onChange={(e) => setSelected(e.target.value)}
          />
          {option}
        </label>
      ))}

      <button type="submit" className="big">Submit my vote</button>
      {message && <p className="notice" role="status">{message}</p>}
    </form>
  );
}

export default PollPage;
