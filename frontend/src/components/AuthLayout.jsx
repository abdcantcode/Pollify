const sample = [
  ["Friday night", 58],
  ["Saturday brunch", 27],
  ["Sunday picnic", 15],
];

// two columns for login and register: the pitch on the left, the form on the right
function AuthLayout({ children }) {
  return (
    <div className="auth">
      <section className="pitch">
        <span className="pill">One link. One vote each.</span>
        <h1>Ask your people.<br /><em>Get a clear answer.</em></h1>
        <p className="lead">Create a poll in seconds, share the link and see where everyone stands.</p>
        <div className="card preview" aria-hidden="true">
          <strong>When should we meet?</strong>
          {sample.map(([label, percent]) => (
            <div className="bar" key={label} style={{ "--p": `${percent}%` }}>
              <span>{label}</span>
              <span>{percent}%</span>
            </div>
          ))}
        </div>
      </section>
      {children}
    </div>
  );
}

export default AuthLayout;
