import React from "react";

const LEGEND = [
  ["#4fb89a", "qa — grounded answers"],
  ["#e8a33d", "quiz — problem bank"],
  ["#9d8cff", "interview — rubric scored"],
  ["#6aa9e8", "review — AST + LLM"],
  ["#e06552", "blocked — guardrails"],
];

export default function Sidebar({ totals, online }) {
  const avg = totals.requests ? totals.ms / totals.requests / 1000 : 0;
  return (
    <aside className="side">
      <div className="brand">
        <h1>
          Disha<span className="telugu">దిశ</span>
        </h1>
        <p>Placement prep copilot — multi-agent RAG with a bill attached.</p>
      </div>

      <div>
        <p className="side-label">Routes</p>
        <div className="legend">
          {LEGEND.map(([c, l]) => (
            <div className="row" key={l}>
              <span className="dot" style={{ background: c }} />
              {l}
            </div>
          ))}
        </div>
      </div>

      <div>
        <p className="side-label">Session meter</p>
        <div className="meter">
          <div className="big">
            ${totals.cost.toFixed(6)} <small>spent</small>
          </div>
          <div className="grid">
            <div><b>{totals.requests}</b><span>requests</span></div>
            <div><b>{totals.tokens.toLocaleString()}</b><span>tokens</span></div>
            <div><b>{avg.toFixed(1)}s</b><span>avg wall</span></div>
            <div><b>{totals.requests ? (totals.cost / totals.requests).toFixed(6) : "0.000000"}</b><span>$/req</span></div>
          </div>
        </div>
      </div>

      <div className="status">
        <span className={"dot " + (online ? "on" : online === false ? "off" : "")} />
        {online === null ? "checking api…" : online ? "api :8000 connected" : "api offline"}
      </div>
    </aside>
  );
}
