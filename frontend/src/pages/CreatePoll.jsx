import { useState } from "react";
import { Link } from "react-router-dom";
import { request } from "../api.js";
import { useGoToLogin } from "../hooks/useGoToLogin.js";

function CreatePoll() {
  const goToLogin = useGoToLogin();
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState(["", ""]);
  const [message, setMessage] = useState("");
  const [pollId, setPollId] = useState("");

  const updateOption = (index, value) => {
    setOptions(options.map((option, i) => (i === index ? value : option)));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setPollId("");

    try {
      const poll = await request("/polls", { method: "POST", body: { question, options } });
      setPollId(poll._id);
      setQuestion("");
      setOptions(["", ""]);
    } catch (error) {
      if (error.status === 401) return goToLogin();
      setMessage(error.message);
    }
  };

  return (
    <div className="split">
    <form className="card" onSubmit={handleSubmit}>
      <h2 className="title">New poll</h2>
      <label>
        Question
        <input value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="What should we order?" />
      </label>

      {options.map((option, index) => (
        <div className="row" key={index}>
          <span className="num">{index + 1}</span>
          <input
            aria-label={`Option ${index + 1}`}
            value={option}
            onChange={(e) => updateOption(index, e.target.value)}
            placeholder={`Option ${index + 1}`}
          />
          {options.length > 2 && (
            <button type="button" className="ghost" onClick={() => setOptions(options.filter((_, i) => i !== index))}>
              Remove
            </button>
          )}
        </div>
      ))}

      <button type="button" className="ghost" onClick={() => setOptions([...options, ""])}>
        + Add option
      </button>
      <button type="submit">Create poll</button>

      {message && <p className="notice" role="alert">{message}</p>}
      {pollId && (
        <p className="notice">
          Poll created. Share this link: <Link to={`/polls/${pollId}`}>{`${window.location.origin}/polls/${pollId}`}</Link>
        </p>
      )}
    </form>

    <aside className="card preview">
      <span className="pill">Live preview</span>
      <h2>{question || "Your question appears here"}</h2>
      {options.map((option, index) => (
        <div className="bar" key={index}>
          <span>{option || `Option ${index + 1}`}</span>
        </div>
      ))}
    </aside>
    </div>
  );
}

export default CreatePoll;
