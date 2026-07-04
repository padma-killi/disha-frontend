import React, { useState } from "react";
import TraceBar from "./TraceBar.jsx";

const ROUTE_COLORS = {
  qa: "#4fb89a",
  quiz: "#e8a33d",
  mock_interview: "#9d8cff",
  code_review: "#6aa9e8",
  blocked: "#e06552",
  error: "#e06552",
};

function RouteTag({ route }) {
  return (
    <span className="route-tag">
      <span className="dot" style={{ background: ROUTE_COLORS[route] || "#626b74" }} />
      {route.replace("_", " ")}
    </span>
  );
}

function Reveal({ label, children }) {
  const [open, setOpen] = useState(false);
  if (!open)
    return (
      <button className="reveal" onClick={() => setOpen(true)}>
        {label}
      </button>
    );
  return children;
}

function QA({ d }) {
  return (
    <>
      <div>{d.answer}</div>
      <div className="badges">
        <span className={"chip " + (d.grounded ? "grounded" : "ungrounded")}>
          {d.grounded ? "grounded" : "low groundedness"}
        </span>
        {(d.citations || []).map((c) => (
          <span className="chip" key={c}>{c}</span>
        ))}
      </div>
    </>
  );
}

function Quiz({ d }) {
  return (
    <>
      <div>{d.question}</div>
      {(d.hints || []).length > 0 && (
        <Reveal label={`Show hints (${d.hints.length})`}>
          <>
            <p className="section-h">Hints</p>
            {d.hints.map((h, i) => (
              <div key={i}>· {h}</div>
            ))}
          </>
        </Reveal>
      )}
      <Reveal label="Reveal expected answer">
        <>
          <p className="section-h">Expected answer</p>
          <div>{d.expected_answer}</div>
          {d.follow_up && (
            <>
              <p className="section-h">Follow-up</p>
              <div>{d.follow_up}</div>
            </>
          )}
        </>
      </Reveal>
    </>
  );
}

function Interview({ d }) {
  const scores = d.scores || {};
  const hasScores = Object.keys(scores).length > 0;
  return (
    <>
      {d.feedback && (
        <>
          <p className="section-h">Feedback</p>
          <div>{d.feedback}</div>
        </>
      )}
      {hasScores && (
        <div className="scores">
          {Object.entries(scores).map(([k, v]) => (
            <div className="score" key={k}>
              <div className="lbl">
                <span>{k}</span>
                <span>{v}/10</span>
              </div>
              <div className="bar">
                <i style={{ width: `${(Number(v) / 10) * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
      )}
      <p className="section-h">{d.feedback ? "Next question" : "Question"}</p>
      <div>{d.question}</div>
      {d.model_answer_outline && (
        <Reveal label="Show model answer outline">
          <>
            <p className="section-h">Model answer outline</p>
            <div>{d.model_answer_outline}</div>
          </>
        </Reveal>
      )}
    </>
  );
}

function Review({ d }) {
  const s = d.static_analysis || {};
  return (
    <>
      <div className="static-chips">
        <span className={"chip " + (s.valid ? "grounded" : "ungrounded")}>
          {s.valid ? "syntax ok" : "syntax error"}
        </span>
        {s.valid && (
          <>
            <span className="chip">loops: {s.loop_count}</span>
            <span className="chip">
              recursion: {s.recursion_detected ? "yes" : "no"}
            </span>
            {(s.functions || []).map((f) => (
              <span className="chip" key={f}>fn {f}()</span>
            ))}
          </>
        )}
        {!s.valid && s.error && <span className="chip">{s.error}</span>}
      </div>
      <div>{d.review}</div>
    </>
  );
}

export default function Message({ msg }) {
  if (msg.role === "user") {
    return (
      <div className="msg user">
        <div className={"bubble" + (msg.code ? " code" : "")}>{msg.text}</div>
      </div>
    );
  }

  const d = msg.data;
  if (d.route === "blocked" || d.route === "error") {
    return (
      <div className="msg bot">
        <RouteTag route={d.route} />
        <div className="blocked">
          {d.route === "blocked" ? "Request blocked by guardrails" : "Connection problem"}
          <div className="why">{d.answer}</div>
          {d.telemetry && <TraceBar telemetry={d.telemetry} />}
        </div>
      </div>
    );
  }

  return (
    <div className="msg bot">
      <RouteTag route={d.route} />
      <div className="bubble">
        {d.route === "qa" && <QA d={d} />}
        {d.route === "quiz" && <Quiz d={d} />}
        {d.route === "mock_interview" && <Interview d={d} />}
        {d.route === "code_review" && <Review d={d} />}
        <TraceBar telemetry={d.telemetry} wallMs={msg.wallMs} />
      </div>
    </div>
  );
}
