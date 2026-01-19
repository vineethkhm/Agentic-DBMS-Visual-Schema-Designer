import { useState } from "react";
import { useSchemaStore } from "../state/schemaStore";

function AgentPanel() {
  const [prompt, setPrompt] = useState("");
  const [status, setStatus] = useState("idle"); // idle | thinking
  const [sql, setSql] = useState("");

  const runAgent = async () => {
    if (!prompt.trim()) return;

    setStatus("thinking");

    try {
      const res = await fetch("http://localhost:8000/agent/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });

      const data = await res.json();

      if (!data.success) {
        setSql(`${data.sql}\n\nERROR:\n${data.error}`);
        setStatus("idle");
        return;
      }

      setSql(data.sql);

      // ✅ CRITICAL FIX: use imperative Zustand update
      if (data.schema?.tables) {
        useSchemaStore
          .getState()
          .setSchema(
            data.schema.tables,
            Array.isArray(data.schema.foreignKeys)
              ? data.schema.foreignKeys
              : []
          );
      }

    } catch (err) {
      console.error(err);
      alert("Agent execution failed");
    } finally {
      setStatus("idle");
    }
  };

  return (
    <div
      style={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        padding: 16,
        background: "#0b0b0c",
        color: "#eaeaea",
      }}
    >
      <h3 style={{ marginTop: 0 }}>AGENT</h3>

      <textarea
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        placeholder="e.g. create an icecream table with id, flavor, price"
        style={{
          height: 100,
          background: "#121214",
          color: "#eaeaea",
          border: "1px solid #2a2a2e",
          borderRadius: 4,
          padding: 8,
          resize: "none",
        }}
      />

      <button
        onClick={runAgent}
        disabled={status === "thinking"}
        style={{
          marginTop: 12,
          padding: 8,
          background: "#3b82f6",
          border: "none",
          borderRadius: 4,
          color: "#fff",
          cursor: "pointer",
          opacity: status === "thinking" ? 0.6 : 1,
        }}
      >
        Run Agent
      </button>

      <div style={{ marginTop: 12, fontSize: 13, color: "#9a9a9a" }}>
        Status: {status}
      </div>

      <pre
        style={{
          marginTop: 12,
          flex: 1,
          background: "#121214",
          border: "1px solid #2a2a2e",
          padding: 12,
          overflow: "auto",
          fontSize: 13,
        }}
      >
        {sql || "-- SQL will appear here --"}
      </pre>
    </div>
  );
}

export default AgentPanel;