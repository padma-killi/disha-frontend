import React, { useEffect, useRef, useState } from "react";
import Sidebar from "./components/Sidebar.jsx";
import Message from "./components/Message.jsx";

const MODES = [
  { id: "ask", label: "Ask", ph: "Ask anything — DSA, system design, HR…" },
  { id: "quiz", label: "Quiz me", ph: "e.g. Give me a medium graph quiz question" },
  { id: "interview", label: "Mock interview", ph: "Topic to be interviewed on — or answer the question above" },
  { id: "review", label: "Code review", ph: "Paste your solution here…" },
];

const STARTERS = [
  "Explain the two-pointer technique",
  "Kafka vs RabbitMQ for interviews",
  "Quiz me on dynamic programming",
  "Mock interview me on consistent hashing",
];

export default function App() {
  const [messages, setMessages] = useState([]);
  const [mode, setMode] = useState("ask");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [online, setOnline] = useState(null);
  const [totals, setTotals] = useState({ requests: 0, cost: 0, tokens: 0, ms: 0 });
  const [interviewTopic, setInterviewTopic] = useState(null);
  const endRef = useRef(null);

  useEffect(() => {
    fetch("/health")
      .then((r) => setOnline(r.ok))
      .catch(() => setOnline(false));
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, busy]);

  function buildPayload(input) {
    if (mode === "review") {
      return { query: "Review my code", session: { code: input } };
    }
    if (mode === "interview" && interviewTopic) {
      return { query: interviewTopic, session: { student_answer: input } };
    }
    return { query: input, session: {} };
  }

  async function send(raw) {
    const input = (raw ?? text).trim();
    if (!input || busy) return;
    setText("");
    setBusy(true);
    setMessages((m) => [...m, { role: "user", text: input, code: mode === "review" }]);

    const t0 = performance.now();
    try {
      const res = await fetch("/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildPayload(input)),
      });
      if (!res.ok) throw new Error(`API returned ${res.status}`);
      const data = await res.json();
      const wallMs = performance.now() - t0;

      if (data.route === "mock_interview") setInterviewTopic(interviewTopic ?? input);
      else if (mode !== "interview") setInterviewTopic(null);

      const tel = data.telemetry || {};
      setTotals((t) => ({
        requests: t.requests + 1,
        cost: t.cost + (tel.total_cost_usd || 0),
        tokens: t.tokens + (tel.total_tokens || 0),
        ms: t.ms + wallMs,
      }));
      setOnline(true);
      setMessages((m) => [...m, { role: "bot", data, wallMs }]);
    } catch (err) {
      setOnline(false);
      setMessages((m) => [
        ...m,
        {
          role: "bot",
          data: {
            route: "error",
            answer:
              "Couldn't reach the Disha API. Start it with `make run` (or `docker compose up`) so it's listening on http://localhost:8000, then try again.",
          },
        },
      ]);
    } finally {
      setBusy(false);
    }
  }

  function onKey(e) {
    if (e.key === "Enter" && !e.shiftKey && mode !== "review") {
      e.preventDefault();
      send();
    }
  }

  const modeDef = MODES.find((m) => m.id === mode);
  const placeholder =
    mode === "interview" && interviewTopic
      ? `Answering on "${interviewTopic}" — type your answer`
      : modeDef.ph;

  return (
    <div className="app">
      <Sidebar totals={totals} online={online} />
      <main className="main">
        <div className="thread">
          <div className="thread-inner">
            {messages.length === 0 && (
              <div className="empty">
                <h2>What are we preparing today?</h2>
                <p>
                  Grounded answers with citations, quizzes from the problem bank,
                  rubric-scored mock interviews, and interviewer-style code review.
                </p>
                <div className="starters">
                  {STARTERS.map((s) => (
                    <button key={s} onClick={() => send(s)}>{s}</button>
                  ))}
                </div>
              </div>
            )}
            {messages.map((m, i) => (
              <Message key={i} msg={m} />
            ))}
            {busy && (
              <div className="msg bot">
                <span className="route-tag">planner → agents</span>
                <div className="thinking"><i /><i /><i /></div>
              </div>
            )}
            <div ref={endRef} />
          </div>
        </div>

        <div className="composer">
          <div className="composer-inner">
            <div className="modes" role="tablist" aria-label="Copilot mode">
              {MODES.map((m) => (
                <button
                  key={m.id}
                  role="tab"
                  aria-selected={mode === m.id}
                  className={"mode" + (mode === m.id ? " active" : "")}
                  onClick={() => { setMode(m.id); if (m.id !== "interview") setInterviewTopic(null); }}
                >
                  {m.label}
                </button>
              ))}
            </div>
            <div className="inputrow">
              <textarea
                className={mode === "review" ? "code" : ""}
                value={text}
                placeholder={placeholder}
                rows={mode === "review" ? 6 : 1}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={onKey}
                aria-label="Message"
              />
              <button className="send" onClick={() => send()} disabled={busy || !text.trim()}>
                Send
              </button>
            </div>
            <div className="hint">
              {mode === "review"
                ? "Paste code, then press Send — Enter inserts a newline here"
                : "Enter to send · Shift+Enter for a newline"}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
