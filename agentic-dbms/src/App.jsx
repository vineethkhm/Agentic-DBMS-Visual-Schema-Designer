import { useEffect, useState } from "react";
import Sidebar from "./layout/Sidebar";
import SchemaCanvas from "./canvas/SchemaCanvas";
import AgentPanel from "./agent/AgentPanel";
import TableInspector from "./inspector/TableInspector";
import { useSchemaStore } from "./state/schemaStore";

function App() {
  const [mode, setMode] = useState("agent");

  const tables = useSchemaStore((s) => s.tables);
  const selectedTableId = useSchemaStore((s) => s.selectedTableId);
  const setSchema = useSchemaStore((s) => s.setSchema);

  const selectedTable = tables.find((t) => t.id === selectedTableId);

  // ✅ Load schema ONCE on app start
  useEffect(() => {
    fetch("http://localhost:8000/schema")
      .then((r) => r.json())
      .then((data) => {
        setSchema(data.tables, data.foreignKeys);
      })
      .catch(console.error);
  }, [setSchema]);

  return (
    <div style={{ height: "100vh", width: "100vw", display: "flex" }}>
      <Sidebar />

      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        {/* Top Bar */}
        <div
          style={{
            height: 48,
            background: "#0b0b0c",
            borderBottom: "1px solid #2a2a2e",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 16px",
          }}
        >
          <strong>AGENTIC DBMS</strong>

          <div>
            <button
              onClick={() => setMode("design")}
              style={{
                marginRight: 8,
                background: mode === "design" ? "#3b82f6" : "#121214",
                color: "#fff",
              }}
            >
              DESIGN
            </button>

            <button
              onClick={() => setMode("agent")}
              style={{
                background: mode === "agent" ? "#3b82f6" : "#121214",
                color: "#fff",
              }}
            >
              AGENT
            </button>
          </div>
        </div>

        {/* Main */}
        <div style={{ flex: 1, display: "flex" }}>
          {mode === "design" && (
            <>
              <div style={{ flex: 1 }}>
                <SchemaCanvas />
              </div>

              {selectedTable && (
                <TableInspector
                  table={selectedTable}
                  onSave={async (payload) => {
                    try {
                      const res = await fetch(
                        "http://localhost:8000/schema/alter",
                        {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify(payload),
                        }
                      );

                      const result = await res.json();
                      if (!result.success) {
                        alert(result.error);
                        return;
                      }

                      const schemaRes = await fetch(
                        "http://localhost:8000/schema"
                      );
                      const schema = await schemaRes.json();
                      setSchema(schema.tables, schema.foreignKeys);
                    } catch (err) {
                      console.error(err);
                      alert("ALTER TABLE failed");
                    }
                  }}
                />
              )}
            </>
          )}

          {mode === "agent" && (
            <div style={{ flex: 1, maxWidth: 900, margin: "0 auto" }}>
              <AgentPanel />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;