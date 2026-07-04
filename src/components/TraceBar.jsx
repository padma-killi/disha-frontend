import React from "react";

const AGENT_COLORS = {
  planner: "#e8a33d",
  answerer: "#4fb89a",
  quizmaster: "#e8a33d",
  interviewer: "#9d8cff",
  reviewer: "#6aa9e8",
};

export default function TraceBar({ telemetry, wallMs }) {
  if (!telemetry) return null;
  const spans = telemetry.spans || [];
  const totalLat = spans.reduce((s, x) => s + (x.latency_ms || 0), 0) || 1;

  return (
    <div className="trace">
      <div className="line">
        <span>
          trace {telemetry.trace_id} · {telemetry.llm_calls} llm call
          {telemetry.llm_calls === 1 ? "" : "s"} · {(telemetry.total_tokens || 0).toLocaleString()} tok
          {wallMs ? ` · ${(wallMs / 1000).toFixed(1)}s wall` : ""}
        </span>
        <span className="cost">${(telemetry.total_cost_usd || 0).toFixed(6)}</span>
      </div>
      {spans.length > 0 && (
        <>
          <div className="bar" aria-hidden="true">
            {spans.map((s, i) => (
              <span
                key={i}
                style={{
                  width: `${(s.latency_ms / totalLat) * 100}%`,
                  background: AGENT_COLORS[s.agent] || "#626b74",
                }}
                title={`${s.agent}: ${Math.round(s.latency_ms)}ms · ${s.prompt_tokens}→${s.completion_tokens} tok`}
              />
            ))}
          </div>
          <div className="spans">
            {spans.map((s, i) => (
              <span key={i}>
                <i className="sw" style={{ background: AGENT_COLORS[s.agent] || "#626b74" }} />
                {s.agent} {Math.round(s.latency_ms)}ms
              </span>
            ))}
          </div>
        </>
      )}
      {(telemetry.flags || []).length > 0 && (
        <div className="spans">flags: {telemetry.flags.join(", ")}</div>
      )}
    </div>
  );
}
