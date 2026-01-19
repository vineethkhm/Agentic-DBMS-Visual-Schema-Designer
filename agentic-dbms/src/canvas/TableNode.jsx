import { Handle, Position } from "reactflow";

export default function TableNode({ data }) {
  return (
    <div
      style={{
        background: "#0b0b0c",
        border: "1px solid #2a2a2e",
        borderRadius: 6,
        minWidth: 180,
        fontSize: 12,
        color: "#eaeaea",
      }}
    >
      {/* TABLE NAME */}
      <div
        style={{
          padding: "6px 8px",
          borderBottom: "1px solid #2a2a2e",
          fontWeight: "bold",
          textAlign: "center",
        }}
      >
        {data.name}
      </div>

      {/* COLUMNS */}
      <div>
        {data.columns.map((col) => (
          <div
            key={col.name}
            style={{
              position: "relative",
              padding: "4px 20px", // 🔥 space for handles
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            {/* SOURCE HANDLE (LEFT) */}
            <Handle
              type="source"
              position={Position.Left}
              id={`${data.name}.${col.name}`}
              style={{
                left: -8, // 🔥 push outside
                background: "#3b82f6",
                width: 8,
                height: 8,
              }}
            />

            {/* COLUMN NAME */}
            <span style={{ zIndex: 2 }}>{col.name}</span>

            {/* COLUMN TYPE */}
            <span style={{ opacity: 0.6 }}>{col.type}</span>

            {/* TARGET HANDLE (RIGHT) */}
            <Handle
              type="target"
              position={Position.Right}
              id={`${data.name}.${col.name}`}
              style={{
                right: -8, // 🔥 push outside
                background: "#22c55e",
                width: 8,
                height: 8,
              }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}