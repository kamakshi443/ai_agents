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
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message })
      });

      const data = await res.json();

      setResult(data);

    } catch {
      setResult({
        type: "error",
        message: "Failed to contact agent"
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleApproval(
    approved: boolean
  ) {
    setLoading(true);

    try {
      const res = await fetch("/api/action", {
        method: "POST",

        headers: {
          "Content-Type": "application/json"
        },

        body: JSON.stringify({
          approved,
          action: result.action
        })
      });

      const data = await res.json();

      setResult({
        type: "final",
        message: data.message,
        data
      });

    } catch {
      setResult({
        type: "error",
        message: "Failed to process action"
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
        padding: "20px"
      }}
    >
      <h1>AI Operations Agent 🤖</h1>

      <p>
        <strong>Try these:</strong>
      </p>

      <ul>
        <li>
          Analyze all business data and give me
          important insights
        </li>

        <li>
          Show me the payment data
        </li>

        <li>
          Create a high priority support ticket
          for customer c2 because their payment failed
        </li>
      </ul>

      <textarea
        value={message}
        onChange={(e) =>
          setMessage(e.target.value)
        }
        placeholder="Ask the AI agent..."
        rows={5}
        style={{
          width: "100%",
          padding: "12px",
          marginTop: "20px"
        }}
      />

      <br />

      <button
        onClick={askAgent}
        disabled={loading}
        style={{
          marginTop: "15px",
          padding: "10px 20px",
          cursor: "pointer"
        }}
      >
        {loading
          ? "Agent is working..."
          : "Ask Agent"}
      </button>

      {/* NORMAL MESSAGE */}

      {result?.type === "message" && (
        <section style={{ marginTop: "30px" }}>
          <h2>Agent Response</h2>

          <p>{result.message}</p>
        </section>
      )}

      {/* DATA SUMMARY */}

      {result?.type === "summary" && (
        <section style={{ marginTop: "30px" }}>
          <h2>Business Analysis</h2>

          <pre
            style={{
              whiteSpace: "pre-wrap",
              lineHeight: 1.6
            }}
          >
            {result.message}
          </pre>
        </section>
      )}

      {/* APPROVAL */}

      {result?.type === "approval_required" && (
        <section
          style={{
            marginTop: "30px",
            padding: "20px",
            border: "1px solid orange",
            borderRadius: "8px"
          }}
        >
          <h2>⚠️ Approval Required</h2>

          <p>
            The AI wants to perform:
          </p>

          <strong>
            {result.action.tool}
          </strong>

          <pre>
            {JSON.stringify(
              result.action.arguments,
              null,
              2
            )}
          </pre>

          <button
            onClick={() =>
              handleApproval(true)
            }
            disabled={loading}
          >
            ✅ Approve
          </button>

          <button
            onClick={() =>
              handleApproval(false)
            }
            disabled={loading}
            style={{
              marginLeft: "10px"
            }}
          >
            ❌ Reject
          </button>
        </section>
      )}

      {/* FINAL RESULT */}

      {result?.type === "final" && (
        <section style={{ marginTop: "30px" }}>
          <h2>Action Result</h2>

          <p>{result.message}</p>

          {result.data?.ticket && (
            <pre>
              {JSON.stringify(
                result.data.ticket,
                null,
                2
              )}
            </pre>
          )}
        </section>
      )}

      {/* ERROR */}

      {result?.type === "error" && (
        <section style={{ marginTop: "30px" }}>
          <h2>Error</h2>

          <p>{result.message}</p>
        </section>
      )}
    </main>
  );
}