/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { FormEvent, useState } from "react";

type Result = any;

export default function Home() {
  const [message, setMessage] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(false);

  async function askAgent(event?: FormEvent) {
    event?.preventDefault();

    if (!message.trim() || loading) return;

    setLoading(true);
    setResult(null);

    try {
      const res = await fetch("/api/agent", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message,
        }),
      });

      const data = await res.json();

      console.log("AGENT RESPONSE:", data);

      setResult(data);
    } catch (error) {
      console.error(error);

      setResult({
        type: "error",
        message: "Failed to contact agent",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      style={{
        maxWidth: "800px",
        margin: "40px auto",
        padding: "20px",
      }}
    >
      <h1>AI Operations Agent 🤖</h1>

      <p>
        <strong>Try these:</strong>
      </p>

      <ul>
        <li>Analyze all business data and give me important insights</li>

        <li>Show me the payment data</li>

        <li>
          Find customers with failed payments and check whether they
          already have open support tickets
        </li>

        <li>
          Create a high priority support ticket for customer c2 because
          their payment failed
        </li>
      </ul>

      {/* INPUT */}

      <textarea
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Ask the AI agent..."
        rows={5}
        style={{
          width: "100%",
          padding: "12px",
          marginTop: "20px",
          boxSizing: "border-box",
        }}
      />

      <button
        onClick={askAgent}
        disabled={loading}
        style={{
          marginTop: "15px",
          padding: "10px 20px",
          cursor: loading ? "not-allowed" : "pointer",
        }}
      >
        {loading ? "Agent is working..." : "Ask Agent"}
      </button>

      {/* ================================= */}
      {/* AGENT EXECUTION */}
      {/* ================================= */}
      {result?.state?.toolResults?.length > 0 && (
        <section
          className="agent-execution"
          style={{
            marginTop: "30px",
            padding: "20px",
            border: "1px solid #ddd",
            borderRadius: "8px",
            display: "block",
          }}
        >
          <h2>🔧 Agent Execution</h2>

          <p>
            Iterations:{" "}
            <strong>{result.state.iteration}</strong>{" "}/ {" "}
            <strong>{result.state.maxIterations}</strong>
          </p>

          {result.state.toolResults.map((tool: any, index: number) => (
            <div
              key={`${tool.toolName}-${index}`}
              style={{
                marginTop: "15px",
                padding: "15px",
                border: "1px solid #ddd",
                borderRadius: "8px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <strong>
                  {index + 1}. {tool.toolName}
                </strong>

                <strong>✓ Completed</strong>
              </div>

              <div style={{ marginTop: "15px" }}>
                <strong>Arguments</strong>

                <pre
                  style={{
                    marginTop: "8px",
                    padding: "10px",
                    background: "#f3f3f3",
                    borderRadius: "5px",
                    whiteSpace: "pre-wrap",
                  }}
                >
                  {JSON.stringify(tool.args ?? {}, null, 2)}
                </pre>
              </div>

              <div style={{ marginTop: "15px" }}>
                <strong>Tool Result</strong>

                <pre
                  style={{
                    marginTop: "8px",
                    padding: "12px",
                    background: "#f3f3f3",
                    borderRadius: "5px",
                    whiteSpace: "pre-wrap",
                    overflowX: "auto",
                    fontSize: "13px",
                    lineHeight: 1.5,
                  }}
                >
                  {JSON.stringify(tool.result, null, 2)}
                </pre>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* ================================= */}
      {/* FINAL ANSWER */}
      {/* ================================= */}
      {result?.type === "final" &&
        result?.answer && (
          <section
            className="agent-answer"
            style={{
              marginTop: "30px",
              padding: "20px",
              border: "1px solid #ddd",
              borderRadius: "8px",
              background: "#fafafa",
              display: "block",
            }}
          >
            <h2>🤖 Agent Final Answer</h2>

            <pre
              style={{
                margin: 0,
                marginTop: "12px",
                whiteSpace: "pre-wrap",
                lineHeight: 1.6,
                fontSize: "15px",
                fontFamily: "inherit",
              }}
            >
              {result.answer}
            </pre>
          </section>
        )}

      {/* ================================= */}
      {/* ERROR */}
      {/* ================================= */}

      {result?.type === "error" && (
        <section className="error-panel" style={{ marginTop: "30px", display: "block" }}>
          <h2>Error</h2>

          <p>{result.message}</p>
        </section>
      )}
    </main>
  );
}